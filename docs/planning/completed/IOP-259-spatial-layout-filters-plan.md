# IOP-259 — Execution plan

Status: Completed. [Requested scope](../items/IOP-259-spatial-layout-filters.md).
Story branch: `fix/IOP-259-spatial-layout-filters`, created from clean `develop`.

## Changes and steps

1. Reorder `EquipmentAnalysisScene.tsx` and its `locator.css` presentation so the
   canvas is immediately below the heading, followed by compact settings, heat
   legend, selected equipment and optional details. In `SpatialEquipmentAnalysis.tsx`
   and analysis `workspace.css`, keep model-first reading order while retaining
   desktop columns and put the model above data when those columns collapse.
2. Replace text camera buttons in `SceneViewport.tsx` with shared icon buttons and
   arrow pads. Extend the Three.js `CameraControls` adapter for screen-relative
   panning and vertical orbit in `camera-motion.ts`; preserve pointer/keyboard access
   and camera snapshots. Keep the editor toolbar in one horizontally scrollable row
   so the fixed model pane retains its height on narrow screens.
3. Separate save refresh from fresh-scene initialization in `LocatorWorkspace.tsx`;
   retain editing visibility, selected IDs, guide and camera through revision saves.
4. In `ComponentFilters.tsx`, keep family toggles immediately accessible and put
   variants in optional disclosures; use the existing catalog and selection rules.
5. Extend focused component/lifecycle and browser regressions, run web tests/build
   and focused browser journeys, inspect desktop/mobile screenshots, synchronize
   item/backlog and commit the completed increment.

Ownership stays in the existing React/Three.js presentation adapters. Family rules
remain in the existing framework-free catalog/application layer. No new architectural
pattern or dependency is needed. No story translation is required for the English
dependency contexts read during this task.

## Validation and evidence

Verified on 2026-12-06:

- `npm.cmd test --workspace @iop/web`: 78 suites / 540 tests passed, including
  architecture, visual identity, localization and existing Locator/analysis behavior.
- Final focused category/lifecycle rerun: 2 suites / 19 tests passed. Covers
  repeated saves with hidden families and hide-all, retained multi-selection,
  guide, tools and off-center camera, plus fresh-scene filter initialization.
- `npm.cmd run build --workspace @iop/web`: passed TypeScript, design guards
  (4 tests) and production bundling. Existing bundle-size advisory remains.
- Playwright: 8 scenarios passed in 41.8 seconds across English desktop and German
  dark mobile. Covers model-first placement, synchronized equipment selection,
  icon-only controls, actual camera movement, grouped/partial filters, post-save
  retention, curved geometry, persistent editor canvas and responsive overflow.
  Screenshots under ignored `apps/web/test-results/IOP-259/` were visually inspected.
- The default Windows runner stalled during child-server shutdown. A temporary,
  ignored `apps/web/tmp/IOP-259-playwright.config.ts` reused the same running fixture
  servers with `webServer` omitted; the final run exited successfully and recorded
  `status: passed`. The original fixture-server session was then stopped.
- Reviewed inward dependencies and the bounded UI diff. No API/schema/authentication
  or installed data changes; existing IOP-251/252 activation work remains open.

## Closure

Acceptance is complete, item/backlog are synchronized, and this execution record
is archived. Documentation links and `git diff --check` pass. Implementation commit
`86a0b4f` is published through develop under the owner's subsequent explicit approval;
see [publication evidence](IOP-259-publication-plan.md).
