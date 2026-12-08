# IOP-271 — Sensor analytical rings execution

Status: Completed on 2026-12-08; story and develop published to origin.
Authorized by the owner's 2026-12-08 request.
Branch: `fix/IOP-271-sensor-analytical-rings`, created from clean develop `d732313`.
[Item](../items/IOP-271-sensor-analytical-rings.md).

## Changes and steps

1. Inspect the deployed build revision and the reported sensor through read-only
   scoped application/database queries. Compare exact aliases, source contexts,
   current placements and analytical totals with neighboring zero-valued sensors.
2. Record the demonstrated cause before dependent edits. Repair only an exact
   unambiguous hosted association through its owning versioned application, or
   correct the relevant existing application/renderer behavior with regression
   coverage if the defect is in code. Preserve missing-versus-zero semantics.
3. Verify the affected sensor's actual location/measure resolution and unchanged
   protected data. If code changes, run focused tests, web build/design/localization
   and architecture guards; run API npm tests for server changes and inspect actual
   desktop/narrow rendering for UI changes.
4. Synchronize item/backlog, check links, IDs, statuses, whitespace and private-data
   hygiene, archive the completed plan and commit the coherent increment.

Expected tracked files: this item/plan and backlog; only demonstrated owning-module
code/tests if necessary. Private inspection/repair manifests and tooling remain
ignored under `.railway/IOP-271/`. Assets owns identities/aliases, Locator owns
placements, OIP owns measures; preserve their accepted boundaries. Read dependency
stories IOP-262/269/270 are English, so no translation edits are needed.

## Validation and evidence

Hosted inspection found one registered revision-1 identity, one saved component,
no aliases, no reviewed mappings and no exact admitted source context for the
reported code. Similar source codes are different identities and cannot be used
as aliases. No hosted association repair is justified.

Implement the owner's requested neutral tracks for uniquely registered scene
components even without selected analytical coverage. Keep activity/maps/maxima
unchanged, no colored arcs for missing data, existing unavailable tooltips and no
surface point. Suppress tracks for known conflicting/multiple placements. Extend
the existing application/Three.js presentation contract, with no API/schema/data
change or new architectural pattern. Update the canonical visual/operator guidance
and English/German legend to explain that empty tracks alone do not assert zero.
Expected implementation files: `equipment-heat.ts`, `EquipmentAnalysisScene.tsx`,
Three.js `equipment-metrics.ts`/`renderer.ts`, existing spatial/geometry/scene tests,
the spatial browser scenario and locator localization resource. Publication was
excluded from the original implementation scope and was later separately approved.

## Final evidence and closure

- Railway's public `build-revision.json` identified deployed revision
  `df27a69c0ada92ecba6f7d4d1ce79496733ff84a`. The forced-read-only scoped
  inventory contained 5,666 registered assets, 72 scenes, 33 linked placements and
  8,445 analytical source contexts. The reported code has one provisional
  placement, no aliases, no reviewed source mapping and no exact source context.
- Replayed the actual audited scene inventory through the revised application
  function: this exact sensor is eligible for neutral tracks, with no invented
  activity. Ignored `.railway/IOP-271/inspect.json` and
  `verified-render-input.json` preserve private evidence. No hosted writes occurred.
- The full web run passed 598 of 600 tests; the only failures were new fixture
  clones using `structuredClone`, unavailable in the Jest DOM environment. Replaced
  those fixture clones; both affected suites then passed all 10 tests. Final
  focused validation passed 7 suites / 101 tests covering spatial coverage, scene
  composition, real ring geometry, camera/hover lifecycle, surfaces and localization.
- Final `npm.cmd run build --workspace @iop/web` passed TypeScript, four design
  guards and the production build. The existing chunk-size advisory remains.
  API hexagonal-boundary validation passed all 26 checks; no API code changed.
- Two complete Chromium journeys passed at 1440px English/light and 390px
  German/dark. Both hit the neutral outer ring beyond an unreported registered
  photoeye's physical body, verified its unavailable-data tooltip, focused it and
  captured the two tracks. Existing measured zero/activity, duplicate placement,
  selection, surface modes, context-loss recovery and overflow checks passed.
  Screenshots/configuration remain ignored under `apps/web/test-results/IOP-271/`
  and `apps/web/tmp/IOP-271-playwright.config.ts`.
- Inspected desktop and narrow screenshots. All 306 relative links in changed
  documentation resolve; item/backlog statuses and IDs agree. `git diff --check`
  passed and bounded secret hygiene found no issues across all 14 changed files.
- Updated operator guidance, canonical visual semantics, English/German legend,
  item/backlog and this archived record. No new architectural pattern, schema,
  physical geometry, source values or registration changes. The owner later approved
  publication and instructed the agent not to wait for GitHub Actions. See the
  [verified Git publication](IOP-271-publication-plan.md); automatic delivery was
  not polled or claimed complete.
