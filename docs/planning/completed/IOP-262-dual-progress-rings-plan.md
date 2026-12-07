# IOP-262 — Dual progress-ring execution

Status: Completed on 2026-12-07; story and develop published to origin.
Owner authorization: 2026-12-07.
Branch: `feature/IOP-262-dual-progress-rings`, from clean develop `b3d2bce`.
[Item](../items/IOP-262-dual-progress-rings.md).

## Changes and steps

1. Replace extruded crown geometry with flat annular tracks and angular progress
   in the existing Three.js metric adapter. Keep separate measure colors/radii,
   depth-tested markers without transparent depth writes and exact component IDs.
   Component selection must not recolor progress or empty tracks.
2. Use linear value/maximum angular progress (0–100%) for each independent measure.
   Remove the obsolete nominal-height function/test and positive-minimum projection;
   preserve complete selected-set aggregation and all zero/missing semantics.
3. Update the analytical legend, English/German text and current design/operator
   documentation. Keep camera, source-code hover, chart synchronization and fallback.
4. Verify scale/geometry/application tests, full web tests/build and desktop/mobile
   browser journeys including clustered sensors and context loss. Inspect actual
   screenshots, record evidence, archive this plan and commit locally.

Expected files: Locator `adapters/three/equipment-metrics.ts`, renderer wiring,
`application/equipment-heat.ts`, React analytical scene; related web tests and
`e2e/analysis-spatial.spec.ts`; localization; design/operator docs and IOP-262 planning.
The owning application/adapters remain unchanged; no new architectural pattern.
Read dependency stories are English; no translation edits are needed.

## Validation

Cover per-measure maxima, zero/equal/extreme values, exact angular fractions,
clamping/non-finite inputs, open centers and zero volume, picking and independent
selection color. Run full web tests, production build/typecheck/design guards and
relevant analysis/Locator browser scenarios. Inspect normal/clustered light/dark
desktop/mobile screenshots and retain the mobile fallback regression. Check docs
links/statuses, whitespace and changed-file secret hygiene. Publication needs owner
approval; no remote CI/delivery claim is made from local validation alone.

## Verified evidence

- `npm.cmd test --workspace @iop/web`: 79 suites / 556 tests passed. Coverage
  includes proportional angular progress, per-measure maxima across scenes,
  equal/single/extreme values, invalid inputs, zero/missing distinctions, hollow
  flat geometry, ring picking and metric colors independent of component selection.
- `npm.cmd run build --workspace @iop/web`: passed, including TypeScript and all
  four design guards. The existing bundle-size advisory remains.
- Playwright `analysis-spatial.spec.ts locator-resources.spec.ts` against the
  production preview: all 47 scenarios passed. The isolated ignored config is
  `apps/web/tmp/IOP-262-playwright.config.ts`. Checks include normal/clustered
  sensors, exact tooltip values, chart/model selection, the data-only action
  dialog, metric/period/view changes, desktop/mobile Locator and context recovery.
  The analytical journeys made no model writes and reported no page errors.
- Normal/clustered desktop English/light and mobile German/dark WebGL captures in
  ignored `apps/web/test-results/IOP-262/` were visually inspected. Both rings are
  flat, with neutral tracks and separate frequency/time colors; gold selection
  remains distinct. No detached bars or metric crowns remain.
- Documentation validation: all 292 relative links resolve; item/backlog/plan
  status is synchronized, whitespace is clean and changed-file secret checks
  have no findings. Rendering remains within the existing adapters; no API,
  schema, identity or installed-data changes.

## Closure

All acceptance criteria are complete locally in commit `f436ce3`. This plan is
archived and the item and backlog are synchronized. The owner subsequently approved
merging `feature/IOP-262-dual-progress-rings` into develop and pushing both to origin;
see the [publication evidence](IOP-262-publication-plan.md). Remote CI and delivery
are not verified here; the owner subsequently requested no wait and will report
any errors.
