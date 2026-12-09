# IOP-277 — CI migration admission execution

Status: In progress. Owner requested failing Actions checks be fixed on 2026-12-09.
Branch: `fix/IOP-277-ci-demo-migrations`, created from clean develop at `9ead881`.
[Scope](../items/IOP-277-ci-demo-migrations.md).

## Changes and steps

1. Inspect failing Actions jobs/logs and reproduce the unsupported schema check.
   Confirmed jobs 148157122140 and 148145649009 fail before analytical/reporting
   tests can initialize, with 30 affected tests. Builds/API/web tests pass remotely.
2. Update the explicit reviewed inventory in `infra/database/demo-maintenance.ts`
   for `20261209000000-single-equipment-searches`. Preserve role, lock, target,
   marker, history, quota and data-isolation safeguards. Add an independent inventory
   regression to `infra/database/test/migration-catalog.spec.cjs`; no dynamic schema
   acceptance or skipped assertions.
3. Validate inventory and real register/reset suites, then complete `npm run test:poc`
   using Node 24.21.0/npm 10.9.2 in an isolated Linux container via available WSL Docker.
   Use test-owned ephemeral dependencies/databases and existing synthetic fixtures;
   never target installed datasets. Record any further failures before their fixes.
   Also build the four workflow Dockerfiles and run the existing synthetic Railway
   image check through WSL; preserve the previous local CI image tag afterward.
4. Synchronize item/backlog and evidence, archive this plan, check docs/whitespace
   and commit locally. Obtain publication approval for this fix branch/develop.

Expected files: database maintenance tooling and inventory regression; this item's
planning records/backlog. Existing integration tests exercise actual maintenance
registration/reset and reject an unknown history entry. Read IOP-275/276 contexts
are English; no translation-only edits are needed. Database CLI owns this behavior;
no application/adapter boundary or new architectural pattern changes.

## Validation and evidence

Planned: reproduce inventory mismatch; focused database unit/integration checks;
full `test:poc` if prerequisites work; document exact outcomes and remote evidence.

- Added the independent catalog comparison before the inventory fix. Database
  build passed and the new regression failed with exactly the missing
  `20261209000000-single-equipment-searches` entry. After adding that reviewed
  migration, both inventory tests pass. Production history admission still uses
  exact comparison; unknown entries remain rejected by existing integration tests.
- Windows has no native Docker CLI, but the Ubuntu WSL integration has a working
  Docker daemon. Full validation uses a disposable Node 24.21.0 Linux container,
  local read-only clone source, locked npm 10.9.2 dependencies and test-owned
  PostgreSQL/Chromium. Logs stay in ignored `.railway/IOP-277/`.
- The first nested runner hostname was rejected by existing host restrictions;
  rerunning with the supported `database` alias retained those restrictions.
  Unit/type/build/contract layers passed; database execution passed 350/352 tests
  across 30 suites, including both originally failing suites. Two backup/restore
  tests needed the Docker executable in addition to its socket. Supply that only
  to the disposable runner, rerun those suites and execute the remaining full
  browser layer. Do not report the initial aggregate command as passing.
- All four workflow Dockerfiles built successfully and the existing synthetic
  Railway image check passed (migration, combined web/API, secure login, mandatory
  password change, non-root user). Windows context metadata access required a
  clean tracked-source archive with the maintenance fix applied; no private inputs
  entered the context. The synthetic Compose project was removed and the previous
  `iop-railway:ci` tag was restored.
- The complete indexed secret check passed for 1,780 files in the disposable clone
  after indexing both corrected files. Final project documentation is checked
  separately before committing the story.
- Linux typechecks, builds, design and contract checks passed. Unit layers passed:
  scripts 14 suites/114 tests; API 64/652; web 84/619; database configuration 1/78.
- All 32 database suites/352 tests are verified across runs: the initial supported-
  hostname run passed 30 suites/350 tests, then both Docker CLI-dependent suites
  passed after supplying that executable (2 suites/2 tests, 30.8 s). Unknown-schema
  reset refusal, exact retained snapshots, saved-search isolation and real browser
  import cases pass. No assertion was skipped or weakened for local execution.
- The complete Playwright layer is running all 202 cases with its normal single-
  worker configuration. The source fix is ready for a coherent local commit while
  the remaining browser validation finishes; final closure awaits that result.
