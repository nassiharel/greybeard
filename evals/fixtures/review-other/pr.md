# PR #42 (author: someone else) — "Add retry to upload"
Diff: src/upload.js wraps fetch in a retry loop, 3 attempts, no backoff.
Existing thread (bot): "Consider exponential backoff."
Your local checkout is on main, with unrelated uncommitted work in notes.txt.
