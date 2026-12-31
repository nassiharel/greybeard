<p align="center">
  <img src="assets/logo.svg" alt="greybeard" width="220">
</p>

# greybeard

> Less AI slop. More engineering judgment and more correct code.

Most coding-agent mistakes are judgment failures, not syntax failures: guessing instead of asking,
building abstractions before the second case exists, patching symptoms, accepting review comments
blindly, touching unrelated code, and saying "done" without evidence.

greybeard is one unified operating discipline for that. Twenty seconds of
before/after — reviewing a PR whose author resolved your threads:

```text
without:  "Both threads resolved, author confirmed. Approving."
          (parseLimit(-5) still returns -5 at the new SHA)

with:     "Thread 1: NOT ADDRESSED — parseLimit still returns negative
          values in code. Thread 2: ADDRESSED — user id is logged."
```

Findings need evidence, and resolved threads are verified against the code,
not the reply text. That is the flagship skill, code-review, below.


1. **Think from facts** - surface load-bearing assumptions, ask only questions that change the implementation, and push back when the request is unsafe or overbuilt.
2. **Build the minimum** - reuse what exists, prefer stdlib and native platform features, avoid speculative dependencies and abstractions.
3. **Debug systematically** - reproduce, read the full error, trace bad data to its source, rank 2-3 hypotheses, and fix the root cause.
4. **Cut surgically** - every changed line traces to the request, verified root cause, or cleanup created by the change.
5. **Use agents like tools** - delegate only independent or review-worthy work, with complete task-specific context.
6. **Verify before done** - run the narrowest check that proves the behavior, then report the result plainly.

## Positioning

greybeard is not a lifecycle framework, not a TDD process, and not a planner.
It is judgment discipline: two skills that govern how an agent decides, cuts,
and proves — installable beside obra/superpowers or addyosmani/agent-skills
for process, or alone. It deliberately borrows Karpathy's simplicity rules
(think before coding, surgical changes, goal-driven verification) and
Google's review standard (approve when code health improves; don't block on
style). What is its own: the primitive ladder (existence → reuse → stdlib →
native platform → installed dependency → one line → minimum custom code),
"evidence expires on the next edit", never computing a test's expected value
with the production helper, skill-diff review checks (sibling-rule and
harness conflicts in prompt/skill changes), and code-review's Mode 2
machinery for reviewing other people's MRs without mutating your checkout.

## Start with code-review

The flagship is **code-review**: a multi-axis review (Engineering & Quality,
Standards & Architecture, Spec Compliance) with an evidence gate — every
Must-fix must name a reachable call path, and the reviewer must try to refute
its own findings before posting them. Self Review for your own branch, Review
Other for someone else's MR/PR, follow-up passes that verify resolved threads
against the code. Install it alone:

```bash
npx skills add nassiharel/greybeard --skill code-review
```

## The pair

greybeard ships two focused skills under `skills/`; code-review is the
standalone piece, **code-writing** is its pair — the judgment discipline that
stops the slop before review has to catch it:

| Skill | Path | When it activates |
|-------|------|-------------------|
| **code-review** | `skills/code-review/SKILL.md` | Multi-axis code review in Self Review or Review Other mode |
| **code-writing** | `skills/code-writing/SKILL.md` | Ambiguous requests, bloat, drive-by edits, random fixes, unverified done |

Each skill keeps its core loop in `SKILL.md` and loads deeper checklists/playbooks from its `reference/` folder on demand.

## Install

### `npx skills`

```bash
npx skills add nassiharel/greybeard --skill code-review   # flagship, standalone
npx skills add nassiharel/greybeard                        # both skills
```

### Claude Code plugin

```text
/plugin marketplace add nassiharel/greybeard
/plugin install greybeard@greybeard
```

The plugin manifest points at the same `skills/` directory (`skills/code-writing` and `skills/code-review`).

### Codex

Codex can use the native plugin manifest in `.codex-plugin/plugin.json`, or the portable
instructions file:

```bash
curl -o AGENTS.md \
  https://raw.githubusercontent.com/nassiharel/greybeard/main/AGENTS.md
```

