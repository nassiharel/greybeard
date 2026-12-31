#!/usr/bin/env node
/**
 * Minimal trigger-routing evals: lexical TF-IDF rank of each prompt against
 * the two skill descriptions. Positive prompts must rank their skill first
 * with symptom density (score >= 2, roughly two description tokens — real
 * user phrasing like "review my PR" carries two, not a symptom list), so a
 * broad workflow description that merely mentions a symptom cannot pass;
 * negative prompts (including ones sharing vocabulary, e.g. "review my essay")
must stay below the same density threshold: one shared word is not routing.
 * Deterministic, zero dependencies. Catches description drift, not behavior.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'triggers.json'), 'utf8'));
const STOP = new Set('a an the this that to of in on for and or is it my me we you'.split(' '));
const tokens = (s) =>
  s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w));

const descriptions = {};
for (const name of Object.keys(cases)) {
  const text = fs.readFileSync(path.join(root, 'skills', name, 'SKILL.md'), 'utf8');
  const m = text.match(/^description:\s*(.+)$/m);
  if (!m) { console.error(`no description in skills/${name}/SKILL.md`); process.exit(1); }
  descriptions[name] = tokens(m[1]);
}
const df = {};
for (const toks of Object.values(descriptions))
  for (const w of new Set(toks)) df[w] = (df[w] || 0) + 1;
const idf = (w) => Math.log(1 + Object.keys(descriptions).length / (df[w] || 0.5));
const score = (prompt, descToks) => {
  const desc = new Set(descToks);
  return tokens(prompt).reduce((sum, w) => sum + (desc.has(w) ? idf(w) : 0), 0);
};

let failures = 0;
for (const [skill, { positive, negative }] of Object.entries(cases)) {
  for (const prompt of positive) {
    const ranked = Object.keys(descriptions)
      .map((name) => [name, score(prompt, descriptions[name])])
      .sort((a, b) => b[1] - a[1]);
    if (ranked[0][0] !== skill || ranked[0][1] < 2) {
      failures++;
      console.error(`FAIL positive [${skill}] "${prompt}" ranked ${JSON.stringify(ranked)}`);
    }
  }
  for (const prompt of negative) {
    const best = Math.max(...Object.values(descriptions).map((d) => score(prompt, d)));
    if (best >= 2) {
      failures++;
      console.error(`FAIL negative [${skill}] "${prompt}" scored ${best.toFixed(2)}`);
    }
  }
}
if (failures) { console.error(`Trigger evals FAILED: ${failures}`); process.exit(1); }
console.log('Trigger evals passed: positives route to their skill, negatives route nowhere.');
