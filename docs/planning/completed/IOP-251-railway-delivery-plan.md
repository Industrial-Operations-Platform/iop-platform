# IOP-251 — Railway delivery and MB activation

Completed on 2026-12-06. The owner reports that MB is missing from the hosted component list
after the approved story/develop publication, and requests the working Railway
result. This continues the authorized delivery and necessary corrective
publication under [ADR-0008](../../architecture/adr/ADR-0008-story-branches.md).
[Permanent scope](../items/IOP-251-locator-component-categories.md).
Branch: `fix/IOP-251-railway-delivery`, from develop `7a74c07`, in an isolated
ignored worktree. Preserve the unrelated uncommitted IOP-259 work in the main tree.

## Diagnosis and scope

The runtime merge's GitHub validation failed during PostgreSQL provisioning with
"Existing runtime privileges are incompatible". The new component-type migration
was omitted from the existing provisioning privilege allowlist. Railway deployment
was skipped, and HTTPS still serves revision `fa9a0e6`, predating MB. The later
documentation-only green check did not validate or deploy the runtime increment.

1. Add only the installed component-type migration's existing column privileges
   to `infra/database/provision.ts`, with a regression proving legitimate narrow
   grants work and unrelated privileges still fail. Reuse existing patterns;
   do not broaden role authority or change the migration.
2. Validate locally where available, publish the correction through develop and
   complete the full Linux/container CI and configured Railway delivery. Resolve
   any further delivery regression within this same task; do not bypass checks.
3. Before deployment, create and inspect a private backup retained in the existing
   Railway database volume; no operational rows are copied to the local machine.
   Compare safe row-count/month metadata before and after; never restore/reset.
4. Verify the exact served revision, authentication and MB geometry in hosted
   assets. Import the prepared 124 scoped definitions through the Locator
   application with current management authorization, retaining existing records
   and rejecting conflicts. Verify MB is selectable and its belt controls appear
   in the actual hosted browser, without saving a plant-scene draft.

The native browser-control surface timed out without returning an application
snapshot; authenticated hosted UI inspection is unavailable in this session.
Use the exact HTTPS revision/assets, the deployed application's authorized fresh
picker context and the existing synthetic browser journeys to verify delivery.
Record that limitation explicitly; do not claim an observed hosted UI interaction
or modify a real scene to manufacture visual evidence.

Expected edits: provisioning and relevant database regression, this plan and
IOP-251 item/backlog/parent evidence. Operational scripts, backup and catalog data
remain private/ignored. No new architectural pattern or ADR is required. All
referenced story prose is already English.

The first corrected CI run passed provisioning and exposed two further original
increment regressions: the explicit demo-maintenance migration list lacks the new
catalog migration, and initial import output is not sorted like a subsequent
PostgreSQL read. Extend the planned files to `infra/database/demo-maintenance.ts`,
the Locator import use case and its idempotent-order regression. Keep unknown
migration rejection and reset scope guards intact; do not invoke demo reset on
Railway. Return the same deterministic exact-code order before and after import.

The next full CI run passes all database/API/web checks but exposes three existing
responsive browser failures that still prevent delivery. Correct only the tested
alignments: keep Workforce refresh/assign together when the date toolbar wraps,
align the numeric filter label/input/hint rows when labels wrap, and fit the shell
identity and action buttons on one row at 320px. Extend the files to the Workforce
workspace/CSS, shared ValueFilter/components CSS and Analysis workspace CSS.
Retain the existing browser assertions; run all scenarios in these three browser
specifications locally before repeating full CI. Preserve the separate IOP-259
spatial layout edits in the main worktree.
The now-reachable 320px account-menu check also exposes its anchored panel extending
past the left edge with a vertical scrollbar. Reuse the existing viewport-clamped
Popover placement in `host/AccountControl.tsx`; keep focus/Escape behavior and
validate the rest of the shell test rather than weakening viewport containment.

## Validation and closure

