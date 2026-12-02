# IOP-248 — Execution plan

Completed locally. [Authorized scope](../items/IOP-248-locator-component-editing.md).
Branch: `feature/IOP-248-locator-component-editing`, created from clean `develop`
at `22b0aeb` before edits. No unmerged prerequisite or new architectural pattern.

## Changes and steps

1. Add framework-free filter/selection/group-position helpers within the web
   Locator feature application/domain boundary. Wire an editing filter/selection
   panel into `LocatorWorkspace`, preserving the complete draft for saves and
   trimming selection when visibility changes. Reuse shared controls and tokens.
2. Update `SceneViewport` and the Three.js adapter for multiple highlights,
   additive picking, below-plane orbit, bottom view and optional base visibility.
   Extend the existing explicit focus action to frame a selected group: visual
   review showed isolated motors otherwise retain a distant whole-scene view.
   Preserve camera snapshots and accessible fallback. Add group movement/elevation
   controls and permit -1..1 in `ComponentEditor` and the API Locator validator.
3. Update the API contract description/generated bindings, German Locator
   resources, operator guide, focused web/API tests and Locator browser scenarios.
   Keep current role, private-reference and optimistic-revision protections.
4. Run focused behavioral/geometry/lifecycle tests, full API tests, web
   typecheck/build/design/localization/architecture guards and actual desktop/
   mobile browser journeys. Inspect screenshots and check documentation links,
   IDs, statuses and the final diff. Record evidence, close the plan and commit.

## Validation and evidence

- API build, OpenAPI generation and typecheck passed. Full API suite: 577 tests
  in 56 suites passed, including architecture boundaries, current authorization,
  immutable revisions and the new negative-elevation round trip/bounds checks.
- Full web suite: 424 tests in 62 suites passed. After extending explicit group
  focus, the focused Locator/domain/geometry/lifecycle/localization regression
  rerun passed all 66 tests in five suites. Tests cover hidden-selection removal,
  full-scene saves under filters, group limits, preserved identity/evidence and
  camera continuity. Unknown elevations stay null during horizontal movement.
- Final web build passed TypeScript, all four design guards and Vite. The existing
  large-chunk advisory remains. Generated browser-contract parity passed.
- Final Playwright Locator suite: all 16 scenarios passed, including English
  desktop (1440px) and German/dark mobile (390px) component editing, negative
  heights, bottom view, group focus, combining types, selection and full revision
  saves. Existing return navigation, hover, reader privacy, guide gating and
  WebGL context-loss scenarios passed. Browser tests use synthetic intercepted
  requests; no live model, registry or private reference data was changed.
- Inspected the desktop/mobile `locator-motors-bottom-view.png` and
  `locator-component-group-editor.png` screenshots in ignored
  `apps/web/test-results/`. Controls wrap within both viewports; bottom views
  display the motors with the base hidden and explicit group focus fits them.
- Clean-code review: filter/selection/position transitions are framework-free;
  React owns presentation and Three.js owns picking/camera/materials. API changes
  only widen the existing elevation bound to -1..1. JSON snapshots/placements,
  permissions, private imports and revision guards retain their current pattern.
  No new ADR, migration or dependency-story translation was needed. Database
  integration was not rerun because storage code/schema did not change.

## Closure

Item/backlog completed, operator guide synchronized and plan archived. Local
documentation links, IDs/statuses and whitespace checks passed. Publication
requires the owner's approval under ADR-0008; no merge, push, deployment or
private-model activation is included. IOP-219's pending activation stays open.
