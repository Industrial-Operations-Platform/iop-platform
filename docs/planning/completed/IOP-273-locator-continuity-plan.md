# IOP-273 execution plan

Status: Completed implementation and installed-data slice.
Branch: `fix/IOP-273-locator-continuity`, from clean `develop`.

## Scope and ownership

Implement the [requested acceptance](../items/IOP-273-locator-continuity.md).
Locator owns camera/editor session state and selected component classification;
Assets owns registered type revisions. Host composition connects narrow ports on
the existing pinned transaction. Customer code interpretation stays in source
adapters/private scoped catalog data. No new architectural pattern is required.

## Files and steps

1. Inspect host navigation, Locator camera/layout, scoped catalog and Assets writes.
2. Update `apps/web/src/host/WorkspaceApp.tsx` and Locator React/CSS adapters to
   preserve a session workspace and center shared controls.
3. Add an Assets-owned classification operation and Locator write port, composed
   in `apps/api/src/host/locator-composition.ts`; preserve aliases/history/status
   and atomicity. Add supported source-code classification using scoped catalog
   source definitions, with explicit Locator corrections taking precedence.
4. Prepare missing manual definitions in ignored private catalog storage and
   complete the owner-requested installed registry using existing authorized
   Assets/catalog operations. Read-only Railway inventory found 2,631 missing
   exact codes and 5,642 untyped records. Freeze a private manifest, preserve
   existing classifications/aliases/scenes/facts, create unverified identities
   only and fill supported blank types. Use current revision checks and verify
   the resulting scoped inventory. Update the development guide.
5. Add meaningful API and browser regressions; run API `npm test`, web tests,
   build/design/architecture guards and desktop/mobile rendered checks.
6. Record evidence, synchronize item/backlog, close the plan when complete and
   create logical local commits. Ask before publishing the story and develop.

## Validation

Exercise section return without reload/reset, camera/selection/filter/draft
retention, explicit navigation, profile isolation, linked type correction,
unchanged aliases/verification and failed-save rollback. Inspect responsive
camera-control positioning and document any unavailable real PostgreSQL evidence.

All dependency stories read are already English; no translation-only edits.

## Outcomes and evidence — 2026-12-08

- Host retains a workspace keyed by user, site/source context and effective profile.
  Leaving a section suspends its 3D renderers; returning preserves the scene,
  camera, selection, filters, disclosures and draft without context/detail reloads.
  Shared camera controls center each wrapped row in viewer and analytical scenes.
- Locator calls an Assets-owned classification port on the existing scoped pinned
  transaction. Explicit type/link corrections replace classification; unchanged
  geometry preserves existing explicit types. Assets retains aliases, lifecycle,
  verification and immutable revisions. Type admission/editor bounds now retain
  complete 160-character catalog names without truncation.
- SIT inference stays in an explicitly bound host integration adapter. The manual
  was extracted and page 7 rendered/visually checked using the existing local
  PDF.js/canvas runtime (Python/Poppler are unavailable). Source:
  `07232-01-TD_Layout-DE-01.pdf`, SHA-256
  `a5bb16b44742a3e57cd8eacedc8135cedb8d6659e1a9d0e438fcfe5985276c36`.
- Existing authorized Railway application operations imported 31 definitions,
  filled 4,881 supported blank types and registered 2,631 missing exact codes.
  Final server-side verification: 8,297 assets, 155 types, zero missing reported
  codes, 948 unclassified records, all new identities unverified, existing metadata
  and explicit types preserved. Every completed write batch verified unchanged
  scene fingerprints and analytical counts/sums within the server. A timed-out
  larger batch was reconciled through idempotent smaller batches without duplicate
  registrations. Source manifests and batch evidence remain ignored under
  `.railway/IOP-273/` and `.local-platform/locator-component-catalog/`.
- Automatic review rejected exporting private scenes/analytical totals locally.
  That export was not performed; preservation checks instead stayed inside the
  server and returned booleans. No publication or deployment was performed.
- API `npm.cmd test --workspace @iop/api`: 64 suites / 648 tests pass, including
  hexagonal boundaries, source parsing, correction precedence, identity/history
  preservation, stale-save rejection and full catalog-name admission.
- Web suite: 82 suites / 601 tests pass. Subsequent Asset form bound verification:
  23 tests pass. Workspace typechecks and web build/design guard pass.
- Four Chromium regressions pass: English desktop and German dark mobile hover,
  centered wrapping controls, Locator → Analysis → Locator with unsaved filtered
  selection and no scene reload. Camera suspend/restore unit regression passes.
  Screenshots were visually inspected. Alternate private ports avoided the owner's
  existing preview; private Playwright configuration/evidence stays outside Git.
- The disposable PostgreSQL suite was attempted and could not initialize:
  `Could not find a working container runtime strategy`. The new transaction/type
  regression is retained for CI; no pass is claimed. Parent remains open under the
  [validation record](IOP-273-postgresql-validation-plan.md). This local limitation
  was subsequently resolved by the successful GitHub PostgreSQL suite recorded there.

Review: no new framework/storage dependency enters application/domain code, source
vocabulary stays in adapters/private data, and no scene coordinates, source facts,
existing identity evidence or unrelated work were rewritten. Documentation links,
IDs/status consistency and whitespace are checked before the local commit.
Final checks: 290 documentation links resolve; staged whitespace is clean; the
repository secret rules pass for all 1,758 indexed files using batched Git blob
reads. The normal scanner also passes its initial 1,752-file index snapshot.