Run database build/configuration tests and API tests for changed integration; use
full develop CI for the real PostgreSQL/container/browser suite because Docker is
unavailable locally. Check source diffs, document links, whitespace and secrets.
Record CI/deployment/backup/import/browser evidence, synchronize statuses and
commit logical increments. Preserve unrelated work and review branches; no
stage/master promotion, history rewrite, database reset or broad re-import.

## Current evidence

- [Failed runtime validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47678017318)
  passed API/web tests but rejected migrated runtime privileges. The subsequent
  documentation-only run skipped application validation and deployment.
- The correction registers precisely the migration's SELECT/INSERT columns and
  UPDATE of revision/code/snapshot. The regression checks valid provisioning and
  rejects scope rewrites, identity updates and table deletion grants.
- Local database build and all 78 configuration tests pass. The isolated API
  build and 62 suites / 631 tests pass. Full PostgreSQL/container validation will
  run on develop CI; local Docker remains unavailable.
- A 36,350,897-byte custom PostgreSQL backup is retained only in the existing
  remote database volume with private permissions. Archive listing and every
  imported month (May-December 2026) are verified; all 64 existing table counts
  and month metadata matched before/after creation. No operational rows were
  downloaded and no restore was performed. Private evidence remains ignored.
- [First correction validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47683488549)
  passed 317 PostgreSQL tests, including the corrected privilege checks, and
  isolated the migration-list/import-order issues above. Their bounded correction
  passes the database build, all 78 configuration tests and all 632 API tests,
  including the new non-empty catalog ordering regression. Unknown-migration and
  offline reset safety checks remain unchanged.
- [Second correction validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47685806495)
  passed all 632 API, 534 web, 78 configuration and 348 PostgreSQL tests. Three
  responsive UI assertions blocked browser completion and Railway delivery.
  Their bounded corrections pass all 14 scenarios across the three affected
  browser specifications, including 320px header/account/search containment and
  keyboard navigation. Screenshots of the numeric filters, Workforce toolbar and
  shell were inspected. The web build/design guard and all 534 web unit tests pass;
  existing assertions remain unchanged. Final full CI evidence follows below.
- Responsive correction `8553b15` is published on the fix branch and merged as
  develop `3c3a374`, retaining the concurrently published IOP-259 changes. Both
  remote refs and clean worktrees are verified. Full runtime
  [delivery validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47688581910)
  passes 632 API, 540 web, 78 database configuration, 348 real PostgreSQL and 184
  browser tests, plus 114 secret-check tests. All four container builds and the
  synthetic Railway image exercise pass, including migrations, secure login,
  required password changes and non-root runtime. The Railway deployment job also
  succeeds for that exact revision.

## Installed outcome

- HTTPS serves exact runtime revision `3c3a37453375576818ee2e076a39caffa54767be`.
  The deployed assets include the component catalog, belt count/individual width
  controls and parallel-belt renderer. Anonymous catalog/business access remains
  denied. This is runtime delivery evidence, rather than a documentation-only CI
  success. The full workflow linked above is green, including Railway publication.
- The installed migration adds the catalog table. Through the deployed Locator
  use case, existing management authorization admits the 123 source definitions
  plus the owner-supplied MB entry. A refreshed real picker context contains all
  124 types; MB and MB BJ use `multi-belt`. Repeating the same import retains the
  same IDs/count and creates no additional audit events.
- All 64 pre-existing table counts match the baseline except the expected single
  migration-history row and 124 catalog audit events. The new table contains 124
  rows; every imported month remains unchanged. Scene snapshot hashes are equal
  before/after activation. No operational reset, restore or scene save occurred.
- Authenticated hosted browser interaction could not be inspected because the
  native control surface timed out. Live revision/assets and the deployed
  authorized picker context are verified separately from the 184 passing
  synthetic browser journeys and inspected local screenshots. No claim of a
  hosted visual interaction is made. Private backup/import evidence stays ignored.
- Item/backlog and parent plan are complete. Finished plans move to `completed/`;
  incoming links are synchronized. The separate IOP-259 work and all review
  branches are preserved. No stage/master promotion or history rewrite occurred.
