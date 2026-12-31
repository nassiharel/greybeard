# Changelog

## [1.0.1](https://github.com/nassiharel/greybeard/compare/v1.0.0...v1.0.1) (2026-12-31)


### Bug Fixes

* add trigger-routing evals ([a591e02](https://github.com/nassiharel/greybeard/commit/a591e024de02746a6fe167c765ab68612f5a261a))
* dead skill path, hypothesis drift, trigger narrowing, portable review tools ([21de709](https://github.com/nassiharel/greybeard/commit/21de70989b000baf5b219cbd94d52499ed7a6173))
* deep-review findings — dead-path validate, AGENTS safety parity, failing example checks ([d42a163](https://github.com/nassiharel/greybeard/commit/d42a163036771253bf6915ccdc0684916cb9a51e))
* review findings — dead path, validate hardening, AGENTS safety parity, trigger evals ([4c8a6af](https://github.com/nassiharel/greybeard/commit/4c8a6af443df3585ac87624ff2e9c11bd49e3366))

## 1.0.0 — Initial release

- `code-writing` skill (`skills/code-writing/SKILL.md` + `reference/playbooks.md` & `reference/guardrails.md`): Think from facts, Build the minimum, Debug systematically, Cut surgically, Use agents like tools, Verify before done.
- `code-review` skill (`skills/code-review/SKILL.md` + `reference/checklists.md` & `reference/report-and-posting.md`): multi-axis review (Engineering & Quality, Standards & Architecture, Spec Compliance) in Self Review and Review Other modes.
- Priority order for principle conflicts (safety floor → truth → simplicity → quality → evidence → brevity).
- Execution loop, safety floor, AI slop checklist, output discipline, Red flags, and Rationalizations table.
- Plugin and adapter manifests for Claude Code, Codex, Gemini CLI, OpenCode, and GitHub Copilot (`.github/copilot-instructions.md`), plus portable `AGENTS.md`.
