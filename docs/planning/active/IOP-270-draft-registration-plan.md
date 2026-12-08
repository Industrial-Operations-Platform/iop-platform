# IOP-270 — Save pending equipment links with the scene

Status: In progress; implementation published through develop, PostgreSQL validation pending.
Owner-authorized correction on 2026-12-08, continuing
`fix/IOP-270-linked-component-names` after local commit `ece58b6`.
The owner subsequently authorized develop/origin publication on 2026-12-08.
[Scope](../items/IOP-270-linked-component-names.md).

## Changes and steps

1. Reproduce immediate Assets saves and refresh draft loss. Keep reported-source
   confirmation in the Locator draft with stable temporary identities and request keys.
   Filter pending codes across components, reject occupied choices and reuse existing
   unplaced registry identities instead of treating registration as placement.
2. Extend Locator save with optional pending registrations. Locator owns the request
   port; Assets owns registration/source aliases. Compose existing Assets use cases
   on the same scoped PostgreSQL transaction, reusing Accepted ADR-0032/0037 and
   ADR-0027's coordinated transaction pattern. Acquire the Assets lease after the
   Locator lease; no Assets path takes Locator in the reverse order. Roll back all
   registry, aliases, scene, placement and Audit writes on conflict/failure.
3. Keep draft/retry keys on save failure. Disable the in-app refresh while dirty
   and add the standard browser unload protection for unsaved edits. Update dialog
   text, English/German resources, API contracts and operator guidance.
4. Add regression coverage through application, HTTP/adapter and real-browser
   journeys. Verify initial name copying, later renames, no pre-save writes, successful
   atomic save, failures/retries and multiple new components.

Expected files: Locator API application/domain/PostgreSQL adapter, Assets-owned
registration helper and shared-transaction adapter entry point, host composition/
contracts, generated OpenAPI/browser schema; web Locator application/picker/workspace,
host wiring, localization, relevant tests and operator docs. No database migration,
private scene repair, new architecture or adjacent-story closure. Read dependencies
IOP-263/268/269/270 are English; no translation edits are needed.

Implementation refinement: Assets prepares its existing save request through a
read-only browser use case. Locator carries that opaque owner-owned request beside
the component ID; the API composition invokes Assets.save on the existing scene
transaction. Assets retains full validation and expected-revision checks. Reuse
the current registry record without an update when its prepared content is unchanged.
Standalone and coordinated Assets stores share the same authorization/owner-lease
entry point so the new composition does not duplicate business access rules.
Install the acknowledged canonical scene snapshot before follow-up reads, so a
failed detail refresh cannot leave committed temporary links staged for another save.

## Validation and evidence — 2026-12-08

- API `npm.cmd test --workspace @iop/api`: 63 suites / 644 tests passed, including
  pending-registration resolution, malformed targets, canonical duplicate rejection,
  sanitized HTTP asset conflicts, shared-transaction authorization and boundaries.
  The final run also passed after unifying the standalone/coordinated Assets entry.
- Web `npm.cmd test --workspace @iop/web`: 82 suites / 597 tests passed. Final
  focused Locator/picker/localization checks passed 49 tests, including the additional
  acknowledged-save/failed-detail-read regression. Assets preparation tests passed
  without calling its save gateway and retained existing names and aliases.
- Root build and typecheck passed for API/web/database, including four design
  guards. Browser contract matches the API artifact. Only LocatorSaveDto and the
  new LocatorRegistrationDto changed semantically; HTTP paths are unchanged.
  Existing bundle-size and dependency advisories remain.
- Six existing browser variants passed on the final build at 1440px English/light
  and 390px German/dark: registered choices, source aliases, deferred confirmation,
  save failure/retry, later rename and reload. Two added variants passed after
  correcting their template-family and native-option test selectors. They add two
  new components, exclude draft-only duplicate codes, discard without writes, release
  those codes, then position an existing unplaced identity without re-registration.
  Assertions verify zero standalone Assets saves and no registry mutation before
  scene save. Existing journeys check no unexpected requests/page errors/overflow.
- Inspected desktop/light and narrow German/dark confirmation and pending-link
  screenshots. Text wraps and controls stay bounded. Ignored evidence is under
  `apps/web/test-results/IOP-270-draft/` and `IOP-270-draft-new/`; runner configuration
  is `apps/web/tmp/IOP-270-draft-playwright.config.ts`.
- PostgreSQL suite attempted with built API/database modules: all 13 cases stopped
  in setup because Testcontainers could not find a working container runtime. No
  database assertion ran. The added regression snapshots Assets records/aliases/
  revisions, Locator scenes/revisions/placements and Audit before a failed combined
  save, checks full rollback, retries successfully and renames the saved identity.
  Test-file syntax passed. Run this suite with disposable PostgreSQL before closure.
- All 284 relative Markdown links in changed documentation resolve, IDs/statuses
  agree and whitespace is clean. Bounded secret hygiene passes all 30 changed/new
  files. No private/hosted data, migrations or deployment changes were made.

## Closure

Implementation/documentation increment `0a7c6d6` is committed and published under
the owner's explicit approval. Keep this plan active and the item In progress until
the PostgreSQL regression passes, then record evidence and archive it. IOP-268's
separate validation remains open. The owner instructed the agent not to wait for
GitHub Actions; no remote result is inferred. See the
[verified publication](../completed/IOP-270-publication-plan.md).
