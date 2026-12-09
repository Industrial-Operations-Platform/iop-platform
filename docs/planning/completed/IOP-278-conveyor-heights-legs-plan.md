# IOP-278 execution plan

Status: Completed; integrated into develop and published to origin after local validation.
Branch: `feature/IOP-278-conveyor-heights-legs` (from clean `develop`).
Scope: [permanent context](../items/IOP-278-conveyor-heights-legs.md).

## Ownership and files

- Locator API domain validates optional transport configuration; application save
  preserves omitted settings for compatible identities. Host DTO/OpenAPI and
  generated browser schema describe the boundary.
- Browser Locator domain/application owns endpoint settings and conversion rules;
  React uses existing shared fields; Three.js applies vertical inclination while
  preserving XZ and renders the exact number of vertical legs.
- Update Locator localization, API/web tests, responsive E2E evidence and planning
  index. No unrelated stories or private scene data are changed.

## Steps and validation

1. Add optional endpoint/leg profile and strict API validation/legacy preservation.
2. Add editor controls, compatible kind changes and sloped rendering.
3. Verify actual endpoint Y, unchanged XZ, exact leg count/floor contact, invalid
   input, revisions, omission, kind changes and localized controls.
4. Run API `npm test`, relevant web tests, build, contract and architecture/design
   checks; run and inspect desktop/mobile browser screenshots.
5. Record evidence, close documentation and commit this story locally. Publication
   requires owner approval per ADR-0008.

## Validation evidence (2026-12-09)

- API: `npm test --workspace @iop/api`: 64 suites, 654 tests passed, including
  strict endpoint/count admission, immutable revisions, omitted profiles and
  compatible/incompatible kind changes; existing hexagonal boundary checks passed.
- Web: `npm test --workspace @iop/web`: 85 suites, 635 tests passed. Final focused
  transport suite after additional underside/thumbnail assertions: 26 tests passed.
- Web production build and design guard passed; generated OpenAPI and browser
  contract match. Git diff whitespace check passed.
- Playwright: four tests passed (26.5s, exit 0): endpoint/leg save/reload and no-legs
  behavior plus existing dimension/movement controls, each on desktop English/light
  and 390px mobile German/dark. Inspected both 3D and editor screenshots in
  `apps/web/test-results` (ignored artifacts). The standard runner completed both
  new tests but stalled during Windows server teardown; a temporary config reused
  those test servers and completed all four tests normally. Removed that config
  and stopped the original runner afterward.
- Geometry verifies rising, falling and level surfaces across every transport kind,
  unchanged XZ, yaw, exact 1/2/5/64 legs, floor/actual-underside contact and overview
  thumbnails. Existing unconfigured templates retain legacy behavior.

No architectural change, migration, translation-only story edit or private scene
mutation was needed. No publication or deployment was requested.

Checked 289 local links in changed documentation; IDs and mirrored statuses match.
Implementation review confirms inward dependencies and reusable UI controls; the
Three.js adapter alone owns rendering/raycasting. Heights apply along local X,
including curved templates; this does not infer separately surveyed path heights.

The owner-requested [full local follow-up](IOP-278-local-validation-plan.md)
adds missing persistence/invalid-draft coverage and corrects metric boundary
rounding. See [approved publication](IOP-278-publication-plan.md) for final closure.
