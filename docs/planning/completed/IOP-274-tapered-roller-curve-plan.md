# IOP-274 — Belt-driven tapered roller curve

Status: Completed; integrated into develop and published to origin.
Branch: `feature/IOP-274-tapered-roller-curve`, from clean `develop`.
Scope: [context](../items/IOP-274-tapered-roller-curve.md).

## Steps and ownership

1. Inspect the private drawing and existing templates.
2. Extend API Locator domain validation, catalog, revision compatibility and host
   contract with a generic tapered-roller-curve kind and optional bounded count.
3. Extend web Locator domain/application count rules, React editor and separate
   Three.js 45-degree tapered-roller/belt renderer, with shared controls/tokens.
4. Verify count limits, conversion, API revision round trips, geometry, localized
   editing, desktop/mobile rendering, architecture/design and generated contracts.
5. Close item/backlog and archive this plan with evidence; commit locally.

Files: API asset-locator domain/application and host DTO/OpenAPI; web asset-locator
domain/application/React/Three, localization and generated contract; relevant tests
and this story's planning files. Preserve existing templates and private scenes.
No source drawing or private installation data enters Git. Read IOP-250/252 stories
are English; no translation-only edits are needed. No new architectural pattern.

Validation: API `npm test`, relevant web tests, web build/design and architecture
guards, contract check and actual desktop/mobile preview inspection. The owner
approved publication on 2026-12-08; see the [publication record](IOP-274-publication-plan.md).

## Results and evidence

- Added `tapered-roller-curve` to the generic catalog/contract with an optional
  integer `rollerCount` (1–256; default 16). Existing revisions retain omitted
  counts on same-kind legacy edits. Kind changes remove incompatible metadata.
- The separate renderer uses radial conical rollers, curved rails, an underside
  belt carrying/return run and end drums. Footprints remain centered and bounded.
  Body dimensions, elevation and rotation remain editable. Geometry is schematic;
  no radius or manufacturer-variant dimensions are asserted as surveyed data.
- The supplied one-page drawing was rendered and visually inspected. Historical
  LRC terminology remains source context rather than generic core labels. The
  original drawing and screenshots stay in ignored `.railway/IOP-274/`.
- API `npm.cmd test --workspace @iop/api`: 64 suites, 649 tests passed, including
  hexagonal boundaries and tapered-curve revision/admission cases.
- Web Locator validation: 17 suites/138 tests passed in the Locator run, followed
  by a successful geometry rerun (57 tests) after correcting the new test's
  expectation to account for the fixture's 90-degree rotation. All 195 relevant
  tests pass across those runs, including English/German invalid-draft editing.
- `npm.cmd run build --workspace @iop/web` passed, including 4 design-boundary
  tests and TypeScript. Existing bundle-size advisory remains.
- API build/OpenAPI generation, web contract generation and `contract:check`
  passed. Both workspace typechecks passed.
- Playwright `locator-resources --grep 'Tapered roller curve count'`: 2 passed
  (1440×1000 English/light and 390×844 German/dark). Verified 23 rollers, invalid
  count save blocking, save/reload and no horizontal page overflow. Inspected
  responsive/model/editor screenshots. Used an ignored preview-only config on
  port 4274 because the normal API test port was already occupied; fixture HTTP
  routes are synthetic, while the built UI and WebGL renderer are real.
- `git diff --check` and planning link/status checks passed. No private scenes,
  running installation or live component catalog was changed; activation follows
  authorized publication of the new build.