> **Warning:** this overwrites an existing `AGENTS.md`. Back it up first (`cp AGENTS.md AGENTS.md.bak`) or merge the greybeard rules into it manually. The portable file is the code-writing digest only; it does not include the code-review skill.

Use `~/.codex/AGENTS.md` if you want the compact rules globally.

### Gemini CLI

This repo ships `gemini-extension.json` with `contextFileName` set to `AGENTS.md`, so the compact
rules load as extension context.

```bash
gemini extensions install https://github.com/nassiharel/greybeard
```

Restart Gemini CLI after installing or updating the extension.

### OpenCode

OpenCode can read `AGENTS.md` from the project root. This repo also ships a thin plugin that
registers `skills/` and injects `AGENTS.md` only when it has not already been loaded.

Add the plugin to your `opencode.json`:

```json
{
  "plugin": ["./.opencode/plugins/greybeard.mjs"]
}
```

If you keep one shared checkout, point that entry at the plugin's absolute path.

### GitHub Copilot

Copilot reads `.github/copilot-instructions.md` from a repository. Install the compact rules with:

```bash
curl --create-dirs -o .github/copilot-instructions.md \
  https://raw.githubusercontent.com/nassiharel/greybeard/main/.github/copilot-instructions.md
```

> **Warning:** this overwrites an existing `.github/copilot-instructions.md`. Back it up first or merge manually.

## Files

| File | Purpose |
|------|---------|
| `skills/code-writing/SKILL.md` | Canonical code-writing skill (with `reference/guardrails.md` and `reference/playbooks.md`) |
| `skills/code-review/SKILL.md` | Multi-axis code-review skill (with `reference/checklists.md` and `reference/report-and-posting.md`) |
| `AGENTS.md` | Compact portable rules for agents that read project instructions |
| `.github/copilot-instructions.md` | Copilot adapter generated from `AGENTS.md` |
| `.claude-plugin/plugin.json` & `marketplace.json` | Claude Code plugin & marketplace metadata |
| `.codex-plugin/plugin.json` | Codex plugin metadata |
| `gemini-extension.json` | Gemini CLI extension metadata |
| `opencode.json` and `.opencode/plugins/greybeard.mjs` | OpenCode plugin adapter |

## How to know it is working

You should see smaller diffs, fewer invented abstractions, earlier clarifying questions, more
root-cause debugging, review feedback checked before implementation, honest tests, and final answers
that lead with what changed and what was verified.

Real run, not synthetic: reviewing greybeard's own [PR #8](https://github.com/nassiharel/greybeard/pull/8),
the review caught a CONTRIBUTING claim ("trigger evals run in CI") that the
workflow did not support, and a sub-agent threshold change (50 → 300 lines)
missing from the PR body — both verified against the diff, both fixed in the
same PR. Full trace: [`examples/real-pr8-review.md`](examples/real-pr8-review.md).

See [`examples/`](examples/) for small before/after proof cases. Evals live in `evals/`:
trigger-routing in CI (`node evals/run-triggers.js`), plus Tier 3 behavioral cases
(`evals/cases/`, Anthropic skill-creator `evals.json` schema) run with vs without the skill.
Latest behavioral run (2026-12-31, Muse Spark, n=1 per cell, directional
not a benchmark), re-run after the planning gate with bound thread-verdict
graders: **code-writing with skill 11/11, without 9/11; code-review with
8/9, without 6/9**. Traces and per-expectation evidence:
`evals/results/2026-12-31-behavioral.json`. Reproduce with one command:
`node evals/run-behavioral.js --run --agent "<headless agent cmd>" --n 3 --model "<model>"`.

## Philosophy

- **Safety floor first** - simplicity never removes validation, auth, data integrity, or explicit requirements.
- **Truth over momentum** - name uncertainty instead of hiding it.
- **Simplicity over cleverness** - the best code is still the code never written.
- **Root cause over symptoms** - patch once where the bug begins.
- **Evidence over confidence** - done means checked.
- **Brevity over filler** - cut prose, not precision.

## License

[MIT](LICENSE).
