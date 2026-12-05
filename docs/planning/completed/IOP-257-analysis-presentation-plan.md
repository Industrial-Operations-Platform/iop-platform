# IOP-257 — Data-first analysis presentation

Status: Completed locally on 2026-12-05. Owner refinement: 2026-12-05.
Branch: `feature/IOP-257-analysis-spatial-view`; continue the clean, unmerged
IOP-257 story branch created from `develop`. Publication remains unapproved.
[Permanent scope](../items/IOP-257-analysis-spatial-view.md) and
[initial delivery](../completed/IOP-257-analysis-spatial-view-plan.md).

## Changes and steps

1. Make the equipment analysis open in Data only through one search action.
   Keep the new per-equipment charts available without loading Locator.
2. Introduce one workspace mode selector: Data only, Data and model, Model only.
   Apply it to the full equipment/family presentation so model-only has no
   statistical dashboard below it. Keep reporting filters and family period
   controls available. Data-only chart clicks inspect individual equipment;
   combined-view clicks retain the synchronized model focus.
3. Order metrics, equipment comparison and supporting statistics within one data
   pane. Compact the family introduction into its scope and period controls, with
   explanatory context in a disclosure. Keep multi-equipment comparison charts in
   the family view; a single item retains its metrics/trend and directly supplies
   the model focus instead of adding redundant one-bar comparisons.
   Give the data pane priority beside the optional model. Keep the model
   mounted between combined/model-only modes; hide secondary location evidence
   under a disclosure instead of repeating it in the initial view.
4. Update analysis/Locator React adapters and scoped CSS, English/German resources,
   relevant UI/browser tests and operator/story documentation. Reuse shared
   navigation, existing report preparation and host render composition under
   Accepted ADR-0032/0037. No API, schema, permission or mapping changes.

## Validation

Run focused web tests for equipment search/family/single/Locator presentation,
mode transitions and retained filters/selection. Verify a default data-only view
makes no Locator request; test real chart focus, model-only visibility, independent
equipment detail and desktop/mobile rendering. Run web build (design guard),
localization/architecture and contract checks; inspect screenshots. Check changed
documentation links/statuses and Git whitespace. The initial PostgreSQL runtime
limitation remains unchanged by this frontend-only refinement.

Evidence:

- Full web suite: 74 suites / 520 tests passed. Final focused layout, family,
  Locator and localization checks passed; four final presentation tests additionally
  cover default data-only rendering, independent chart drill-down, full dashboard
  hiding, retained model state, no-model fallback and single-equipment focus/manual
  browsing. Web build, design guard, 26 inward-dependency tests and contract check
  passed. Existing build chunk-size notices remain advisory.
- Browser coverage passed for the two real-WebGL mode journeys at 1440px English/
  light and 390px German/dark, three family journeys, three individual-equipment
  journeys, three quick-access journeys and four 53-equipment saved-search journeys
  at 320–1440px. The final two mode journeys were repeated against the final build.
  Default data analysis performs no equipment-location request; model-only has no
  statistical pane; combined charts focus placements; data-only charts open the
  individual equipment within the current reporting context. No page errors or
  Locator writes occurred. Data/combined/model-only screenshots were inspected.
- Compacted the repeated family introduction and closed secondary location details.
  Corrected the new context grid's intrinsic mobile width; tables retain their own
  scrolling without widening the page. The chart-click regression selects the
  largest visible bar because reused SVG paths can include zero-width idle items.
- Reused task-local synthetic preview servers and ignored runner configuration to
  avoid the known Windows npm-server teardown issue. No API, schema, permission,
  private mapping/placement or tracked runner configuration changed.

## Closure

Item/backlog and the operator guide reflect the completed refinement. Validate
documentation links/statuses, whitespace and indexed secret hygiene before the
local commit. The prior PostgreSQL-runtime limitation is retained in the item;
this presentation increment introduces no backend changes. Publication still
requires approval to merge this story branch into `develop` and push both refs
to `origin`.
