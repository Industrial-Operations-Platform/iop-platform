# IOP-257 — Physical equipment context inside Data Analysis

Status: Completed, including equipment actions, general-return navigation
and chart-order refinement on 2026-12-05. The owner authorized remote publication
on 2026-12-06; the story and its develop integration are published to origin.
Requested by the owner on 2026-12-05.

## Scope and acceptance

- [x] Find equipment offers an integrated 3D analysis for selected components in
  one exact Halle/Bereich. Statistics, reporting dates and filters remain in Data
  Analysis while the user navigates the model manually or selects equipment.
- [x] Equipment charts and the model share a selection: choosing 3D location for
  a chart item focuses its explicit placement; selecting a mapped model component
  shows its analytical measures. Multiple scenes/placements remain explicit choices.
- [x] The model offers frequency and accumulated alarm-time heat overlays with a
  labelled scale and per-equipment values from the complete filtered report.
  Missing imports, unresolved identity and missing placement are not zero activity.
- [x] Exact registered analytical aliases or reviewed source mappings connect the
  selected equipment to Locator placements. No physical identity, location, live
  health or downtime is inferred. Refresh discovers subsequently registered links.
- [x] Current Locator, Assets and Analytics read permissions remain independently
  enforced. No registry/model writes are exposed in the analytical viewer.
- [x] Verify use cases, API contracts/authorization, synchronized selection,
  deferred requests, English/German desktop/mobile layout and existing workflows.
- [x] Open with data analysis as the primary view, retaining the individual
  equipment charts without loading the model. Offer clear Data only, Data and
  model and Model only modes covering the entire equipment presentation.
- [x] Give the optional model secondary visual priority, reduce repeated initial
  detail and preserve reporting context, individual drill-down and synchronized
  focus while switching modes. Verify desktop/mobile presentation.
- [x] Equipment chart/contribution clicks offer individual analysis or 3D location
  before changing the view. Individual analysis provides a return to the original
  general selection, reporting filters and inspected family period.
- [x] Place and component summaries and Individual equipment contributions are
  collapsed by default. The combined family activity trend follows the Pareto
  charts before supporting detail sections.

Extends [IOP-256](IOP-256-saved-equipment-searches.md), reuses
[IOP-206](IOP-206-3d-asset-locator.md) and
[IOP-209](IOP-209-asset-domain-completion.md). Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md),
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md) and
[ADR-0039](../../architecture/adr/ADR-0039-asset-domain-enrichment.md) govern
composition, scoped reads and explicit identity. Actual registration and surveying
remain owner inputs; software delivery does not depend on their completion.

[Execution evidence](../completed/IOP-257-analysis-spatial-view-plan.md).
[Presentation refinement](../completed/IOP-257-analysis-presentation-plan.md).
[Equipment actions](../completed/IOP-257-equipment-actions-plan.md).
[Publication evidence and CI status](../completed/IOP-257-publication-plan.md).
The initial API baseline passed 615 tests. The presentation refinement passed the
full web suite (520 tests), followed by focused layout/selection checks including
four final presentation tests. Browser coverage passed for view modes, family
analysis, individual equipment, quick access and 53-equipment saved searches.
Build, architecture/design/localization and generated-contract checks passed.
The equipment-action increment passed 524 web tests, followed by focused disclosure
checks and 12 desktop/mobile browser scenarios covering choices, exact return
context, chart order, manual expansion and saved 53-equipment sets.
The new PostgreSQL integration scenario could not run locally because this machine
has no Docker/PostgreSQL runtime. Remote platform validation was still running at
publication closure; its result is available from the linked publication evidence.
No actual sensor registration or private plant data was changed; physical placement
still depends on the owner's explicit links.
