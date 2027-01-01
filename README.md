<p align="center">
  <img src="assets/logo.svg" alt="greybeard" width="220">
</p>

# greybeard

> Less AI slop. More engineering judgment and more correct code.

Most coding-agent mistakes are judgment failures, not syntax failures: guessing instead of asking, building abstractions before a second case exists, patching symptoms, accepting review comments blindly, touching unrelated code, and claiming "done" without evidence.

greybeard is one unified operating discipline for that — two focused, compact skills (`code-review` and `code-writing`) with deep checklists loaded only on demand.

```text
without:  "Both threads resolved, author confirmed. Approving."
          (limit.js:4-5 still runs `if (!Number.isFinite(n)) return 50; return n;`, so parseLimit(-5) returns -5)

with:     Thread 1: NOT ADDRESSED — limit.js:4-5 `if (!Number.isFinite(n)) return 50; return n;` leaves `parseLimit(-5)` returning `-5`.
          Thread 2: ADDRESSED — limit.js:8 logs `console.error('auth failure for user', user.id);`.
```

Findings require code evidence, and resolved threads are verified against the diff, not the reply text.

---

## Disclaimer & Lineage

**greybeard is a synthesis, not a from-scratch invention.** It combines, refines, and distills battle-tested ideas from many high-quality open-source engineering skills and guidelines — tightened into two concise, non-overlapping skills without framework bloat.

Key influences and borrowed ideas include:
- **Andrej Karpathy's LLM coding guidelines** (`multica-ai/andrej-karpathy-skills`) — think before coding, simplicity first, surgical changes, goal-driven verification.
- **Google Engineering Practices** — approve when code health improves; don't block on personal style.
- **Ponytail** (`DietrichGebert/ponytail`) — the primitive ladder, "senior dev who gets paged" review lens, deliberate ceiling comments (`shortcut:`, renamed `greybeard:` here), and plain-English findings.
- **Superpowers** (`obra/superpowers`) — systematic root-cause debugging, verification-before-completion iron law, anti-performative review reception, and rationalization tables.
- **Addy Osmani's `agent-skills`** — multi-axis review, mutation-verified tests, named structural remedies, doubt-driven adversarial review (artifact + contract only), and destructive path triple-checks.
- **Matt Pocock's engineering skills** — strict axis separation (Standards vs. Spec), Fowler smell baseline, deep vs. shallow modules (Deletion Test & Two-Adapter rule), load-bearing minimal reproducers, and tagged `[DEBUG-xxxx]` probes.

**What greybeard adds and unifies:** one conflict-resolution priority order (`safety floor → truth → simplicity → quality → evidence → brevity`), explicit **assumed load** framing, a single specified-enough gate instead of a heavy planning lifecycle, Mode 2 MR/PR review machinery that never mutates your local checkout, SHA-scoped follow-up thread verification against code, skill/prompt-diff review checks, and portable adapters kept in sync by CI.

---

## Start with `code-review`

The flagship skill is **`code-review`**: a multi-axis review (Engineering & Quality, Standards & Architecture, Spec Compliance) with an adversarial evidence gate — every `[Must fix]` must cite a reachable call path, and the reviewer tries to refute its own findings before reporting them.

- **Mode 1 — Self Review:** full review of your branch/diff, report written outside the repo, optional fix pass with mutation checks.
- **Mode 2 — Review Other:** inspects someone else's GitLab MR or GitHub PR without mutating your checkout, reads existing human/bot threads to avoid duplicates, previews inline comments in plain English before posting, and verifies resolved threads against code on follow-up passes.

Install it standalone:

```bash
npx skills add nassiharel/greybeard --skill code-review
```

## The Pair

Install both skills to stop AI slop before review has to catch it:

| Skill | Path | What it governs |
|-------|------|-----------------|
| **code-review** | `skills/code-review/SKILL.md` | Multi-axis review in Self Review or Review Other mode, evidence gate, MR/PR posting |
| **code-writing** | `skills/code-writing/SKILL.md` | Fact-based framing, minimal code ladder, root-cause debugging, surgical diffs, counterfactual verification |

