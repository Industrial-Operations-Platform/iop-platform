# IOP-251 — Persistent component type catalog

Completed implementation/preparation slice. Owner request dated 2026-12-06 authorizes a stored, extensible table
of equipment abbreviations/types used when adding Locator components.
[Permanent context](../items/IOP-251-locator-component-categories.md).
Branch: `feature/IOP-251-component-type-catalog`, from clean develop `f853df5`.

## Changes and steps

1. Extend the existing IOP-251 scope with this explicit catalog-management request.
   Reuse Accepted ADR-0032/0037 and current Locator ownership, authorization,
   pinned transactions, forced RLS and revision handling; no new boundary pattern.
2. Add a site-scoped `asset_locator.component_types` table, domain validation and
   application ports/use cases for bounded list/create/update/import operations.
   Keep vendor abbreviations and names as scoped imported data outside generic code.
3. Expose reviewed HTTP contracts and generated bindings. Add an Administrator
   catalog table/form and a searchable type selector in Locator Add tools. Retain
   selected type identity in scene revisions, with compatible legacy saves.
   Reuse existing geometry templates; unsupported shapes use a generic equipment
   block explicitly described as schematic. Preserve canonical asset links.
4. Extract all mark-code rows from the owner's Abkürzungen 1.0 PDF to an ignored
   private import file, retaining English/German names and source/page provenance.
   Import through the authorized use case when a local runtime is available;
   otherwise retain the ready import and document activation requirements.

Expected files: Locator domain/application/PostgreSQL/host adapters, migration,
web Locator domain/application/HTTP/React and localization, focused API/web/database
tests, development/data-model docs, this plan, the parent active plan, item and backlog. No Spanish story
prose has been encountered; no translation-only changes are currently required.

## Validation and evidence

- API `npm.cmd test --workspace @iop/api`: 62 suites / 628 tests passed, including
  architecture boundaries and 13 new type/HTTP tests. The additional scoped-adapter
  regression passed with all 14 Locator access tests after that full run.
- Web Locator/localization/design suite: 15 suites / 150 tests passed. Production
  build, root typecheck and generated contract check passed. Existing Vite chunk
  advisory remains. No customer vocabulary is embedded in the generic bundle.
- Two Playwright journeys passed at English/light 1440x1000 and German/dark 390x844:
  import distinct-case codes, create/edit, immediate selection, Add, save, browser
  reload and retained identity. Reviewed actual captures in ignored test-results.
  The table scrolls horizontally within its own bounded mobile viewport.
- Standard Playwright npm child-server shutdown hangs under this Windows sandbox.
  Used ignored `tmp/locator-playwright.config.cjs` with the same API/config, built
  preview and fixtures, and closed only this run's temporary server PIDs. Two tests
  and the command completed successfully. No shared test configuration changed.
- PostgreSQL container suite was attempted and cannot initialize: "Could not find
  a working container runtime strategy". Added its persistent catalog/security
  regressions for execution when Docker is available; do not claim that suite passed.
- Independent temporary PostgreSQL/WASM verification applied the actual migration,
  imported all 123 private definitions through the compiled use case, repeated the
  import idempotently, and verified exact-case rows, foreign/missing scope reads,
  rejected cross-scope writes, denied runtime DELETE and enabled/forced RLS. This
  complements, and does not replace, the blocked full container stack validation.
- PDF.js extracted all 20 source pages, with 123 mark-code rows on pages 3-17.
  Inspected rendered source pages 3, 6, 7, 13 and 17, including page-spanning DV-ARP,
  case-sensitive sTF/STF and the final X-ray row. Source spelling/trademarks remain
  data; layout hyphens/line breaks are reflowed. Private import and hash/count
  evidence are in ignored `.local-platform/locator-component-catalog/`.
- Clean-code review: Locator owns types through pure validation/use cases and a
  narrow transaction port. Current profile/grants and the existing management lock
  protect writes; PostgreSQL predicates/RLS retain site scope. Safe Audit contains
  identities/revisions only. Existing canonical links, snapshots and geometry stay
  independent. No new module boundary or architectural pattern is introduced.
- Documentation check: 311 relative links across six changed documents resolve;
  item/backlog/parent plan consistently retain In progress for installed activation.
  Staged whitespace check passed. Repository secret rules passed for all 1,686
  indexed files using batched Git blob reads; private source/import files are ignored.

## Closure

Item/backlog and parent active plan retain In progress for publication, full container
validation, installed migration and actual source import. The 123 definitions are
ready in the private JSON; no installed platform dataset has changed. Move this
finished implementation slice to completed/ and commit it locally. Request approval
to merge the named story into develop and push both to origin. No deployment is
authorized by this request.
