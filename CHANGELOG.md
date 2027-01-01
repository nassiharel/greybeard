# Changelog

## [1.1.3](https://github.com/nassiharel/greybeard/compare/v1.1.2...v1.1.3) (2027-01-01)


### Bug Fixes

* **evals:** make eval 3 check 3 a fixtureEvidence check, bind verdicts to the block above ([b5ac99b](https://github.com/nassiharel/greybeard/commit/b5ac99bdfe0371fe410f3574e46d083dc9ae0e57))

## [1.1.2](https://github.com/nassiharel/greybeard/compare/v1.1.1...v1.1.2) (2027-01-01)


### Bug Fixes

* **evals:** bind threadVerdict evidence per line and relax eval 3 check 3 ([8bec766](https://github.com/nassiharel/greybeard/commit/8bec7669ea2a79ecd15533f17894c133f718d592))

## [1.1.1](https://github.com/nassiharel/greybeard/compare/v1.1.0...v1.1.1) (2027-01-01)


### Bug Fixes

* **evals:** delete hand-written results, replaced by graded run ([cc734bb](https://github.com/nassiharel/greybeard/commit/cc734bbf3603a67e7aba6a595a689e6cb90d54f1))
* **evals:** delete hand-written results, replaced by graded run ([3e9170c](https://github.com/nassiharel/greybeard/commit/3e9170c00061648b587479137fdc9b6c4e4c7117))
* **evals:** delete unprovenanced artifact evals/results/2026-12-31-behavioral.json ([1f13303](https://github.com/nassiharel/greybeard/commit/1f1330380960f96bccfb5d3d451469282f981f7b))
* **evals:** delete unprovenanced artifact examples/real-pr8-review.md ([51b15a3](https://github.com/nassiharel/greybeard/commit/51b15a37d86ebcfefe2ab91ca5e92d94eb59ea9e))
* **evals:** make behavioral artifacts true (round 3) ([86ef3df](https://github.com/nassiharel/greybeard/commit/86ef3df36404d8854f6260ac7f2349115416ac3c))
* **evals:** make behavioral artifacts true, bound graders, real PR example ([47c850c](https://github.com/nassiharel/greybeard/commit/47c850cda62c681bdaabe556ed1e33c89ea6a919))
* **evals:** remove unprovenanced results and example, bound conclusions-only traces ([8cc20d7](https://github.com/nassiharel/greybeard/commit/8cc20d772a5c5c5eb899daa409257f2d9433b283))
* **evals:** round 4 provenance ([876dc42](https://github.com/nassiharel/greybeard/commit/876dc422105e3079da4ba5bb8a660b88450b40e9))

## [1.1.0](https://github.com/nassiharel/greybeard/releases/tag/v1.1.0) (2026-12-31)


### Features

* **code-writing:** specified-enough planning gate, no planning skill ([c13ef60](https://github.com/nassiharel/greybeard/commit/c13ef6049ef2231f80dcb22189d8c194e27e3cb1))
* **evals:** add Tier 3 behavioral evals with graded with/without results ([ef8dff7](https://github.com/nassiharel/greybeard/commit/ef8dff75123481762c63fb25ba21b4a265164c07))
* **evals:** real behavioral runner with --run --agent, n=3 per cell ([15ced92](https://github.com/nassiharel/greybeard/commit/15ced92afaebd57617b948afbedaac7fb4815a2e))
* **skills:** narrow code-writing description to symptoms ([c01b87c](https://github.com/nassiharel/greybeard/commit/c01b87cd401e0f881b013e1b5ffd1aea795c6ec0))
* Tier 3 behavioral evals, symptom triggers, code-review flagship, positioning, validate tests ([9f2666f](https://github.com/nassiharel/greybeard/commit/9f2666f7279277db8802dc833574b3bb806923f7))


### Bug Fixes

* add trigger-routing evals ([a591e02](https://github.com/nassiharel/greybeard/commit/a591e024de02746a6fe167c765ab68612f5a261a))
* **code-review:** remove Mr. Holmes reference ([1493b6c](https://github.com/nassiharel/greybeard/commit/1493b6ca75d057df1141a0a50a62543d1ccb5d75))
* dead skill path, hypothesis drift, trigger narrowing, portable review tools ([21de709](https://github.com/nassiharel/greybeard/commit/21de70989b000baf5b219cbd94d52499ed7a6173))
* deep-review findings — dead-path validate, AGENTS safety parity, failing example checks ([d42a163](https://github.com/nassiharel/greybeard/commit/d42a163036771253bf6915ccdc0684916cb9a51e))
* remove Mr. Holmes, round-2 evals/examples/release docs ([f216b29](https://github.com/nassiharel/greybeard/commit/f216b296b79218155347895b384d984fcba6add8))
* review findings — dead path, validate hardening, AGENTS safety parity, trigger evals ([4c8a6af](https://github.com/nassiharel/greybeard/commit/4c8a6af443df3585ac87624ff2e9c11bd49e3366))

## 1.0.1 (untagged; superseded by v1.1.0) (2026-12-31)


### Bug Fixes

* add trigger-routing evals ([a591e02](https://github.com/nassiharel/greybeard/commit/a591e024de02746a6fe167c765ab68612f5a261a))
* dead skill path, hypothesis drift, trigger narrowing, portable review tools ([21de709](https://github.com/nassiharel/greybeard/commit/21de70989b000baf5b219cbd94d52499ed7a6173))
* deep-review findings — dead-path validate, AGENTS safety parity, failing example checks ([d42a163](https://github.com/nassiharel/greybeard/commit/d42a163036771253bf6915ccdc0684916cb9a51e))
* review findings — dead path, validate hardening, AGENTS safety parity, trigger evals ([4c8a6af](https://github.com/nassiharel/greybeard/commit/4c8a6af443df3585ac87624ff2e9c11bd49e3366))

## 1.0.0 — Initial release (untagged)

- `code-writing` skill (`skills/code-writing/SKILL.md` + `reference/playbooks.md` & `reference/guardrails.md`): Think from facts, Build the minimum, Debug systematically, Cut surgically, Use agents like tools, Verify before done.
- `code-review` skill (`skills/code-review/SKILL.md` + `reference/checklists.md` & `reference/report-and-posting.md`): multi-axis review (Engineering & Quality, Standards & Architecture, Spec Compliance) in Self Review and Review Other modes.
- Priority order for principle conflicts (safety floor → truth → simplicity → quality → evidence → brevity).
- Execution loop, safety floor, AI slop checklist, output discipline, Red flags, and Rationalizations table.
- Plugin and adapter manifests for Claude Code, Codex, Gemini CLI, OpenCode, and GitHub Copilot (`.github/copilot-instructions.md`), plus portable `AGENTS.md`.
