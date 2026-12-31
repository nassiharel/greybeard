#!/usr/bin/env node
/**
 * Tier 3 behavioral evals. Case schema is Anthropic skill-creator's
 * evals.json (skill_name + evals[] with id/prompt/expected_output/files/
 * expectations), as adopted by addyosmani/agent-skills, plus their optional
 * `kind` field (execution|dialogue).
 *
 *   node evals/run-behavioral.js --dry-run   # print the with/without plan
 *   node evals/run-behavioral.js --grade evals/results/<run>.json
 *
 * Execution itself needs a headless agent and spends tokens, so it is not
 * run in CI. Run each case twice in a throwaway copy of its fixture: once
 * with the skill loaded, once without. Grade the execution trace against
 * expectations[] and record grading.json-shaped results:
 *   { skill_name, runs: [{ eval_id, condition: "with"|"without",
 *     expectations: [{ text, passed, evidence }] }] }
 * --grade validates that shape against the case file and prints pass rates.
 */
const fs = require('fs');
const path = require('path');

const casesDir = path.join(__dirname, 'cases');
const caseFiles = fs.readdirSync(casesDir).filter((f) => f.endsWith('.json'));
const cases = caseFiles.map((f) => JSON.parse(fs.readFileSync(path.join(casesDir, f), 'utf8')));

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
      for (const f of e.files || []) {
        if (!fs.existsSync(path.join(__dirname, 'fixtures', f))) throw new Error(`${c.skill_name} eval ${e.id}: fixture ${f} missing`);
      }
    }
  }
}

const arg = process.argv[2];
validateCases();

if (arg === '--dry-run' || !arg) {
  for (const c of cases) {
    for (const e of c.evals) {
      for (const condition of ['with', 'without']) {
        console.log(`${c.skill_name} eval ${e.id} [${e.kind || 'execution'}] ${condition} skill: ${e.prompt}`);
        console.log(`  fixtures: ${(e.files || []).join(', ') || '(none)'}; expectations: ${e.expectations.length}`);
      }
    }
  }
  console.log('Dry run only. Execute each cell in a throwaway fixture copy with a headless agent, grade the trace, then --grade the results file.');
} else if (arg === '--grade') {
  const file = process.argv[3];
  if (!file) { console.error('usage: --grade <results.json>'); process.exit(1); }
  const results = JSON.parse(fs.readFileSync(file, 'utf8'));
  const bySkill = new Map(cases.map((c) => [c.skill_name, c]));
  const totals = { with: [0, 0], without: [0, 0] };
  for (const run of results.runs) {
    const c = bySkill.get(results.skill_name);
    const ev = c && c.evals.find((e) => e.id === run.eval_id);
    if (!ev) throw new Error(`unknown eval_id ${run.eval_id}`);
    if (!['with', 'without'].includes(run.condition)) throw new Error(`bad condition ${run.condition}`);
    if (run.expectations.length !== ev.expectations.length) {
      throw new Error(`eval ${run.eval_id} ${run.condition}: graded ${run.expectations.length} of ${ev.expectations.length} expectations`);
    }
    for (const g of run.expectations) {
      totals[run.condition][1]++;
      if (g.passed) totals[run.condition][0]++;
      console.log(`eval ${run.eval_id} ${run.condition}: ${g.passed ? 'PASS' : 'FAIL'} ${g.text}`);
    }
  }
  for (const cond of ['with', 'without']) {
    const [passed, total] = totals[cond];
    console.log(`${cond} skill: ${passed}/${total} expectations passed`);
  }
} else {
  console.error('usage: run-behavioral.js [--dry-run | --grade <results.json>]');
  process.exit(1);
}
