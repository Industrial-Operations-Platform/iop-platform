# IOP-266 — Continuous surface and 3D camera execution

Status: Completed on 2026-12-07; story and develop published to origin.
Owner authorization: 2026-12-07.
Branch: `feature/IOP-266-3d-navigation-surface`, from clean develop `7f29c3f`.
[Item](../items/IOP-266-3d-navigation-surface.md).

## Changes and steps

1. Extend the existing analytical mesh over the full scene plane using its low
   background color where no local sample contributes. Preserve peaks and exact
   source picking; the background must not select a fabricated component or
   assert a measured zero. Synchronize the legend and current operator/design docs.
2. Add testable orientation presets to the existing Three.js camera-motion
   adapter. Preserve target/distance when changing views; keep reset explicit.
   Wire presets through the renderer/React viewport, including below-plane behavior.
3. Replace the linear camera button row with labeled movement/orbit directional
   pads, zoom controls and a compact preset choice plus focus/reset. Reuse shared
   controls/tokens and keep editor viewport space and narrow wrapping usable.
4. Update English/German resources and relevant tests. Verify geometry, camera
   math, redraw/focus lifecycle and real Locator/analysis/editor journeys. Inspect
   captures, record evidence, archive the plan and create scoped local commits.
   The taller grouped controls exposed a mobile editor context-loss regression:
   omit unusable camera controls in fallback and keep the authorized reference
   image visible/reachable in a bounded scrolling viewer. Also contain the native
   preset selector within its group without overriding shared control styles.

Expected files: Locator `adapters/three/equipment-surface.ts`, `camera-motion.ts`,
`renderer.ts`; React `CameraToolbar.tsx`, `SceneViewport.tsx`, `PlantOverview.tsx`
and `locator.css` (the overview reuses the same preset selector);
localization, related unit/browser fixtures/tests; current operator/design docs;
IOP-266 context, plan and backlog. Ownership and injected composition are unchanged.
Read dependency stories are English; no translation edits are required.

## Validation and evidence

Verify complete rectangular mesh coverage without manufactured source hits, exact
anchors/maxima, zero/missing values and unchanged dual rings. Test every preset
at an off-center target and close zoom, including top/bottom polar stability,
focus, reset, redraw and keyboard actions. Run full web tests, production build
and the cross-module hexagonal guard. Exercise analysis, read-only Locator and
Administrator editor on desktop/narrow screens, checking group layout, preset
choices, overflow, hover and context-loss fallback. Check documentation links,
IDs/statuses, whitespace and changed-file secret hygiene before committing.

## Closure

All acceptance criteria are complete locally. The item/backlog are synchronized
and this plan is archived. The owner subsequently approved merging the story into
develop and publishing both refs to origin, which succeeded without waiting for
GitHub Actions; see the [publication evidence](IOP-266-publication-plan.md).
No remote validation or delivery success is claimed.

## Verified evidence

- `npm.cmd test --workspace @iop/web`: 80 suites / 576 tests passed. Coverage
  includes all ten presets at off-center close targets, constant target/distance,
  centered projection, full rectangular mesh coverage, neutral-background picking,
  exact anchors and existing selection/redraw/keyboard behavior. Subsequent visual
  refinements passed 91 focused geometry/lifecycle/design/localization tests; the
  final fallback change passed all 21 affected lifecycle/design/localization tests.
- `npm.cmd run build --workspace @iop/web`: final production build, TypeScript
  and all four design guards passed. The existing bundle-size advisory remains.
- `npm.cmd test --workspace @iop/api -- --testPathPatterns=hexagonal-boundaries`:
  all 26 cross-module checks passed. No API, schema, source identity, permission,
  physical component data or installed/private data writes were introduced.
- Playwright exercised 53 distinct analysis/Error analysis/Locator scenarios.
  Existing journeys were updated for preset choices and the separately scoped
  component-movement pad. The full matrix passed 52/53 and exposed a mobile
  editor context-loss image collapsing to zero height. The correction omits
  unusable camera controls and reserves reachable image space; desktop/mobile
  fallback and editor journeys then passed in the focused 12-scenario rerun.
  That rerun had one transient detached canvas during mobile hover; synchronizing
  the projection helper with canvas replacement resolved it in a passing two-case
  desktop/mobile hover rerun. All 53 distinct scenarios have passing evidence.
- The final six analytical journeys passed again after caption/containment
  refinements. They verify close focused presets, camera retention, exact hover,
  chart/model synchronization, full-plane color, group/control containment,
  English/light desktop, German/dark narrow layout and context-loss recovery.
  Analytical journeys reported no model writes or page errors.
- Visually inspected full surfaces, focused isometric views, both directional
  pads, contained single-line preset captions, desktop/narrow editor space and
  reachable mobile reference fallback. Ignored evidence lives under
  `apps/web/test-results/IOP-266-final/`, `IOP-266-verified/`,
  `IOP-266-hover-verified/` and `IOP-266-final-captures/`.
  Isolated browser config: `apps/web/tmp/IOP-266-playwright.config.ts`.
- All 298 relative documentation links resolve; IDs/statuses agree, whitespace
  is clean and changed-file secret hygiene has no findings. The full-plane low
  color remains illustrative outside contributing samples, with no source marker
  or inferred measured zero. Presets keep the current camera target and distance;
  the explicit reset action returns to the overall scene.
