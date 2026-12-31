# Code Review — Deep-Dive Checklists

Load this file in Step 3 when reviewing non-trivial diffs (especially security, API/DB migrations, caching, or LLM/skill/rule diffs).

## Axis 1 — Deep-Dive Checks

### Bugs & Fragile Patterns
- **Boundary probing:** At every limit, test values just below and just above against the code's own rule, not only against ticket examples.
- **Stringly-typed dispatch:** Flag `getattr()` with string method names or dicts mapping to method-name strings that silently break on rename without a compile/type error.
- **Error-path & constructor leaks:** Flag handles, connections, timers, or locks leaked when init/constructors fail midway.
- **Silent retry killers:** Flag `try/except` blocks that swallow exceptions inside retrying jobs/tasks (e.g. Celery `autoretry_for`, queue consumers), silently disabling retries.
- **Duplicate side effects:** A timeout means unknown, not failed. Retried writes, payments, and messages need a stable idempotency key claimed atomically.

### Security, Auth & Blast Radius
- **SSRF:** Server-side URL fetches (and overridable base URLs/hosts used in authenticated requests) must enforce `https://`, a host allowlist, and private/reserved IP blocking.
- **Destructive path ops:** Delete/move/overwrite on data-derived paths must resolve symlinks (`realpath`) *before* checking an allowlisted root and minimum depth.
- **Error leakage:** Production error responses must return generic bodies — never stack traces, SQL, or internal host/path details.
- **Shared-enforcement escalation:** Escalate findings one severity tier when touching shared auth, validation, or tenant-enforcement middleware affecting all endpoints.
- **Security-bypass flags:** Flag new config flags or defaults that disable auth/JWT/validation checks on production paths.

### Contracts, API Compatibility & DB Migrations
- **API backward compatibility:** Beyond removed/renamed fields, flag **tightened validation** (optional → required, narrowed values), changed status codes, error shapes, or pagination on existing endpoints.
- **Rolling deploys:** Old and new code run together. Flag any schema or contract step that breaks either version, and drops or renames shipped with the code that stops using them.
- **DB migrations:** Flag table-rewriting / non-INSTANT DDL (e.g. `MODIFY COLUMN` type change, `ADD INDEX` / `FULLTEXT`, `STORED` generated columns, PK changes, positional `AFTER` columns, `ON UPDATE` defaults) and unindexed/unbounded bulk `UPDATE`/`DELETE` judged against **worst-case prod/tenant table size** — never dev or a single small reference tenant.

### Cache Traps
- **Key completeness:** Cache keys must include every dimension the response varies on (tenant, viewer/user, locale, permissions, feature flags).
- **Auth/permission caches:** Flag TTL-only caches of access-relevant data with no explicit invalidation path on role/permission change.
- **Negative caching & bounds:** Never cache origin errors; set an eviction policy and memory ceiling on in-process caches.

### LLM / Agent / Prompt / Skill / Rule Diffs
- Treat model output as untrusted; enforce permissions in code (not prompts); bound tokens/retries/loops; verify prompt/tool changes behaviorally.
- **Sibling & harness conflicts:** Grep sibling rules, commands, and eval/harness prompts for contradicting constraints (e.g. read-only vs. write), missing tool/permission boundaries or fallbacks, offline-eval interaction, and overlapping template sections.
- **No-op context tax:** Does the skill/rule actually shift behavior vs. what a frontier model already does by default? Trim pure restatements.
- **Trigger abuse:** Flag overly broad activation triggers (generic verbs like "debug"/"fix") or triggers that shadow an existing skill/command.
- **Secret-to-context & auto-approve blast radius:** Flag commands that print secrets into model stdout (instead of clipboard/file) or run destructive/broad ops on commonly auto-approved CLIs (`git`, `gcloud`, `kubectl`, `aws`) without explicit confirmation.

## Axis 2 — Deep-Dive Checks

### Clarity for a Stranger & AI Slop
- **Call-site names:** Flag names a stranger must open the definition to decode.
- **Bolted-on conditionals:** Flag new conditionals grafted onto an unrelated flow instead of a dedicated helper/policy.
- **Shape-only code:** Flag no-op implementations or values copied N times just to satisfy a too-wide interface.
- **AI slop:** Flag redundant `try/catch` or null guards on already-validated paths, history/changelog comments ("Added in v2 because..."), and excessive "what" comments.

### Fowler Smell Baseline *(repo standards override; always `[Judgement call]`)*
**Mysterious Name** · **Duplicated Code** · **Feature Envy** · **Data Clumps** · **Primitive Obsession** · **Repeated Switches** · **Shotgun Surgery** · **Divergent Change** · **Speculative Generality** · **Message Chains** · **Middle Man** · **Refused Bequest**.
