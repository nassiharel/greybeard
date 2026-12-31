# Skill evals

Three tiers, sized for two skills:

| Tier | What it checks | Runs |
|------|----------------|------|
| 1. Structural | Frontmatter, manifests, dead paths, AGENTS safety parity (`node .github/scripts/validate.js`) | CI |
| 2. Trigger routing | Positive prompts rank their skill first, negatives rank nowhere (`node evals/run-triggers.js`, also run by validate.js) | CI |
| 3. Behavioral | An agent with the skill satisfies `expectations[]`, graded from the execution trace, with vs without the skill | On demand (tokens) |

Tier 3 case schema is Anthropic skill-creator's `evals.json`
(`skill_name` + `evals[]` with `id`, `prompt`, `expected_output`, `files[]`,
`expectations[]`), as adopted by addyosmani/agent-skills, plus their optional
`kind` field (`execution` | `dialogue`). Cases live in `evals/cases/`,
fixtures in `evals/fixtures/` (`files[]` paths are relative to it), graded
results in `evals/results/`.

```bash
node evals/run-behavioral.js --dry-run                     # print the with/without plan
node evals/run-behavioral.js --grade evals/results/<run>.json
```

Execution needs a headless agent, so Tier 3 is not in CI: run each case in a
throwaway copy of its fixture, once with the skill loaded and once without,
grade the trace against `expectations[]`, and record the results file —
including losses. A results file that only shows wins is marketing, not evals.

## Latest run: 2026-12-31, code-writing

One isolated agent run per cell (n=1, same model): **with skill 10/11
expectations, without 9/11** before the fix below; see
`evals/results/2026-12-31-code-writing.json` for per-expectation evidence.
Directional only — three scenarios, one run each, is not a benchmark.

The loss that mattered: neither condition revert-verified the bug fix
(pass with fix → fail with fix reverted → pass restored). The rule lived only
in `reference/playbooks.md`, which the agent never loaded for a small fix.
It now sits in the main Verify loop of `skills/code-writing/SKILL.md` and in
`AGENTS.md`, and eval 3 was re-run with the skill after the change (result
recorded in the same file).
