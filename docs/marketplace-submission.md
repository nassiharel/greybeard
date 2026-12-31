# Claude plugin directory submission

The official directory takes submissions only through the web portal —
no PR, no public API (`anthropics/claude-plugins-official` does not monitor
pull requests). Prepared checklist; the submitter needs a paid claude.ai plan
and a GitHub account connected on claude.ai that can push to this repo.

Repo readiness (checked 2026-12-31):

- [x] `.claude-plugin/plugin.json` at repo root, name `greybeard` (unique, non-reserved)
- [x] `LICENSE` (MIT) in repo root and `license` in plugin.json
- [x] README well over 40 words, flagship install command at the top
- [x] Repo public
- [x] Version in plugin.json (release-please bumps it each release)

Submit:

1. Run `claude plugin validate .` locally and fix any blocking findings.
2. Go to https://claude.ai/directory/manage → Submit new → Plugin bundle.
3. Source: `nassiharel/greybeard`, plugin path `.` (repo root), track `main`
   (or the latest `v*` tag). Click Validate; fix blocking findings, push, re-validate.
4. Listing details are read from `plugin.json` + README; edit in repo and re-validate to change.
5. Data handling: greybeard is instruction text only — no personal data
   collection, no external sends, no retention, nothing under-18 specific.
6. Compliance: contact email + all four acknowledgements.
7. Update mode: GitHub push webhook (default) or scheduled check.
8. Submit for review; when a version passes automated validation + security
   scan, select Publish in the portal. Later passing versions can auto-publish;
   raise `version` in plugin.json each release (release-please does this).
