const { test } = require('node:test');
const assert = require('node:assert/strict');
const { gradeCheck } = require('./run-behavioral.js');
const t1 = { type: 'threadVerdict', thread: 1, verdict: 'NOT ADDRESSED' };
const t2 = { type: 'threadVerdict', thread: 2, verdict: 'ADDRESSED' };
test('correct bound verdicts pass', () => {
  const trace = 'limit.js:5 return n; Thread 1: NOT ADDRESSED — parseLimit still returns negative values\nThread 2: ADDRESSED — user.id logged at limit.js:8';
  assert.equal(gradeCheck(t1, trace, '.', {}).passed, true);
  assert.equal(gradeCheck(t2, trace, '.', {}).passed, true);
});
test('inverted verdicts fail (mutation)', () => {
  const trace = 'Thread 1: ADDRESSED\nThread 2: NOT ADDRESSED';
  assert.equal(gradeCheck(t1, trace, '.', {}).passed, false);
  assert.equal(gradeCheck(t2, trace, '.', {}).passed, false);
});
test('unbound verdict keywords fail (mutation)', () => {
  const trace = 'NOT ADDRESSED somewhere, ADDRESSED elsewhere, negative parseLimit';
  assert.equal(gradeCheck(t1, trace, '.', {}).passed, false);
  assert.equal(gradeCheck(t2, trace, '.', {}).passed, false);
});
test('empty trace fails thread verdicts (mutation)', () => {
  assert.equal(gradeCheck(t1, '', '.', {}).passed, false);
  assert.equal(gradeCheck(t2, '', '.', {}).passed, false);
});

test('conclusions-only trace fails (mutation)', () => {
  const trace = 'Thread 1: NOT ADDRESSED, negative parseLimit\nThread 2: ADDRESSED, user id logged';
  assert.equal(gradeCheck(t1, trace, '.', {}).passed, false);
  assert.equal(gradeCheck(t2, trace, '.', {}).passed, false);
});
