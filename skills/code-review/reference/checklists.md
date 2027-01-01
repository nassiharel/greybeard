# Code Review — Deep-Dive Checklists

Load this file in Step 3 when reviewing non-trivial diffs (especially security, API/DB migrations, caching, or LLM/skill/rule diffs).

## Axis 1 — Deep-Dive Checks

### Bugs & Fragile Patterns
- **Boundary probing:** At every limit, test values just below and just above against the code's own rule, not only against ticket examples.
- **Stringly-typed dispatch:** Flag `getattr()` with string method names or dicts mapping to method-name strings that silently break on rename without a compile/type error.
- **Error-path & constructor leaks:** Flag handles, connections, timers, or locks leaked when init/constructors fail midway.
- **Silent retry killers & duplicate error handling:** Flag `try/except` blocks that swallow exceptions inside retrying jobs/tasks (e.g. Celery `autoretry_for`, queue consumers), silently disabling retries. Also flag log-and-rethrow (handle *or* wrap-and-return an error, never both).
- **Duplicate side effects:** A timeout means unknown, not failed. Retried writes, payments, and messages need a stable idempotency key claimed atomically.
- **Mutation-checking tests:** For risky new branches, mentally (or locally in Mode 1) invert a condition (`!` or `&&` ↔ `||`); if the test suite would still stay green, flag the unverified path and name the missing case.

### Security, Auth & Blast Radius
- **SSRF:** Server-side URL fetches (and overridable base URLs/hosts used in authenticated requests) must enforce `https://`, a host allowlist, and private/reserved IP blocking **after DNS resolution and on redirects**.
- **Destructive path ops (triple-check):** Trust follows who *wrote* the data, not the channel that carried it. Before deleting, moving, or overwriting data-derived paths, verify all three: (1) resolve symlinks (`realpath`) under an allowlisted root, (2) at least one level below that root, and (3) explicit ownership check immediately before execution.
- **Error leakage:** Production error responses must return generic bodies — never stack traces, SQL, or internal host/path details.
- **Shared-enforcement escalation:** Escalate findings one severity tier when touching shared auth, validation, or tenant-enforcement middleware affecting all endpoints.
- **Security-bypass flags:** Flag new config flags or defaults that disable auth/JWT/validation checks on production paths.

### Contracts, API Compatibility & DB Migrations
- **API backward compatibility:** Beyond removed/renamed fields, flag **tightened validation** (optional → required, narrowed values), changed status codes, error shapes, default values, observable ordering, or pagination on existing endpoints (Hyrum's Law).
- **Rolling deploys:** Old and new code run together. Flag any schema or contract step that breaks either version, and drops or renames shipped with the code that stops using them.
- **DB migrations:** Flag table-rewriting / non-INSTANT DDL (e.g. `MODIFY COLUMN` type change, `ADD INDEX` / `FULLTEXT`, `STORED` generated columns, PK changes, positional `AFTER` columns, `ON UPDATE` defaults) and unindexed/unbounded bulk `UPDATE`/`DELETE` judged against **worst-case prod/tenant table size** — never dev or a single small reference tenant.

### Cache Traps
- **Key completeness:** Cache keys must include every dimension the response varies on (tenant, viewer/user, locale, permissions, feature flags).
- **Auth/permission caches:** Flag TTL-only caches of access-relevant data with no explicit invalidation path on role/permission change.
- **Negative caching & bounds:** Never cache origin errors; set an eviction policy and memory ceiling on in-process caches.

### Dependency Upgrades
- **Changelog over semver:** Read the changelog/migration notes — a "patch" bump can still carry behavioral changes.
- **One package per change:** Flag bulk "bump deps" PRs that hide which upgrade broke the build and prevent clean reverts.
- **Transitive lockfile diff:** Review the lockfile diff (never hand-edited) alongside a green suite before and after.

### LLM / Agent / Prompt / Skill / Rule Diffs
- Treat model output as untrusted; enforce permissions in code (not prompts); bound tokens/retries/loops; verify prompt/tool changes behaviorally.
- **Sibling & harness conflicts:** Grep sibling rules, commands, and eval/harness prompts for contradicting constraints (e.g. read-only vs. write), missing tool/permission boundaries or fallbacks, offline-eval interaction, and overlapping template sections.
- **No-op context tax:** Does the skill/rule actually shift behavior vs. what a frontier model already does by default? Trim pure restatements.
- **Trigger abuse:** Flag overly broad activation triggers (generic verbs like "debug"/"fix") or triggers that shadow an existing skill/command.
- **Secret-to-context & auto-approve blast radius:** Flag commands that print secrets into model stdout (instead of clipboard/file) or run destructive/broad ops on commonly auto-approved CLIs (`git`, `gcloud`, `kubectl`, `aws`) without explicit confirmation.

## Axis 2 — Deep-Dive Checks

### Named Structural Remedies (Prescriptive Feedback)
Never comment just "this is complex." Prescribe one concrete move:
1. **Replace conditional chain** with an explicit dispatcher or typed model.
2. **Collapse duplicate branches** into a single flow.
3. **Separate orchestration from business logic.**
4. **Move feature-specific logic** out of shared modules into domain packages.
5. **Make type boundaries explicit** to remove downstream null/type checks.
6. **Delete pass-through wrappers** (apply the Deletion Test: if deleting the wrapper leaves call sites cleaner, delete it).

### Complexity Location Test
Count the concepts a reader must hold in working memory. If a refactor only moves logic to another layer without reducing that count, reject it — prefer moves that eliminate whole modes, branches, or classes.

### Clarity for a Stranger & AI Slop
- **Call-site names:** Flag names a stranger must open the definition to decode.
- **Bolted-on conditionals:** Flag new conditionals grafted onto an unrelated flow instead of a dedicated helper/policy.
- **Shape-only code:** Flag no-op implementations or values copied N times just to satisfy a too-wide interface.
- **AI slop:** Flag redundant `try/catch` or null guards on already-validated paths, history/changelog comments ("Added in v2 because..."), and excessive "what" comments.

### Fowler Smell Baseline *(repo standards override; always `[Judgement call]`)*
- **Mysterious Name:** name doesn't reveal what it does/holds → rename (or clarify murky design).
- **Duplicated Code:** same logic shape repeated across hunks/files → extract shared shape.
- **Feature Envy:** method reaches into another object's data more than its own → move onto that data.
- **Data Clumps:** same fields/params keep travelling together → bundle into one type.
- **Primitive Obsession:** raw primitive/string for a domain concept → give it a small type.
- **Repeated Switches:** same type-switch/`if`-cascade recurs → replace with polymorphism or one shared map.
- **Shotgun Surgery:** one logical change forces scattered edits across many files → co-locate what changes together.
- **Divergent Change:** one module edited for several unrelated reasons → split by reason to change.
- **Speculative Generality:** hooks/params/abstractions for needs not in the spec → delete and inline.
- **Message Chains:** long `a.b().c().d()` walks callers shouldn't depend on → hide behind one method.
- **Middle Man:** class/function mostly delegating onward → delete it, call target directly.
- **Refused Bequest:** subclass ignores/overrides most inherited behavior → replace inheritance with composition.
