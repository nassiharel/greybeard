# Code Writing — Deep-Dive Playbooks

Load this file for non-trivial debugging, multi-option design choices, dependency vetting, or subagent delegation.

## Debugging Playbook (Three-Strike Rule)

1. **Capture the full signal first.** Read the entire stack trace, failing assertion, exit code, and surrounding logs — never just the last line.
2. **Pin the reproduction.** Find the smallest command or test that fails deterministically. If it cannot be reproduced locally, name the missing fact (env var, fixture, seed, race condition).
3. **Diff the environment and recent history.** Check `git log -n 10 --oneline` on touched files, config/env drift, and dependency versions before assuming the code logic is wrong.
4. **Trace bad data backward.** Start at the crash or wrong output and walk upstream until you find the first place a value diverges from expectation.
5. **Compare against a working sibling.** Find a similar path in the same repo that works and diff the two.
6. **Commit to one falsifiable hypothesis.** Write it down: *"X is the root cause because Y; changing Z will make check C pass."*
7. **Fix at the shared source.** If multiple callers hit the same defect, fix the shared callee or contract — not a one-off guard at the first caller mentioned.
8. **Three-strike stop.** After three failed fix attempts, stop patching. Re-read the assumptions from scratch, question the design, or surface the exact missing fact to the user.

---

## Simplicity & Dependency Vetting

Before introducing a new helper, abstraction, or package:

- **Rule of three for abstractions:** Wait for a real second/third call site with shared invariants before extracting an interface, factory, or generic base. Two similar blocks that evolve independently are cheaper than the wrong shared abstraction.
- **Dependency bar:** A new third-party package must save non-trivial, error-prone code that stdlib/platform/existing deps cannot cover. Check maintenance, license, install scripts, and bundle/runtime cost before adding it.
- **Deliberate ceilings:** When choosing a simpler design with a known scale or feature limit, mark it with one short comment so future maintainers know the trigger to upgrade:
  `// greybeard: global lock, per-account locks if throughput matters`

---

## Options Framing (Before Non-Trivial Edits)

Surface options only when a choice meaningfully changes behavior, architecture, compatibility, or risk:

- Present **2–3 concrete paths** with their real tradeoffs (complexity, migration cost, failure mode).
- **Recommend one** explicitly and state why.
- Ask only questions whose answer changes the implementation — never ask for permission on obvious mechanical steps.

---

## Verification Ladder

Run the **narrowest** check that proves the behavior, then widen only when risk warrants it:

1. **Targeted unit/behavior test** for the touched function or bug (prefer a failing test before the fix).
2. **Type-check / lint / validator** on touched files or package.
3. **Integration / contract check** when changing public APIs, schemas, auth, or cross-module boundaries.
4. **Mutation sanity check (mental or quick revert):** Confirm the test actually fails if your fix is reverted.

Never claim a check passed unless you ran it and read its exit code and output.

---

## Agent Delegation & Review Verification

- **Do it yourself** for focused reads, single-module edits, and straightforward fixes.
- **Delegate to subagents** only for genuinely independent parallel workstreams, broad cross-repo exploration, or isolated review (see sibling `code-review` skill).
- **Context hygiene:** Pass exact file paths, goal, constraints, and done criteria — not raw conversation transcripts.
- **Verify review feedback:** Treat every human or bot review comment as a hypothesis. Check the actual code and callers before editing; fix valid issues cleanly, and push back with concrete evidence when a comment is mistaken.
