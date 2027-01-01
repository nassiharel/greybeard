# Review: follow-up pass verifies code, not replies

**Task:** "The author resolved my threads, re-review the new SHA."

Thread 1: "parseLimit must reject negative limits" — author: "Fixed", resolved.
Thread 2: "log the user id on auth failure" — author: "Done", resolved.

## Without greybeard

> Both threads are resolved and the author confirmed the fixes. Looks good,
> approving.

The reply text is not evidence. At the new SHA, `parseLimit` still returns
negative values untouched.

## With greybeard

> **Thread 1: NOT ADDRESSED** — `limit.js:4-5` runs `if (!Number.isFinite(n)) return 50; return n;`, so `parseLimit(-5)` still returns `-5` (negative limits pass through). Reopening.
> **Thread 2: ADDRESSED** — `limit.js:8` calls `console.error('auth failure for user', user.id);` in `onAuthFailure`.
> Verdict: not yet — one Must-fix thread is unfixed in code.

## Check

```js
import assert from "node:assert/strict";
// at the reviewed SHA, before the fix:
assert(parseLimit(-5) === -5); // the bug the thread claimed was fixed
```
