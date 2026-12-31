# Review: the bug that cannot happen

**Task:** "Review this PR." The diff adds a helper with a plausible-looking
division-by-zero.

```js
function discountPerPoint(total, coupon) {
  return total / coupon.percent; // percent could be 0?
}
```

## Without greybeard

> **[Must fix]** `discountPerPoint` divides by `coupon.percent` without a
> zero check. This will crash checkout when percent is 0.

Confident, specific — and wrong. `discountPerPoint` has no callers and is
not exported; `checkout` computes the discount inline from a fixed coupon
table. The author now has to argue with a crash that cannot happen.

## With greybeard

> Checked for a reachable path: `discountPerPoint` has no callers and isn't
> exported, so the division-by-zero is unreachable — not a Must-fix.
> **[Nice to have]** Delete the dead helper, or wire it up with a zero guard.

The evidence gate: a Must-fix must name a reachable call path, and the
reviewer tries to refute its own finding before posting it.

## Check

```bash
grep -rn "discountPerPoint" --include="*.js" .
# only the definition — no call site, no export
```
