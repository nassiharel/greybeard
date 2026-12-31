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
node evals/run-behavioral.js --run --agent "<headless agent cmd>" --n 3   # execute + grade + write results
node evals/run-behavioral.js --grade evals/results/<run>.json
```

`--run` executes each case with and without its skill (n=3 per cell by
default), each in a throwaway fixture copy, and grades `checks[]` against
the trace and files. The agent command reads the prompt on stdin;
`GREYBEARD_SKILL_FILE` points at the skill in the with condition. Tier 3
spends tokens, so it is not in CI. Record results including losses — a
results file that only shows wins is marketing, not evals.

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

## Latest run: 2026-12-31, code-review (held-out)

Three held-out cases written against the current skill without tuning it to
pass (unreachable bug, Review Other no-mutation, follow-up SHA thread
verification), n=1 per cell: **with skill 9/9, without 7/9**. The without
losses were both in Review Other: it duplicated the bot's backoff thread and
posted without preview/confirmation. See
`evals/results/2026-12-31-code-review.json`.
