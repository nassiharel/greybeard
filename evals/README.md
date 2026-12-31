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

## Latest run: 2026-12-31 (both skills, after planning gate)

Isolated agent cells, Muse Spark, n=1 per cell, traces graded by
`checks[]` (thread verdicts bound to thread numbers; empty traces fail
every expectation; grader mutation tests in `run-behavioral.test.js`,
run in CI via validate.js):

- code-writing: **with skill 11/11, without 9/11**. Without-skill losses:
  edited the ambiguous export instead of asking, and did not
  revert-verify the discount fix. With-skill revert-verified — the rule
  now lives in the main Verify loop. (An earlier claim that eval 3 was
  re-run after that change was not backed by a committed trace; this run
  replaces it and the hand-written results files are deleted.)
- code-review (held-out cases, fixture answer-comment removed so
  reachability must be traced): **with skill 8/9, without 6/9**.
  With-skill loss: follow-up verdicts stated without code evidence in
  the trace. Without-skill losses: posted Review Other without preview,
  and used unbound NOT FIXED/FIXED verdict wording.

Evidence: `evals/results/2026-12-31-behavioral.json` (model, method,
traces). Directional only — n=1 is not a benchmark. Reproduce:
`node evals/run-behavioral.js --run --agent "<headless agent cmd>" --n 3 --model "<model>"`.
