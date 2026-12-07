# IOP-264 — 3D views in progressive Error analysis

Status: Completed; story and develop published to origin on 2026-12-07.
Remote runtime validation remains in progress at publication closure.
Requested by the owner on 2026-12-07.

## Scope and acceptance

- [x] Halle → Bereich → Equipment → Error analysis offers Data only, Data and
  model and Model only for an equipment selection in one exact location, matching
  Find equipment. Keep Data only as the initial view and defer Locator requests.
- [x] Reuse the existing analytical model, explicit placements, metric overlays
  and navigation. Switching modes preserves the report, dates and filters; Model
  only hides analytical charts, totals and tables. Cover focused and ranked errors.
- [x] Preserve ordinary analysis and the existing Find equipment workflow. Without
  a Locator contribution or exact equipment/location context, retain data analysis.
- [x] Verify the progressive journey, English desktop and German dark narrow
  rendering, relevant web tests, build and architecture/design/localization guards.

Extends [IOP-257](IOP-257-analysis-spatial-view.md) and reuses Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md),
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md) and
[ADR-0039](../../architecture/adr/ADR-0039-asset-domain-enrichment.md).
Analysis owns report presentation; the host injects Locator through the existing
renderer contract. No new boundary, API, schema, permission or private-data changes.

[Execution and validation](../completed/IOP-264-error-analysis-3d-plan.md).
[Publication evidence](../completed/IOP-264-publication-plan.md).
