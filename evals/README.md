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

## Behavioral results: none committed yet

As of 2026-12-31 the maintainer environment has no authenticated headless
agent available to `--run` (the installed agent CLI returns an auth error),
so no behavioral numbers are published and no results file is committed.
Simulated or hand-written traces are not evidence and must not be committed
as results. The first committed results file must be the exact output of:

```bash
node evals/run-behavioral.js --run --agent "<real headless agent cmd>" --n 1 --model "<real model name>"
```

with README numbers taken from `--grade` of that file.
