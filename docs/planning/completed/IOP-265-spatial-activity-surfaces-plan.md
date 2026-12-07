# IOP-265 — Spatial activity surface execution

Status: Completed on 2026-12-07; story and develop published to origin.
Owner authorization: 2026-12-07.
Branch: `feature/IOP-265-spatial-activity-surfaces`, from develop `005bf82`.
[Item](../items/IOP-265-spatial-activity-surfaces.md).
Preserve and exclude the pre-existing IOP-262 publication-plan working-tree edit.

## Changes and steps

1. Keep the existing dual rings and add frequency/alarm-time terrain choices to
   the analytical model's shared React adapter. Retain the current report, camera,
   selected component, scene and accessible values across mode/period changes.
2. Add a bounded Three.js surface adapter using explicit component positions and
   the existing complete selected-set maxima. Smooth local peaks without summing
   neighboring equipment values; mask unsupported space, retain known zero and
   exclude missing data. Resolve surface hover/clicks to contributing components.
3. Reuse shared controls and extend shared identity with semantic surface colors,
   reflecting the owner's violet/orange/yellow reference. Add a labeled low/high
   scale and clear interpolation/relative-height wording in English/German.
4. Update current design/operator documentation; verify geometry/selection,
   full web tests/build and desktop/narrow browser journeys. Inspect screenshots,
   record evidence, archive the plan and commit the authorized changes locally.

Expected files: Locator `application/equipment-heat.ts`, `adapters/three/renderer.ts`
and a focused surface adapter, `adapters/react/EquipmentAnalysisScene.tsx`, shared
identity and Locator CSS/localization; relevant web unit/browser tests; design and
operator docs; IOP-265 item, plan and backlog. Ownership remains in the existing
Locator presentation/application contract; Analysis/host composition is unchanged.
Read dependency stories are English; no translation-only edits are needed.

## Validation and evidence

Cover exact maxima across scenes, smooth bounded heights, zero/missing values,
overlapping peaks without inflated totals, stable component picking and existing
ring geometry. Run web tests and production build with architecture, design and
localization guards. Exercise visualization/period/scene/view changes, exact hover,
chart/model focus and WebGL fallback in desktop and narrow browser layouts.
Inspect light/dark captures; check documentation links/statuses and whitespace.
No remote CI or delivery claim follows from local validation; publication requires
the owner's explicit approval under AGENTS.md and ADR-0008.

## Closure

All acceptance criteria are complete locally. The item/backlog are synchronized
and this plan is archived. The owner subsequently approved the story's merge into
develop and publication to origin, which succeeded without waiting for GitHub
Actions; see the [publication evidence](IOP-265-publication-plan.md). The pre-existing IOP-262
plan edit was preserved and excluded from implementation commit `b2131df`.
Its documentation closure was handled independently before this story's integration.

## Verified evidence

- `npm.cmd test --workspace @iop/web`: 80 suites / 565 tests passed, including
  local interpolation, exact zero anchors, overlapping and coincident positions,
  independent global maxima, masked unsupported space, bounded geometry, finite
  zero/equal/extreme surfaces, terrain picking and existing dual-ring geometry.
- `npm.cmd run build --workspace @iop/web`: passed TypeScript, all four design
  guards and the production bundle. The existing bundle-size advisory remains.
- `npm.cmd test --workspace @iop/api -- --testPathPatterns=hexagonal-boundaries`:
  all 26 checks passed across API and web module boundaries.
- Playwright against the production preview passed 47 Locator resource scenarios
  and all six final Find equipment/progressive Error analysis journeys. The first
  combined run had four stale Error analysis selectors expecting **Heat measure**;
  updating them to **Visualization** resolved all four. The final six-scenario
  rerun also refreshed the analytical captures after correcting screenshot scroll
  position. No application changes were needed for this test correction.
- Browser coverage includes three choices, exact surface hover/click values,
  camera preservation while switching measure, scene/global scale, chart focus,
  model-only views, day changes/zero values, clustered sensors, fallback and WebGL
  recovery. The analytical journeys produced no model writes or page errors.
- Visually inspected English/light desktop and German/dark narrow captures for
  both surfaces, clustered sensors, dual rings and model-only presentation. Ignored
  artifacts: `apps/web/test-results/IOP-265/` (Locator) and
  `apps/web/test-results/IOP-265-final/` (final six analytical journeys); isolated
  config: `apps/web/tmp/IOP-265-playwright.config.ts`.
- All 298 relative documentation links resolve; IDs/statuses agree, whitespace is
  clean and changed-file secret hygiene has no findings. No API/schema, physical
  geometry, identity or installed/private data changes. Surface interpolation is
  illustrative; colocated placements show the higher peak while the list retains
  individual access. Plant downtime and physical surface elevation are not inferred.
