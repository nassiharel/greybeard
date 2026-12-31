# Real run: reviewing greybeard PR #8 (2026-12-31)

Not synthetic. During greybeard's own round-2 work, a reviewer pass on
[PR #8](https://github.com/nassiharel/greybeard/pull/8) caught two
truth-in-artifacts defects before merge. Trace excerpt, verbatim:

> 1. CONTRIBUTING.md now says the trigger evals are "run in CI", but
>    .github/workflows/validate.yml was not touched and still runs only
>    validate.js. Either wire evals/run-triggers.js into the workflow
>    (one step) or drop the CI claim.
>
> 2. The PR body doesn't mention a real behavior change in the diff:
>    the code-review skill's sub-agent threshold moved from >= ~50 lines
>    to >= ~300 lines, with 50-300 lines reviewed inline. Worth stating
>    in the description.

Both were verified against the diff, not the PR description: the workflow
file was absent from the changed-files list, and the threshold change was
present in `skills/code-review/SKILL.md`. Fixes landed in the same PR
(evals run via validate.js, which CI executes; behavior change called out
in the PR body).
