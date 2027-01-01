# Code Review — Report Template & MR/PR Posting Recipes

## Step 5 Report Template (Mode 1)

```markdown
**What this change does:** <2–3 plain sentences.>
**Scope:** `<ref/files>` (~<N> lines) | **Assumed load:** <load>

## Engineering & Quality *(skip if empty)*
1. **[Must fix] <Short title>** (`path/file.py:L40-52`)
   - **What this is:** <1 sentence context.>
   - **Problem:** <concrete input/situation → wrong result.>
   - **Fix:** <smallest fix.>
   - **If we skip it:** <real consequence.>

## Standards & Architecture *(skip if empty)*
2. **[Judgement call] <Short title>** (`path/file.py:L18-34`) — same 4 fields.

## Spec Compliance *(or: "No spec available.")*
3. **[Must fix] <Short title>** (`path/file.py:L70-85`) — same 4 fields (quote spec line in **Problem**).

## Questions for the author *(skip if empty)*
- <Direct, answerable question for unverified assumptions or product ambiguities; prefix genuine two-way product choices with `DECISION:` and list options.>

---
**Summary:** Engineering: <N> (worst: #1) | Standards: <N> (worst: #2) | Spec: <N> (worst: #3)
**Verdict:** Ship. *(or: Fix 1 and 3 first. / Partial — <what was not reviewed>.)*
**Lean:** -<N> lines possible. *(only when lean/dead-code findings exist)*
**Not checked:** <one line if anything couldn't be verified>
```

---

## Fetching Existing MR/PR Threads (Step 1)

- **GitLab** (`:fullpath` auto-expands to the current repo's URL-encoded path; includes `head_sha` so Mode 2 follow-up passes know `<prev_reviewed_sha>` in fresh sessions):
  ```bash
  glab api --paginate "projects/:fullpath/merge_requests/<iid>/discussions?per_page=100" \
    | jq '[.[] | select(.notes | any(.system == false)) | {id, resolved: .notes[0].resolved, authors: ([.notes[] | select(.system == false) | .author.username] | unique), path: .notes[0].position.new_path, line: .notes[0].position.new_line, head_sha: .notes[0].position.head_sha, notes: [.notes[] | select(.system == false) | {author: .author.username, body}]}]'
  ```
  Never use `glab mr view --comments`, which can omit inline notes.
- **GitHub** (capture `commit_id` / `original_commit_id` on your prior inline comments for follow-up `<prev_reviewed_sha>`; use GraphQL `reviewThreads` when you need `isResolved` status):
  `gh api --paginate "repos/{owner}/{repo}/pulls/{pull_number}/comments"` and `.../issues/{pull_number}/comments`.

---

## Mode 2 Follow-Up Audit Shape

Before previewing new comments on a follow-up pass, show the thread audit and decisions ledger:

```markdown
| Thread | Location | Verdict | Code evidence at `<head_sha>` |
|--------|----------|---------|-------------------------------|
| #1 | `path/file.js:L12` | NOT ADDRESSED | `parseLimit(-5)` still returns `-5` |
| #2 | `path/file.js:L40` | ADDRESSED | `user.id` logged on line 41 |

**Decisions ledger (do not re-raise):** <accepted trade-offs from prior rounds, or none>
```

---

## Posting Recipe (Mode 2)

- **Style:** **Very simple words**, 1–3 plain sentences (severity tag + what goes wrong + one concrete fix). Imperative when certain, question when intent is uncertain; no filler.
- **Suggestion blocks:** For concrete 1–few line fixes on GitLab/GitHub, include a fenced ```` ```suggestion ```` block (or ```` ```suggestion:-N+M ```` for multi-line) containing *only* the exact replacement code with matching indentation so the author can apply in one click.
- **Inline cap:** On large MRs, cap inline threads at ~8–10 highest-impact items (`[Must fix]` + top `[Should fix]`); fold minor items into a top-level discussion or drop them.
- **Verify diff lines before preview:** Check every `file:line` against `git diff` *before* previewing so no out-of-hunk line hits HTTP 400. Prefer `+` lines (`new_line` only); for unchanged context lines, pass both `old_line` and `new_line`.
- **Out-of-diff findings:** Anchor to a directly related in-hunk line when one exists (e.g. a changed signature or new enum that caused the duplication/dead code); fall back to a **top-level discussion** (omit `position` on GitLab `POST .../discussions`; review `body` / issue comment on GitHub) for file- or MR-level issues.
- **GitLab (`glab api`):** Reuse `diff_refs.base_sha`, `diff_refs.start_sha`, and `diff_refs.head_sha` already fetched from `GET projects/:fullpath/merge_requests/:iid` in Step 1 (no extra `.../versions` call needed). Pipe JSON via `--input -` to `POST projects/:fullpath/merge_requests/:iid/discussions`; reply via `POST .../discussions/:discussion_id/notes`; resolve via `PUT .../discussions/:discussion_id -f resolved=true`; approve via `glab mr approve <iid>`.
- **GitHub (`gh api`):** Pipe JSON via `--input -` to `POST repos/{owner}/{repo}/pulls/{pull_number}/reviews` with `comments` on in-hunk lines; reply **in-thread** (never top-level) via `POST repos/{owner}/{repo}/pulls/{pull_number}/comments/{comment_id}/replies`; approve via `gh pr review <num> --approve`.
