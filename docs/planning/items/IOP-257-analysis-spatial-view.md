# IOP-257 — Physical equipment context inside Data Analysis

Status: Completed locally on 2026-12-05; publication approval pending.
Requested by the owner on 2026-12-05.

## Scope and acceptance

- [x] Find equipment offers an integrated 3D analysis for selected components in
  one exact Halle/Bereich. Statistics, reporting dates and filters remain in Data
  Analysis while the user navigates the model manually or selects equipment.
- [x] Equipment charts and the model share a selection: selecting a chart item
  focuses its explicit physical placement; selecting a mapped model component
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

Extends [IOP-256](IOP-256-saved-equipment-searches.md), reuses
[IOP-206](IOP-206-3d-asset-locator.md) and
[IOP-209](IOP-209-asset-domain-completion.md). Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md),
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md) and
[ADR-0039](../../architecture/adr/ADR-0039-asset-domain-enrichment.md) govern
composition, scoped reads and explicit identity. Actual registration and surveying
remain owner inputs; software delivery does not depend on their completion.

[Execution evidence](../completed/IOP-257-analysis-spatial-view-plan.md).
API: 615 tests passed. Full web: 516 tests passed, followed by 61 focused tests
including an additional missing-coverage scenario and a final three-test viewer
check. All 12 final browser scenarios passed, including real WebGL, chart focus,
period synchronization and 53-equipment saved-search regressions. Build,
architecture/design/localization and generated-contract checks passed.
The new PostgreSQL integration scenario remains unexecuted because this machine
has no Docker/PostgreSQL runtime. No actual sensor registration or private plant
data was changed; physical placement still depends on the owner's explicit links.
