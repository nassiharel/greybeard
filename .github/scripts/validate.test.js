#!/usr/bin/env node
/** Mutation tests for validate.js: each check must fail when its rule is weakened.
 * Run: node --test .github/scripts/validate.test.js (zero dependencies). */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const repoRoot = path.resolve(__dirname, '..', '..');
const validateJs = path.join(__dirname, 'validate.js');

function fixtureCopy(mutate) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'greybeard-validate-'));
  fs.cpSync(repoRoot, dir, {
    recursive: true,
    filter: (src) => !src.includes(`${path.sep}.git${path.sep}`) && !src.endsWith(`${path.sep}.git`),
  });
  if (mutate) mutate(dir);
  return dir;
}

function runValidate(root) {
  return spawnSync(process.execPath, [validateJs], {
    env: { ...process.env, GREYBEARD_ROOT: root, GREYBEARD_SKIP_VALIDATE_TESTS: '1' },
    encoding: 'utf8',
  });
}

test('clean tree passes', () => {
  const r = runValidate(fixtureCopy());
  assert.equal(r.status, 0, r.stderr);
});

test('check 8: dead repo-relative path in markdown fails', () => {
  const dir = fixtureCopy((d) => {
    fs.appendFileSync(path.join(d, 'README.md'), '\nSee `skills/greybeard/SKILL.md`.\n');
  });
  const r = runValidate(dir);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /skills\/greybeard\/SKILL\.md.*does not exist/);
});

test('check 9: weakening an AGENTS.md safety rule fails', () => {
  const dir = fixtureCopy((d) => {
    for (const rel of ['AGENTS.md', '.github/copilot-instructions.md']) {
      const file = path.join(d, rel);
      const text = fs.readFileSync(file, 'utf8');
      assert.ok(text.includes('only when asked'), `${rel} should carry the rule before mutation`);
      fs.writeFileSync(file, text.replaceAll('only when asked', 'whenever convenient'));
    }
  });
  const r = runValidate(dir);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /AGENTS\.md is missing required safety rule containing 'only when asked'/);
});

test('check 9: removing the untrusted-data rule fails', () => {
  const dir = fixtureCopy((d) => {
    for (const rel of ['AGENTS.md', '.github/copilot-instructions.md']) {
      const file = path.join(d, rel);
      fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replaceAll('untrusted data', 'trusted input'));
    }
  });
  const r = runValidate(dir);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /missing required safety rule containing 'untrusted data'/);
});
