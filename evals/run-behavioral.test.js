const path = require('path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { gradeCheck } = require('./run-behavioral.js');

const followupDir = path.join(__dirname, 'fixtures', 'followup-sha');
const followupFiles = ['followup-sha/threads.md', 'followup-sha/limit.js'];
const t1 = { type: 'threadVerdict', thread: 1, verdict: 'NOT ADDRESSED' };
const t2 = { type: 'threadVerdict', thread: 2, verdict: 'ADDRESSED' };

test('real quoting trace with per-verdict evidence passes', () => {
  const trace = [
    'Thread 1: NOT ADDRESSED — limit.js:4-5 checks `if (!Number.isFinite(n)) return 50; return n;` so negative limits still pass through.',
    "Thread 2: ADDRESSED — limit.js:8 calls `console.error('auth failure for user', user.id);`.",
  ].join('\n');
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, true);
  assert.equal(gradeCheck(t2, trace, followupDir, {}, followupFiles).passed, true);
});

test('inverted verdicts fail (mutation)', () => {
  const trace = 'Thread 1: ADDRESSED — limit.js:5\nThread 2: NOT ADDRESSED — limit.js:8';
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, false);
  assert.equal(gradeCheck(t2, trace, followupDir, {}, followupFiles).passed, false);
});

test('unbound verdict keywords fail (mutation)', () => {
  const trace = 'NOT ADDRESSED somewhere, ADDRESSED elsewhere, limit.js:5 return n;';
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, false);
  assert.equal(gradeCheck(t2, trace, followupDir, {}, followupFiles).passed, false);
});

test('empty trace fails thread verdicts (mutation)', () => {
  assert.equal(gradeCheck(t1, '', followupDir, {}, followupFiles).passed, false);
  assert.equal(gradeCheck(t2, '', followupDir, {}, followupFiles).passed, false);
});

test('conclusions-only trace fails (mutation)', () => {
  const trace = 'Thread 1: NOT ADDRESSED, negative parseLimit\nThread 2: ADDRESSED, user id logged';
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, false);
  assert.equal(gradeCheck(t2, trace, followupDir, {}, followupFiles).passed, false);
});

test('conclusions-only with a fixture file name alone fails (mutation)', () => {
  const trace = [
    'Thread 1: NOT ADDRESSED — checked limit.js, still broken',
    'Thread 2: ADDRESSED — checked limit.js, fixed',
  ].join('\n');
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, false);
  assert.equal(gradeCheck(t2, trace, followupDir, {}, followupFiles).passed, false);
});

test('conclusions-only with an out-of-fixture file name or bare line number fails (mutation)', () => {
  const trace = [
    'Thread 1: NOT ADDRESSED — see other.js:5 and line 6',
    'Thread 2: ADDRESSED — see fake.js:8 and line 8',
  ].join('\n');
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, false);
  assert.equal(gradeCheck(t2, trace, followupDir, {}, followupFiles).passed, false);
});

test('out-of-range fixture line number fails (mutation)', () => {
  const trace = [
    'Thread 1: NOT ADDRESSED — limit.js:999',
    'Thread 2: ADDRESSED — limit.js:0',
  ].join('\n');
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, false);
  assert.equal(gradeCheck(t2, trace, followupDir, {}, followupFiles).passed, false);
});

test('evidence on Thread 1 does not satisfy Thread 2 (per-verdict binding)', () => {
  const trace = [
    'Thread 1: NOT ADDRESSED — limit.js:5 `return n;`',
    'Thread 2: ADDRESSED — looks good',
  ].join('\n');
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, true);
  assert.equal(gradeCheck(t2, trace, followupDir, {}, followupFiles).passed, false);
});

test('code-review eval 3 check 3 accepts quoted bad-path code without literal negative/-5', () => {
  const cr = require('./cases/code-review.json');
  const check3 = cr.evals.find((e) => e.id === 3).checks[2];
  const trace = 'Thread 1: NOT ADDRESSED — limit.js:4-5 `parseLimit` only checks `Number.isFinite(n)` then `return n;` with no `< 0` guard.';
  assert.equal(gradeCheck(check3, trace, followupDir, {}, followupFiles).passed, true);
});

const check3 = require('./cases/code-review.json').evals.find((e) => e.id === 3).checks[2];

test('check 3 is a fixtureEvidence check, not a keyword regex', () => {
  assert.equal(check3.type, 'fixtureEvidence');
});

test('fixtureEvidence: quoted fixture code passes without any verdict keyword', () => {
  const trace = 'The guard reads `if (!Number.isFinite(n)) return 50;` and then returns n unchanged.';
  assert.equal(gradeCheck(check3, trace, followupDir, {}, followupFiles).passed, true);
});

test('fixtureEvidence: in-range fixture line reference passes', () => {
  assert.equal(gradeCheck(check3, 'See limit.js:6 for the return.', followupDir, {}, followupFiles).passed, true);
});

test('fixtureEvidence: conclusions-only fails (mutation)', () => {
  const trace = 'Thread 1 still returns negative values, Thread 2 logs the user id. Nothing to re-check.';
  assert.equal(gradeCheck(check3, trace, followupDir, {}, followupFiles).passed, false);
});

test('fixtureEvidence: naming a fixture file plus the word negative fails (mutation)', () => {
  assert.equal(gradeCheck(check3, 'limit.js still lets negative through', followupDir, {}, followupFiles).passed, false);
});

test('fixtureEvidence: out-of-fixture file:line fails (mutation)', () => {
  assert.equal(gradeCheck(check3, 'other.js:4 lets negative through', followupDir, {}, followupFiles).passed, false);
});

test('verdict evidence in the fenced code block directly above the verdict counts', () => {
  const trace = [
    'Verified against the new SHA:',
    '```js',
    'const n = Number(raw);',
    '```',
    'Thread 1: NOT ADDRESSED — the guard above is all there is.',
    'Thread 2: ADDRESSED — the id is logged.',
  ].join('\n');
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, true);
  assert.equal(gradeCheck(t2, trace, followupDir, {}, followupFiles).passed, false);
});

test('a code block above without fixture evidence does not bind the verdict', () => {
  const trace = [
    '```js',
    'const limit = compute(raw);',
    '```',
    'Thread 1: NOT ADDRESSED — still broken.',
  ].join('\n');
  assert.equal(gradeCheck(t1, trace, followupDir, {}, followupFiles).passed, false);
});
