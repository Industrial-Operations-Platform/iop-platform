# IOP-255 — Equipment continuation and readable filters

Completed locally. Branch `feature/IOP-255-analysis-equipment-refinements` starts from
clean develop `fea3727`. [Context](../items/IOP-255-analysis-equipment-refinements.md).

1. Extend framework-free equipment selection/report transitions to recover the
   exact current code set/location and distinguish continuation from replacement.
   Preserve current months and other applied restrictions when continuing; retain
   existing reset semantics for a fresh analysis. Merge bulk additions without
   duplicates or location/100-item overflow.
2. Compose explicit continue/new controls in EquipmentSearch, seed its draft from
   the current selection, and preserve cancellation/race/prefix/place behavior.
   Wire Workspace to the owning transition without adding API rules in React.
3. Make ReportFilters show a collision-safe count summary for a multi-code set
   rather than its first code. Preserve the array until an explicit singleton/All
   change. Arrange numeric filters separately with aligned inputs, translated
   concise hints and duration-in-seconds labeling. Reuse shared controls/tokens;
   scoped CSS owns layout only.
4. Add meaningful pure/React/browser coverage for append/new/cancel, scope and
   limits, preserved filters/months, truthful set display and actual control
   alignment. Run relevant web, localization/design/architecture checks and build;
   inspect English/German desktop/narrow captures. API code is unchanged.
5. Synchronize guide/item/backlog, validate links/IDs/statuses/whitespace and changed
   indexed secret hygiene, archive the finished plan and commit locally.

Files: analysis domain/equipment-selection.ts, application/workspace.ts, React
EquipmentSearch/Workspace/ReportFilters and workspace.css; localization resources,
focused tests/browser scenarios and docs/product/analysis-settings.md/planning. No new
architectural pattern or dependency translation: the read IOP-239/242/247 contexts
are already English. Prior Locator stories remain outside this change.

## Evidence

- All 74 focused web tests passed: 43 equipment tests in eight suites, 18 analysis
  workspace tests and 13 report-filter tests. New coverage checks exact current
  identities, continuation versus replacement, preserved months/restrictions/search/
  period, location and aggregate bounds, duplicate-safe bulk additions, cancel and
  multi-code display. A real code matching the summary marker remains selectable;
  the presentation-only summary is never sent as a report restriction.
- All 25 browser scenarios passed across equipment continuation/quick access,
  focused family/single/error analysis, dependent filters and responsive layout.
  New English light/German light/dark flows cover 1440/1280/375/320px, preserve
  applied message/frequency/duration filters on append, clear them only for a new
  analysis, retain months and verify cancellation without report requests.
- Inspected actual search-dialog and filter captures. Multiple equipment codes
  display a short selected-count summary; a balanced dimension grid avoids a lone
  full-width field. Frequency/duration share aligned positions, widths and heights
  with concise translated hints and explicit seconds. Tests reject page/panel
  horizontal overflow; existing chart totals remain in minutes.
- Production web build passed TypeScript, four design guards and Vite. Both
  localization tests and all 26 hexagonal-boundary checks passed. API, storage and
  contracts are unchanged; no new full API run was required. Existing chunk-size
  advice remains.
- Product guide/item/backlog synchronized; relative links, IDs/statuses, whitespace
  and changed indexed secret hygiene checked before commit. Captures stay in
  ignored local test results. No private data write, merge, push or deployment.
