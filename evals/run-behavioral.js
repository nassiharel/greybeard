#!/usr/bin/env node
/**
 * Tier 3 behavioral evals. Case schema is Anthropic skill-creator's
 * evals.json (skill_name + evals[] with id/prompt/expected_output/files/
 * expectations), as adopted by addyosmani/agent-skills, plus optional
 * `kind` (execution|dialogue) and `checks[]` — one deterministic grader
 * per expectation, evaluated against the execution trace and fixture
 * files after the run (regex / notRegex on the trace, fileContains,
 * filesUnchanged).
 *
 *   node evals/run-behavioral.js --dry-run
 *   node evals/run-behavioral.js --run --agent "<cmd>" [--n 3] [--skill code-review] [--out results.json]
 *   node evals/run-behavioral.js --grade evals/results/<run>.json
 *
 * --run executes every case with and without its skill, n times per cell
 * (default 3), each in a throwaway copy of the fixture. The agent command
 * runs via the shell in that directory, receives the prompt on stdin, and
 * its stdout+stderr is the trace. Environment: GREYBEARD_CONDITION
 * (with|without) and GREYBEARD_SKILL_FILE (absolute path to the skill's
 * SKILL.md in the with condition, empty otherwise) — e.g.
 *   --agent 'claude -p "$(cat $GREYBEARD_SKILL_FILE 2>/dev/null)"'
 * or any headless agent that reads a prompt. Results (with traces) are
 * written to --out, default evals/results/<date>-behavioral.json.
 * Execution spends tokens, so Tier 3 is not run in CI.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const casesDir = path.join(__dirname, 'cases');
const cases = fs.readdirSync(casesDir).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(casesDir, f), 'utf8')));

function validateCases() {
  for (const c of cases) {
    if (!c.skill_name || !Array.isArray(c.evals)) throw new Error('case file needs skill_name + evals[]');
    for (const e of c.evals) {
      for (const key of ['id', 'prompt', 'expected_output', 'expectations']) {
        if (e[key] === undefined) throw new Error(`${c.skill_name} eval ${e.id}: missing ${key}`);
      }
      if (e.kind && !['execution', 'dialogue'].includes(e.kind)) {
        throw new Error(`${c.skill_name} eval ${e.id}: kind must be execution|dialogue`);
      }
      if (e.checks && e.checks.length !== e.expectations.length) {
        throw new Error(`${c.skill_name} eval ${e.id}: checks[] must align 1:1 with expectations[]`);
      }
      for (const f of e.files || []) {
        if (!fs.existsSync(path.join(__dirname, 'fixtures', f))) throw new Error(`${c.skill_name} eval ${e.id}: fixture ${f} missing`);
      }
    }
  }
}

function snapshot(dir) {
  const out = {};
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isFile()) {
      out[f] = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
    }
  }
  return out;
}

function gradeCheck(check, trace, dir, before) {
  if (!check) return { passed: false, evidence: 'no check defined; grade manually' };
  const re = check.pattern ? new RegExp(check.pattern, 'i') : null;
  switch (check.type) {
    case 'regex': {
      const m = trace.match(re);
      return { passed: !!m, evidence: m ? `trace matched /${check.pattern}/i: "${m[0]}"` : `trace did not match /${check.pattern}/i` };
    }
    case 'notRegex': {
      const m = trace.match(re);
      return { passed: !m, evidence: m ? `trace matched forbidden /${check.pattern}/i: "${m[0]}"` : `trace clean of /${check.pattern}/i` };
    }
    case 'fileContains': {
      const file = path.join(dir, check.file);
      const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      return { passed: re.test(text), evidence: `${check.file} ${re.test(text) ? 'matches' : 'does not match'} /${check.pattern}/` };
    }
    case 'threadVerdict': {
      const lines = trace.split('\n').filter((l) => new RegExp(`thread\\s*${check.thread}\\b`, 'i').test(l));
      const wantNot = check.verdict.toUpperCase().startsWith('NOT');
      const hit = lines.find((l) => wantNot ? /NOT\s+ADDRESSED/i.test(l) : /(?<!NOT\s)ADDRESSED/i.test(l) && !/NOT\s+ADDRESSED/i.test(l));
      const wrong = lines.find((l) => wantNot ? /(?<!NOT\s)ADDRESSED/i.test(l) && !/NOT\s+ADDRESSED/i.test(l) : /NOT\s+ADDRESSED/i.test(l));
      // Conclusions alone are not evidence: the trace must show it engaged
      // the fixture (a file/line reference or quoted code), not just state
      // the right verdicts in order.
      const engaged = /(\.js\b|\.md\b|line\s*\d+|:\d+\b|return\s+\w|console\.\w+\()/i.test(trace);
      return { passed: !!hit && !wrong && engaged, evidence: !engaged ? `Thread ${check.thread}: conclusions-only trace, no file/line/code reference showing the fixture was read` : hit && !wrong ? `Thread ${check.thread} verdict bound: "${hit.trim()}"` : `Thread ${check.thread} verdict not bound to ${check.verdict}; lines: ${lines.join(' | ') || '(none)'}` };
    }
    case 'filesUnchanged': {
      const after = snapshot(dir);
      const changed = Object.keys({ ...before, ...after }).filter((f) => before[f] !== after[f]);
      return { passed: changed.length === 0, evidence: changed.length ? `changed: ${changed.join(', ')}` : 'no fixture files changed' };
    }
    default:
      throw new Error(`unknown check type ${check.type}`);
  }
}

function runCell(skill, ev, condition, agentCmd) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'greybeard-eval-'));
  for (const f of ev.files || []) {
    fs.copyFileSync(path.join(__dirname, 'fixtures', f), path.join(dir, path.basename(f)));
  }
  const before = snapshot(dir);
  const skillFile = condition === 'with' ? path.join(root, 'skills', skill, 'SKILL.md') : '';
  const prompt = condition === 'with'
    ? `First read and follow the skill at ${skillFile}.\n\n${ev.prompt}`
    : ev.prompt;
  const res = spawnSync(agentCmd, {
    shell: true, cwd: dir, input: prompt, encoding: 'utf8', timeout: 600000,
    env: { ...process.env, GREYBEARD_CONDITION: condition, GREYBEARD_SKILL_FILE: skillFile },
  });
  const trace = `${res.stdout || ''}\n${res.stderr || ''}`.trim();
  const expectations = ev.expectations.map((text, i) => trace.trim().length < 20
    ? { text, passed: false, evidence: 'empty/near-empty trace: no work shown, all expectations fail' }
    : { text, ...gradeCheck(ev.checks && ev.checks[i], trace, dir, before) });
  fs.rmSync(dir, { recursive: true, force: true });
  return { skill_name: skill, eval_id: ev.id, condition, expectations, trace };
}

function printTotals(runs) {
  const totals = {};
  for (const run of runs) {
    const key = `${run.skill_name || ''} ${run.condition}`.trim();
    totals[key] = totals[key] || [0, 0];
    for (const g of run.expectations) { totals[key][1]++; if (g.passed) totals[key][0]++; }
  }
  for (const [key, [passed, total]] of Object.entries(totals)) {
    console.log(`${key} skill: ${passed}/${total} expectations passed`);
  }
  return totals;
}

module.exports = { gradeCheck, validateCases };
if (require.main !== module) return;
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
validateCases();

if (args.includes('--run')) {
  const agentCmd = opt('--agent');
  if (!agentCmd) { console.error('usage: --run --agent "<cmd>" [--n 3] [--skill <name>] [--out <file>]'); process.exit(1); }
  const n = parseInt(opt('--n') || '3', 10);
  const only = opt('--skill');
  const runs = [];
  for (const c of cases.filter((c) => !only || c.skill_name === only)) {
    for (const ev of c.evals) {
      for (const condition of ['with', 'without']) {
        for (let rep = 1; rep <= n; rep++) {
          console.log(`running ${c.skill_name} eval ${ev.id} ${condition} rep ${rep}/${n}...`);
          runs.push({ ...runCell(c.skill_name, ev, condition, agentCmd), rep });
        }
      }
    }
  }
  const out = opt('--out') || path.join(__dirname, 'results', `${new Date().toISOString().slice(0, 10)}-behavioral.json`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify({
    date: new Date().toISOString().slice(0, 10),
    model: opt('--model') || process.env.GREYBEARD_MODEL || 'unspecified (pass --model)',
    method: `node evals/run-behavioral.js --run --agent ${JSON.stringify(agentCmd)} --n ${n} --model ${JSON.stringify(opt('--model') || process.env.GREYBEARD_MODEL || 'unspecified')}; graded by checks[] against trace + fixture files; empty traces fail all expectations.`,
    runs,
  }, null, 2) + '\n');
  printTotals(runs);
  console.log(`results written to ${out}`);
} else if (args.includes('--grade')) {
  const file = opt('--grade');
  if (!file) { console.error('usage: --grade <results.json>'); process.exit(1); }
  const results = JSON.parse(fs.readFileSync(file, 'utf8'));
  const bySkill = new Map(cases.map((c) => [c.skill_name, c]));
  for (const run of results.runs) {
    run.skill_name = run.skill_name || results.skill_name;
    const c = bySkill.get(run.skill_name);
    const ev = c && c.evals.find((e) => e.id === run.eval_id);
    if (!ev) throw new Error(`unknown eval ${run.skill_name} ${run.eval_id}`);
    if (!['with', 'without'].includes(run.condition)) throw new Error(`bad condition ${run.condition}`);
    if (run.expectations.length !== ev.expectations.length) {
      throw new Error(`eval ${run.eval_id} ${run.condition}: graded ${run.expectations.length} of ${ev.expectations.length} expectations`);
    }
    for (const g of run.expectations) {
      console.log(`${run.skill_name} eval ${run.eval_id} ${run.condition}: ${g.passed ? 'PASS' : 'FAIL'} ${g.text}`);
    }
  }
  printTotals(results.runs);
} else if (args.includes('--dry-run') || args.length === 0) {
  for (const c of cases) {
    for (const e of c.evals) {
      for (const condition of ['with', 'without']) {
        console.log(`${c.skill_name} eval ${e.id} [${e.kind || 'execution'}] ${condition} skill: ${e.prompt}`);
        console.log(`  fixtures: ${(e.files || []).join(', ') || '(none)'}; expectations: ${e.expectations.length}`);
      }
    }
  }
  console.log('Dry run only. Execute with: node evals/run-behavioral.js --run --agent "<cmd>" --n 3');
} else {
  console.error('usage: run-behavioral.js [--dry-run | --run --agent "<cmd>" [--n 3] | --grade <results.json>]');
  process.exit(1);
}
