# IOP-260 — Sensor metric highlights execution

Status: Completed; published through develop on 2026-12-07. Owner authorization: 2026-12-07.
Branch: `feature/IOP-260-sensor-metric-highlights`, created from clean `develop`.
[Permanent scope](../items/IOP-260-sensor-metric-highlights.md).

## Changes and steps

1. Locator application prepares both measures per explicit scene/component mapping
   using complete selected analytical totals. Three.js renders paired proportional
   bars and surrounding markers with independent selection color/outline.
2. The shared SceneViewport presents bounded hover labels; analysis supplies exact
   source codes and values, while main Locator uses component labels and available
   registered asset codes. Preserve camera and hover lifecycle handling.
3. Analysis chart picks focus the model immediately in mixed mode while keeping
   the existing equipment-action dialog and Data-only confirmation flow. Default
   to both measures; retain individual measure options and explicit placements.
4. Extend shared identity roles, English/German text, relevant operator/design docs
   and focused unit/browser regressions. Synchronize story/backlog and evidence.

Expected files: Locator `application/equipment-heat.ts`, React scene/viewport/
workspace/CSS and Three.js metric/selection adapters; Analysis spatial presentation;
shared `design/identity.ts`; localization; relevant web unit/e2e tests;
`docs/{design/visual-identity,development/asset-locator}.md` and this story's files.
Ownership remains in existing adapters and application modules; no new boundary or
architectural pattern. The dependency stories read are English; no translations needed.

## Validation and evidence

Run focused and full web tests, web build (design guards/typecheck), architecture
and localization checks, targeted Playwright desktop/light and narrow/dark journeys.
Inspect screenshots of actual WebGL markers and hover/selection in both viewers.
Cover per-measure scales, zeros versus missing data, explicit mapping aggregation,
selection restoration, chart-to-model focus and Data-only confirmation. Check docs
links/statuses and diff whitespace, then commit locally; no publication authorized.

Verified on 2026-12-07:

- Focused web tests: 7 suites / 81 tests passed. Covers independent scales,
  exact-code aggregation (including duplicate-placement protection), zero/missing
  markers, selection color restoration, hover lifecycle and synchronized focus.
- Full `npm.cmd test --workspace @iop/web`: 78 suites / 541 tests passed,
  including architecture, identity, localization and existing analysis/Locator use cases.
- `npm.cmd run build --workspace @iop/web`: passed TypeScript, four design guards
  and production bundling. Existing bundle-size advisory remains.
- Playwright: 10 scenarios passed in 38.1 seconds, covering English/light desktop
  and German/dark mobile analysis, real component/bar hover, exact values, immediate
  chart highlighting, Data-only choices and mixed-view focus, registered-code hover
  in main Locator, editor canvas/movement and existing private-reference/context-loss
  behavior. No unexpected writes or page errors in the covered flows. Screenshots
  under ignored `apps/web/test-results/IOP-260/` were visually inspected.
- Used the ignored `apps/web/tmp/IOP-260-playwright.config.ts` with a separately
  managed preview server to avoid the previously documented Windows child-server
  teardown issue. Browser reads use synthetic fixtures; no installed/private data
  or live deployment was changed.
- Reviewed adapter ownership and shared semantic roles. Metric colors remain
  unchanged on selection; component bodies and outlines carry the gold accent.
  Each measure has its own labelled scale across all mapped scenes. Hover labels
  clamp to the viewport and clear on navigation, context loss and replacement.

## Closure

Acceptance is complete; item/backlog are synchronized and the plan is archived.
Documentation links/statuses, diff whitespace and secret hygiene are checked before
the local commit. The owner subsequently authorized merging
`feature/IOP-260-sensor-metric-highlights` into `develop` and pushing both to `origin`;
publication is verified in the [publication evidence](IOP-260-publication-plan.md).
The subsequently reported mobile context-loss regression is corrected and the
complete remote validation/delivery is confirmed in the
[CI correction evidence](IOP-260-renderer-fallback-plan.md).
