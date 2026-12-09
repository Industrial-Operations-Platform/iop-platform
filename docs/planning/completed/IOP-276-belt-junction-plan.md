# IOP-276 — Belt junction execution

Status: Completed; integrated into develop and published to origin. Authorized by the owner's component request on 2026-12-09.
Branch: `feature/IOP-276-belt-junction`, created from clean `develop`.
[Scope and acceptance](../items/IOP-276-belt-junction.md).

## Changes and steps

1. Extend existing Locator domain/API contracts with `belt-junction` and optional
   `junctionLayout` (count, angle, side). API owns strict admission and revision
   preservation. No persistence migration; use existing scene snapshots.
2. Add pure web layout/editing rules, catalog/default/conversion integration,
   shared React controls and localized English/German labels. Three.js owns the
   contiguous tapered belt surfaces and frame within the configured footprint.
   Use a compact .12 × .12 schematic default so the tip is visible; configured
   metric transport defaults still apply. Angles are measured between belt travel and the joining main line. Physical
   aspect ratio determines the oblique run; schematic drafts remain bounded.
3. Verify admission, revision omission, conversion, geometry bounds/picking and
   invalid controls. Build/regenerate contracts; inspect desktop/mobile rendering.
4. Synchronize operator/model docs, item/backlog and evidence; commit locally and
   request publication approval naming story/develop and origin.

Expected files: Locator API domain/application/DTO, generated OpenAPI/web schema;
web Locator domain/application/catalog/React/Three and localization; focused API,
web/browser tests; operator/data-model docs and planning records.
Reuse Accepted ADR-0032/0037 within the existing Asset Locator boundaries. Read
IOP-251/274 contexts are English; no translation-only changes are required.

## Validation and evidence

- API `npm.cmd test --workspace @iop/api`: 64 suites / 652 tests passed, including
  strict junction admission, immutable revisions, old-client omission and conversion.
  After adjusting schematic defaults, the Locator rerun passed 7 suites / 84 tests.
- Web Locator/localization/design run covered 21 suites / 209 tests. The initial
  run exposed two missing German direction resources; these were added and the
  affected localization/junction reruns passed (2 suites / 10 tests). Geometry
  tests cover 1/8/32 belts, exact adjacency, both angles/sides, bounds and picking.
- API build/OpenAPI generation, browser contract generation/check and production
  web build passed. Web build includes TypeScript and 4 design-boundary guards.
  Existing Vite bundle-size and Three.js CommonJS test advisories remain.
- Playwright passed 2 journeys (9.0 s): English/light 1440×1000 and German/dark
  390×844. Verified template creation, invalid-count save blocking, 12 belts,
  60°/right, save/reload and no horizontal overflow. Inspected isolated top-view
  geometry and responsive/editor captures under ignored `.railway/IOP-276/`.
  Tests use synthetic HTTP fixtures and the real built UI/WebGL renderer, with
  an ignored preview-only configuration on port 4276. Temporary server cleaned up.
- Clean-code review: domain owns layout/defaults, application owns editing and
  kind transitions, React owns input drafts, Three.js owns meshes. API owns strict
  admission/revision preservation. Boundaries, permissions and asset links retain
  existing semantics; no new architectural pattern, table or migration.
- Geometry is provisional: short footprints bound the oblique run at 90% of length.
  Adequate dimensions are required for the exact requested angle, documented in
  the operator guide. No live catalog, installation or placed equipment changed.
- Documentation check resolved 323 links across five changed documents; IDs and
  completion statuses agree. Staged whitespace checks passed and the repository's
  secret rules found zero findings in the 25 staged story files.

## Closure

Implementation committed as `648bcc7`. Owner subsequently approved merging the
story into develop and pushing both refs to origin on 2026-12-09. Direct remote-head
checks confirm publication; see the [publication record](IOP-276-publication-plan.md).
No CI or deployment outcome is asserted.
