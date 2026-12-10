# IOP-279 — Curve spacing and junction angle execution

Status: Completed; integrated into develop and published to origin.
Branch: `feature/IOP-279-curve-spacing-junction-angle`, created from clean `develop`.
[Scope](../items/IOP-279-curve-spacing-junction-angle.md).

## Steps and files

1. Inspect existing roller paths, groups and metric conversion. Owner confirmed
   that count edits grow/shrink the curve while keeping the center pitch; spacing
   edits fit a whole count within the current footprint. Scale width/depth uniformly
   for count edits, preserving angle/proportions and explicit roller dimensions.
   Guard count edits against normalized scene dimension limits. Use existing
   group snapshots to store the resulting whole roller count; derive spacing
   from the curve centerline rather than introducing redundant persisted fields.
   Spacing/count edits initialize missing per-roller dimensions so schematic
   footprint stretching cannot distort metric spacing. Preserve surviving motor
   assignments, trim trailing groups or expand groups within existing limits.
2. Extend junction numeric validation in API domain/DTO, web domain/editor and
   generated OpenAPI/browser schema. Preserve legacy angle values and omission.
3. Implement confirmed roller spacing use case in framework-free Locator
   domain/application code and shared React metric controls; integrate Three.js
   geometry without placing business rules in React or rendering adapters.
4. Update focused API/web tests, localization and canonical operator/model docs.
   Run API tests, relevant Locator tests, architecture/design guards, contracts and
   builds; inspect desktop/mobile rendering. Record evidence and commit locally.

Expected files: Locator API domain/DTO/contracts; web Locator models,
application/React/Three adapters, localization and tests; operator/model docs and
planning records. No new architectural pattern or storage migration is planned.
Read dependency stories IOP-274/276 are English; no translations required.

## Validation and evidence (2026-12-10)

- API full suite: 64 suites / 654 tests passed after OpenAPI regeneration.
  A subsequent Locator rerun passed 38 tests, including the added grown-curve
  dimension/group round trip and immutable-history assertion. Junction tests admit
  inclusive 20/70 and fractional angles and reject non-finite/out-of-range values.
- Web Locator/localization/design run: 22 suites passed; the new geometry test
  initially compared rotated world coordinates against local coordinates. Corrected
  that assertion; focused curve/group/category/junction rerun passed 4 suites /
  32 tests. Shared path sampling agrees with Three.js, metric roller stations have
  no schematic stretch, count growth preserves pitch, and bounds/motor retention
  and invalid drafts are covered.
  Final curve/junction/localization rerun after accented-text corrections passed
  3 suites / 20 tests.
- Production API and web builds, TypeScript, 4 shared design guards and browser
  contract generation/check passed. API full run includes hexagonal guards.
  Existing Vite bundle-size and Three.js CommonJS advisories remain.
- Playwright: 4 journeys passed (24.6s), English/light 1440px desktop and German/dark
  390px mobile. Verified count growth, spacing-driven count reduction, unchanged
  pitch, invalid save blocking, 52.5-degree junction save/reload and no horizontal
  overflow. Inspected curve and junction responsive/geometry captures under ignored
  `.railway/IOP-279/browser-results/`. Tests use synthetic HTTP fixtures and the
  real production UI/WebGL renderer; no private scene was changed.
- Initial mobile test failed on a test selector's damaged accented character;
  corrected that and new localization text. Standard Windows Playwright server
  teardown stalled; the successful run used an ignored fixture-only configuration
  and a standalone preview on port 4279. Test-only processes were cleaned up.
- Review: Locator domain owns path/count defaults, application owns count/spacing
  transitions, React owns drafts and shared controls, and Three.js owns meshes.
  Existing groups/dimensions persist the results without a schema migration or
  architectural change. No unrelated work or translation-only story edit.
- Documentation check resolved 327 local links across the five changed documents;
  item/backlog completion states agree. Staged whitespace checks passed. Secret
  rules found no findings in all 1,791 indexed files and in the 23 staged files.

Spacing fits the nearest whole count and reports the resulting actual pitch.
Count growth scales the footprint uniformly, preserving bend proportions and roller
dimensions. Existing BJ schematic short-footprint clipping is unchanged; exact
physical tip angles require adequate length/depth as documented in the operator
guide. Geometry remains provisional, without surveyed installation claims.

Validated implementation: `61567cd`. The owner approved integration and publication
on 2026-12-10; see the [publication record](IOP-279-publication-plan.md).