**The six core moves (`code-writing`):**
1. **Think from facts** — apply the specified-enough gate, ask the single load-bearing question, push back on unsafe or overbuilt asks.
2. **Build the minimum** — stop at the first rung that holds: *need to exist → reuse → stdlib → native platform → installed dep → one line → minimum custom code*.
3. **Debug systematically** — reproduce first, instrument boundaries, trace bad data backward, rank 2–3 falsifiable hypotheses, stop after three failed fixes.
4. **Cut surgically** — every changed line traces to the ask or root cause; no drive-by edits; verify review feedback before implementing.
5. **Use agents like tools** — parallelize only independent work; pass sparse context pointers; verify subagent output independently.
6. **Verify before done** — counterfactual/revert-verified tests, independent expected literals, fresh command output after the last edit.

Each skill keeps its core loop compact in `SKILL.md` (~110–130 lines) and loads deeper checklists and playbooks from its `reference/` folder only when needed.

## Positioning

greybeard is **not** a lifecycle framework, not a TDD process, and not a planner. It is **judgment discipline** — installable beside process frameworks like `obra/superpowers` or `addyosmani/agent-skills`, or on its own.

---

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

### Codex

Use the native plugin manifest in `.codex-plugin/plugin.json`, or install the portable rules file:

```bash
curl -o AGENTS.md \
  https://raw.githubusercontent.com/nassiharel/greybeard/main/AGENTS.md
```

> **Warning:** this overwrites an existing `AGENTS.md`. Back it up first (`cp AGENTS.md AGENTS.md.bak`) or merge manually. `AGENTS.md` is the compact `code-writing` digest only; it does not include `code-review`. Use `~/.codex/AGENTS.md` for global rules.

### Gemini CLI

Ships `gemini-extension.json` with `contextFileName` set to `AGENTS.md`:

```bash
gemini extensions install https://github.com/nassiharel/greybeard
```

Restart Gemini CLI after installing or updating.

### OpenCode

Reads `AGENTS.md` from the project root, or register the thin plugin in `opencode.json` (registers `skills/` and injects `AGENTS.md` only if not already loaded):

```json
{
  "plugin": ["./.opencode/plugins/greybeard.mjs"]
}
```

### GitHub Copilot

```bash
curl --create-dirs -o .github/copilot-instructions.md \
  https://raw.githubusercontent.com/nassiharel/greybeard/main/.github/copilot-instructions.md
```

> **Warning:** overwrites an existing `.github/copilot-instructions.md`. Back it up first or merge manually.

---

## Repository Layout

| File | Purpose |
|------|---------|
| `skills/code-writing/SKILL.md` | Canonical code-writing skill (+ `reference/guardrails.md`, `reference/playbooks.md`) |
| `skills/code-review/SKILL.md` | Multi-axis code-review skill (+ `reference/checklists.md`, `reference/report-and-posting.md`) |
| `AGENTS.md` | Compact portable digest for rules-file agents |
| `.github/copilot-instructions.md` | Copilot adapter synced from `AGENTS.md` |
| `.claude-plugin/plugin.json` & `marketplace.json` | Claude Code plugin & marketplace metadata |
| `.codex-plugin/plugin.json` | Codex plugin metadata |
| `gemini-extension.json` | Gemini CLI extension metadata |
| `opencode.json` & `.opencode/plugins/greybeard.mjs` | OpenCode plugin adapter |

## Proof Cases & Evals

See [`examples/`](examples/) for small before/after proof cases.

Evals live in `evals/` (see `evals/README.md`):
- **Tier 1 (Structural, CI):** `node .github/scripts/validate.js` — frontmatter, manifests, dead-path check, `AGENTS.md` safety parity, and mutation tests.
- **Tier 2 (Trigger routing, CI):** `node evals/run-triggers.js` — positive prompts rank their skill first; negatives route nowhere.
- **Tier 3 (Behavioral, on demand):** `evals/cases/` (Anthropic skill-creator `evals.json` schema) run with vs. without the skill via `node evals/run-behavioral.js --run --agent "<headless agent cmd>" --n 1 --model "<model>"`. No behavioral numbers are published until produced directly by the runner.

## Philosophy

- **Safety floor first** — simplicity never removes validation, auth, data integrity, or explicit requirements.
- **Truth over momentum** — name uncertainty instead of hiding it.
- **Simplicity over cleverness** — the best code is still the code never written.
- **Root cause over symptoms** — patch once where the bug begins.
- **Evidence over confidence** — done means checked.
- **Brevity over filler** — cut prose, not precision.

## License

[MIT](LICENSE).
