# IOP-277 — CI migration admission execution

Status: Completed; integrated into develop and published to origin.
Authorized by the owner's 2026-12-09 request to fix failing Actions checks.
Branch: `fix/IOP-277-ci-demo-migrations`, from clean develop at `9ead881`.
[Scope](../items/IOP-277-ci-demo-migrations.md).

## Changes and execution

- Actions jobs 148157122140 and 148145649009 failed before analytical/reporting
  setup: the explicit maintenance inventory omitted the reviewed
  `20261209000000-single-equipment-searches` migration. Admit that revision in
  `infra/database/demo-maintenance.ts`; retain exact history comparison, role,
  lock, target, marker, quota and isolation safeguards. Source fix: `4be36cc`.
- Compare the reviewed inventory with the independent committed-SQL test helper.
  The new regression initially failed with exactly the missing entry and passed
  after the fix. Place it in `configuration.spec.cjs` so `db:test:unit` runs it
  before expensive integration setup. No workflow gates or assertions weakened.
- Database CLI owns the change; no API/domain boundary, migration, architectural
  pattern or installed data change. Reuse Accepted ADR-0032/0034. Read IOP-275/276
  contexts are English; no translation-only changes were needed.

## Validation and evidence

Locked Node 24.21.0/npm 10.9.2 Linux tooling, synthetic PostgreSQL 17.6 and Chromium
ran through WSL Docker with disposable clones/containers. Logs and browser captures
remain ignored under `.railway/IOP-277/`.

| Check | Result |
| --- | --- |
| Typechecks, API/web/database builds, design guards, generated contract | Passed |
| Script units | 14 suites / 114 tests passed |
| API units/HTTP/architecture | 64 suites / 652 tests passed |
| Web units | 84 suites / 619 tests passed |
| Early database units, including inventory guard | 79 passed on Windows and Linux |
| PostgreSQL integration | All 32 suites / 352 tests verified across runs |
| Full Playwright suite | 202 passed, 9.0 minutes, normal single worker |
| All four workflow Dockerfiles | Built successfully |
| Synthetic Railway image | Passed migrations, web/API, secure login, required password change, non-root runtime |
| Indexed secret rules | Zero findings in 1,780 clone files; five staged story files also passed |

The initial aggregate `test:poc` attempts were not successful: nested Docker first
needed the supported `database` hostname, then backup/restore tests needed Docker's
CLI as well as its socket. After correcting only the runner environment, 30 database
suites/350 tests passed, then the two affected suites passed (2 tests, 30.8 seconds).
Unknown-schema reset refusal, retained snapshots, saved-search isolation and real
browser imports pass. The remaining full browser layer also passed; this evidence
does not claim one uninterrupted successful aggregate invocation.

Image builds used a clean tracked-source archive plus the maintenance fix to avoid
Windows metadata restrictions on excluded local files. Synthetic Compose resources
were removed and the previous `iop-railway:ci` tag restored. Existing services/data
were preserved. Existing React/Three.js/Vite advisories are not new failures.

## Closure

Source correction and early guard committed as `4be36cc` and `2f4f8fe`. Owner
approved merging the story into develop and pushing both branches to origin on
2026-12-09; see the [publication record](IOP-277-publication-plan.md).
Documentation closure accompanies the runtime correction in the same push range.
Local validation and Git publication do not establish remote Actions or deployment
success.
