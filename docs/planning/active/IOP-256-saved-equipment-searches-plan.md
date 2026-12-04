# IOP-256 — Execution plan

Status: In progress; implementation/local validation complete, real PostgreSQL
validation pending remote CI. The owner approved publication to remote develop on
2026-12-04, including the offered story-first CI gate and subsequent merge/push of
both refs. Original request and instruction to continue authorize implementation.
Story branch:
`feature/IOP-256-saved-equipment-searches`, created from the inspected `develop`
at `a9d0879` (IOP-255 is present in this base).
Scope: [permanent item](../items/IOP-256-saved-equipment-searches.md).

## Changes and steps

1. Reproduce the report validator's 50-value filter limit against the existing
   100-equipment picker; allow 100 equipment values only, preserving other budgets.
2. Add OIP-owned named equipment-set use cases and a narrow persistence port.
   Reuse scoped PostgreSQL transactions, current read authorization, forced RLS
   and existing HTTP/OpenAPI composition. Bind each search to its actor and exact
   organization/site/source. Do not store report results or change source facts.
3. Add a saved-search gateway/use cases to the browser application, and bounded
   save/list/restore/remove controls in EquipmentSearch. Restore the explicit set
   into the draft; opening it retains current reporting months. Reuse shared
   controls, localization and existing continuation/new-selection transitions.
4. Update API contracts/generated types and the analysis product guide. Validate
   domain/application, concrete adapters/transport, isolation, large-set totals,
   localization/architecture/design and actual desktop/mobile rendering.
5. Record evidence, synchronize item/backlog, archive the finished plan and create
   logical local commits. Request publication separately under AGENTS.md.

Expected files: OIP report validation and saved-search domain/application/PostgreSQL
adapters; host composition/controllers/contracts; one database migration; API
tests/contracts; analysis browser gateway/application/EquipmentSearch and tests;
German localization, focused CSS if needed, product guide and story documents.
Existing ADR-0032 boundaries and transaction/RLS patterns apply. No new module,
cross-module boundary or identity architecture is planned.

## Validation and evidence

Run the full API tests after its build (sequentially), relevant PostgreSQL checks
when the local database is available, focused analysis/web tests, browser scenarios
for 53 codes and saved-search reuse/removal, web build, contract, localization and
architecture guards. Inspect desktop/mobile screenshots. Check documentation links,
IDs/statuses, diff whitespace and secret checks.

Results on 2026-12-04:

- Root cause: `reportRequest` admitted only 50 values per dimension while the
  equipment picker admitted 100. Equipment now permits 100; other dimensions
  remain at 50 and the combined budget remains 200. Regression checks cover
  50/51/53/100 admitted codes, 101 rejected codes and unchanged other budgets.
- Personal saved sets use current `analytics.read` authorization, explicit
  organization/site/source/actor predicates and forced actor/site RLS. Creation
  serializes each personal scope's 50-search capacity and case-insensitive name
  admission. Removal is a retained tombstone; runtime receives no DELETE grant.
  A search retains 2–100 distinct codes, one exact location, an 80-character name
  and a bounded request. It stores no report output or permission snapshot.
- Browser use cases/HTTP adapters are injected at host composition. Saved-search
  reads are lazy, names filter locally, and loading replaces only the dialog
  draft. Explicit Open analysis retains current months and starts a fresh set.
  Failed save/remove/load operations preserve the selection; removal asks for
  confirmation. English defaults and German localization are included.
- `npm run build --workspace @iop/api`, OpenAPI generation and browser contract
  generation/check pass. `npm test --workspace @iop/api`: 607 tests, 59 suites.
  The final report boundary assertion was checked again: 8 tests pass.
- Focused web selection/search/workspace/filter/localization/design checks:
  86 tests, 13 suites pass. Final saved-search/localization check: 8 tests pass.
  Production web build/typecheck/design pass; existing bundle-size notices remain.
- Playwright selection/continuation/filter/layout/single/family/error scenarios:
  29 pass. After final alignment refinements, all four saved-search scenarios pass
  again at 1440/1280/375/320px in English/German and light/dark appearance. Inspected
  `saved-53-sensors.png` desktop/mobile artifacts under `apps/web/test-results/`.
  Tests collect 53 sensors from five prefixes, save all codes, reopen after reload,
  preserve months, render all 53 members and remove the saved set without clearing
  the draft. No page errors, unexpected requests or horizontal overflow occurred.
  Windows did not finish web-server shutdown; only the verified task-owned API
  and preview processes were stopped after assertions. Both runners exited zero.
- Database build, migration inventory/configuration tests (79) and integration
  test syntax check pass. The reporting PostgreSQL suite cannot start:
  `Could not find a working container runtime strategy`. No database assertions
  ran. Added real integration coverage for 53/100-code full totals beyond the
  50-row evidence page, independent browser/runtime retrieval, source/user scope,
  forced-RLS user/site/organization isolation, removal grants and revoked access.
- Staged secret hygiene passes for 1,649 indexed files. Whitespace checks and four
  story links pass; item/backlog status consistently retains pending database work.

## Remaining validation and closure

Run `reporting-workspace.spec.cjs` against a fresh migrated PostgreSQL test database
in an environment with Docker (the existing CI runs `npm run test:poc`). Record
the result before completing this item/archiving this plan. Local implementation
did not change active databases or private data. Retain the story branch.

## Owner-approved publication

1. Fetch origin and verify the working tree/ref relationship. The fetched develop
   remains the story's base `a9d0879`.
2. The existing workflow runs only on develop, including its manual job guard.
   Temporarily allow manual validation on this exact story ref, then push the
   story and dispatch with `deploy: false`. This uses the existing full PostgreSQL
   platform checks without expanding other branch triggers or deployment authority.
3. Inspect/fix any in-scope regression. After successful CI, restore the workflow's
   original guard, record evidence and close/archive the plan. Validate publication
   documentation and commit the evidence on the story.
4. Fetch again; merge this story into current develop without rewriting history,
   push both approved refs to origin and verify remote SHAs and resulting CI.

The first manual CI run [47398076563](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47398076563)
passed all 607 API and 511 web tests but stopped during database reprovisioning:
the new table used table-level grants, and its columns were missing from
`infra/database/provision.ts`'s strict installed-migration privilege inventory.
Before retrying, narrow the migration to column-level grants, register only its
read/create/removal columns behind the installed-migration check, and extend
`infra/database/test/database.spec.cjs` to prove broader grants remain rejected.
This is required migration integration within the existing security pattern.

The second run [47399407764](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47399407764)
passed 30 database suites, including narrow saved-search grants/reprovisioning.
Two suites stopped in their offline demo-registration setup because
`infra/database/demo-maintenance.ts`'s explicit supported-migration list also
requires the new revision. Add that known revision, retaining exact-list drift
rejection, offline leases and existing reset behavior, then repeat CI. Inspection
of references to the prior latest migration found only this registry and the
already corrected provisioning inventory.
