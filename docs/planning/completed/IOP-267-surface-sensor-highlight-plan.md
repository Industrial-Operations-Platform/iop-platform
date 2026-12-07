# IOP-267 — Surface sensor highlight execution

Status: Completed on 2026-12-07; story and develop published to origin.
Authorized by the owner's 2026-12-07 request.
Branch: `fix/IOP-267-surface-sensor-highlight`, from clean develop `c1e6f01`.
[Item](../items/IOP-267-surface-sensor-highlight.md).

## Changes and steps

1. Extend Locator's existing Three.js surface anchors with a contrasting selection
   halo and enlarged sphere rendered above the surface. Update selection in place;
   retain exact picking, values and resource disposal. Selected anchors and their
   halos use the transparent render pass after terrain; picking prioritizes the
   visible selected anchor even when another peak physically intervenes.
2. Forward transient equipment-chart hover through the existing analysis location
   composition into Locator, separate from persistent selection and camera focus.
   Clear previews on leave, report/view changes and disposal. Only explicit current
   scene mappings qualify; ambiguous placements remain choices.
3. Add meaningful regression coverage for surface/selection and hover lifecycle;
   extend existing browser journeys for persistent click and temporary hover.
   Synchronize the visual identity/operator documentation where affected.
4. Validate, record evidence, archive this plan and commit the coherent increment.

Expected files: Locator Three.js `equipment-surface.ts`, `renderer.ts` and React
`SceneViewport.tsx`/analytical scene composition; analysis ECharts `charts.ts`,
React `Plot.tsx`/`SpatialEquipmentAnalysis.tsx` and existing location port/composition
if needed; relevant unit/e2e tests, shared identity tokens only if an additional
semantic role is necessary; current visual identity/operator docs and IOP-267
planning files. No application/domain aggregate rules change. Read dependency
stories are English; no translation edits are required.

## Validation and evidence

- `npm.cmd test --workspace @iop/web`: 80 suites / 581 tests passed. After the
  final render-order and view-cleanup refinements, 54 focused tests passed; the
  final exact-overlay picking regression and affected geometry/lifecycle suites
  passed 80 tests across four suites. Known-zero anchors remain selectable through
  intervening peaks; surface geometry, values and anchor positions stay unchanged.
- `npm.cmd run build --workspace @iop/web`: final TypeScript, all four design
  guards and production build passed. The existing bundle-size advisory remains.
- `npm.cmd test --workspace @iop/api -- --testPathPatterns=hexagonal-boundaries`:
  all 26 checks passed. No API/schema/domain measure or ownership changes.
- Playwright: six complete real-WebGL family/Error analysis journeys passed in
  English/light at 1440px and German/dark at 390px after the render-order fix.
  They cover both surfaces, dual rings, explicit 3D location, persistent selection,
  chart preview/leave, ambiguous choices, unchanged canvas/read counts, camera,
  zero values, clustered components and context-loss fallback. No page errors or
  model writes were observed. After the final picking refinement, both integrated
  family journeys passed again (two tests, 23.1 seconds).
- Inspected exact gold dots and contrasting halos above the surface in both
  appearances, the enlarged focused peak, and the actual chart hover capture:
  S1 is highlighted while M1 remains the persistent selection. Ignored evidence:
  `apps/web/test-results/IOP-267-final/` and `IOP-267-verified/`; isolated browser
  configuration: `apps/web/tmp/IOP-267-playwright.config.ts`.
- Changed documentation: all 302 relative links resolve; item/backlog statuses
  agree, whitespace is clean and bounded changed-file secret hygiene has no
  findings. Dependency stories read are English.

## Closure

All requested behavior is implemented within the existing presentation adapters.
Chart hover changes only the in-memory visual selection and restores persistent
selection on leave/view/report changes. It does not focus the camera, fetch data
or rebuild the renderer. An unambiguous placement must belong to the current scene;
multiple placements retain their explicit choice. No installed/private data was
changed. Item/backlog are synchronized and this plan is archived. The owner
subsequently authorized merging the story into develop and publishing both refs
to origin; see the [publication evidence](IOP-267-publication-plan.md).
Remote CI/delivery success is not claimed.
