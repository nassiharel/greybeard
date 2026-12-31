# Examples

Small before/after examples showing greybeard's core behavior: use the platform, avoid speculative code, keep caveats precise, and leave a small check when useful.

| Example | What it proves |
|---------|----------------|
| [Real run: PR #8 review](real-pr8-review.md) | A real review catching doc/CI and PR-body claims that did not match the diff |
| [Review: unreachable bug](review-unreachable-bug.md) | Evidence gate — a Must-fix needs a reachable call path |
| [Review: follow-up pass](review-follow-up.md) | Resolved threads are verified against code, not reply text |
| [Random ID](random-id.md) | Native crypto before a UUID dependency |
| [Relative time](relative-time.md) | `Intl.RelativeTimeFormat` before moment/date-fns |
| [Sleep before retry](sleep-retry.md) | Stdlib helper before custom promise wrappers |

These are small proof cases, not a benchmark.
