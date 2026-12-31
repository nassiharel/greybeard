# Sleep before retry

**Task:** "Wait 250ms in a Node.js 22 script before retrying once."

## Without greybeard

```js
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function retry(fn) {
  try {
    return await fn();
  } catch {
    await sleep(250);
    return fn();
  }
}
```

The wrapper is not wrong, but owning it is unnecessary for one retry path.

## With greybeard

```js
import { setTimeout as sleep } from "node:timers/promises";

let result;
try {
  result = await fn();
} catch {
  await sleep(250);
  result = await fn();
}
```

Extract a retry helper only when a second call site needs the same policy.

## Check

```js
import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";

let attempts = 0;
const fn = async () => {
  attempts += 1;
  if (attempts === 1) throw new Error("try again");
  return "ok";
};

let result;
try {
  result = await fn();
} catch {
  await sleep(250);
  result = await fn();
}

assert.equal(attempts, 2);
assert.equal(result, "ok");
```
