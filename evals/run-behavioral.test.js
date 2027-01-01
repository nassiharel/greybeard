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
