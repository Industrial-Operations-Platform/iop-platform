# IOP-290 — Execution plan

Status: Completed; included in the owner-approved develop/origin publication.
Authorized by the owner's 2026-12-12 request.
Branch: `fix/IOP-290-front-view-selection` from `develop` at `409de9b`.
First story in the requested camera/sphere correction stack.
[Scope](../items/IOP-290-front-view-selection.md).

## Changes and steps

1. Extend the existing Three.js camera preset map and localized selector choices.
2. Track the chosen preset against its camera snapshot in the React adapter;
   share this behavior between SceneViewport and PlantOverview. Clear on actual
   movement, retain on unchanged renderer redraws.
3. Update camera math and viewport/overview regression tests, including German.
   Expected files: camera-motion.ts, CameraToolbar.tsx, useCameraPreset.ts,
   SceneViewport.tsx, PlantOverview.tsx, locator-refinements-de.ts and their tests.
   Synchronize the camera instructions in docs/development/asset-locator.md.
4. Validate relevant/full web tests, API tests, type/build/design/architecture
   checks and desktop/narrow browser rendering. Record evidence and commit.

## Validation and evidence

- Inclined front uses [0, 1, 1], with no sideways offset. All presets retain
  focused targets and distance. The selected name clears on actual position/target
  changes from pointer, toolbar or keyboard; unchanged redraws retain it.
- Camera suites: 42 tests passed. Full web suite: 88 suites / 699 tests passed.
  API npm test: 64 suites / 660 tests passed. Production build, TypeScript,
  design guards and architecture checks passed.
- Six real WebGL browser scenarios passed (1440px English/light and 390px
  German/dark, including Error analysis). Inspected front-view captures in
  .railway/IOP-290/browser-results/. Toolbar pan and pointer orbit clear selection.
- Initial full-web run exposed a test fixture redraw race; await renderer
  recreation before simulating movement. Focused and full reruns pass. The first
  API run overlapped build cleanup; rerunning after compilation passed all tests.
- Windows browser-server teardown required stopping the two verified test helpers
  after scenarios passed; Playwright exited 0. No application server was reused.
- Git metadata required sandbox escalation. Initial planning files were written
  before the branch switch succeeded; all code changes were made on the story
  branch. Documentation links/statuses and whitespace reviewed; dependencies read
  are English, with no translation-only edits. No API/schema/boundary changes.

Owner approved publishing both stack branches and develop on 2026-12-12;
see the [batch publication record](IOP-291-batch-publication-plan.md).
