# IOP-257 — Integrated spatial analysis execution

Status: Completed locally on 2026-12-05. Owner request: 2026-12-05.
Branch: `feature/IOP-257-analysis-spatial-view`, created from clean `develop`.
[Permanent scope](../items/IOP-257-analysis-spatial-view.md).

## Changes and steps

1. Add a bounded Locator read use case for up to 100 exact equipment codes in one
   source location. Assets owns identity resolution; the host injects its adapter.
   Reuse the current source, site transaction, profile/grant checks, scene storage
   and reference-dimension read. No schema or new architectural pattern is needed.
2. Extend the Locator HTTP contract and browser application port. Add a read-only
   embedded viewer with explicit placement choices, coverage, camera navigation,
   frequency/alarm-seconds overlays and accessible per-equipment values. Extend
   the existing Three.js adapter using shared heatmap identity tokens.
3. Analysis owns complete report-to-measure preparation and chart selection.
   Host composition injects the Locator presentation into Analysis via a render
   port; features do not import each other's adapters. Offer the view in Find
   equipment and the open analysis; synchronize family period inspection.
4. Update English/German presentation, scoped styles, operator documentation,
   item/backlog and evidence. The dependency stories read are already English;
   no translation-only changes are required.

Expected files: `apps/api/src/modules/{assets,asset-locator}/`, Locator host
composition/contracts/controller and OpenAPI; `apps/web/src/features/{analysis,
asset-locator}/`, host composition, localization/contracts; relevant API/web/browser
tests, `infra/database/test/asset-locator.spec.cjs`,
`docs/development/asset-locator.md` and this story's planning files.

## Validation and evidence

Run API `npm test`, web tests/build (including architecture/design/localization),
contract consistency and targeted Playwright desktop/narrow journeys. Inspect
actual screenshots. Cover exact mapping precedence, scope and current grants,
100-code bounds, missing/ambiguous/unplaced states, full selected-set heat values,
multiple scenes, chart-to-model focus, model-to-statistics selection, changed
periods and late responses. Run PostgreSQL integration when a local runtime is
available; record any concrete limitation. Preserve private plant data.

Backend evidence: API build/OpenAPI generation and contract consistency pass.
The full API suite passes 615 tests, including exact identity precedence,
100-code admission, current grant denial, transport and inward dependencies.
The PostgreSQL regression scenario was added and its JavaScript syntax checked;
it cannot run here because Docker/PostgreSQL executables and services are absent.
No database migration or private data mutation is required. Backend commit:
`46abca6` (`feat(locator): resolve selected analytical equipment placements`).

Frontend evidence:

- Full web suite: 73 suites / 516 tests passed. Following the final coverage and
  period-state refinements, 61 focused viewer/family/geometry/localization tests
  and a final three-test viewer run passed. Web build/design guards and generated
  contract consistency passed. Existing bundle-size warnings remain advisory.
- Final Playwright run: all 12 spatial/family/quick-access/saved-search scenarios
  passed at 320–1440px in English/light and German/dark combinations. Actual SVG
  bar clicks focus the WebGL model; explicit placement choices, manual component
  browsing, new registrations on refresh, zero-activity dates and period changes
  work without Locator write requests or page errors. Existing 53-code saved-set
  journeys remain valid. Desktop/mobile screenshots were inspected.
- Corrected a new panel's intrinsic grid width so controls and scrollable tables
  remain within the mobile page. Family period loading keeps the viewer mounted,
  preserving its camera/metric while replacing old heat values with neutral
  unavailable coverage. Incomplete reports never become zero-valued heat.
- Windows Playwright's npm-launched server teardown stalled after tests. Stopped
  only the two servers launched for this task, then used a task-local ignored
  Playwright configuration with separately managed synthetic preview servers.
  No tracked runner configuration was changed.

## Closure

Acceptance and item/backlog status are synchronized; this completed plan retains
the concrete PostgreSQL execution limitation. Documentation links, IDs, statuses,
diff whitespace and indexed secret hygiene are checked before the frontend commit.
No Proposed decision was accepted and no actual identity or survey was invented.
Publication requires the owner's explicit approval to merge this story branch
into `develop` and push both branches to `origin`.
