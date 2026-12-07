# IOP-265 — Selectable spatial activity surfaces and dual rings

Status: Completed; story and develop published to origin on 2026-12-07.
CI/delivery verification is delegated to the owner under the explicit no-wait
instruction. Requested by the owner with two terrain-style
references, retaining the existing dual-ring alternative.

## Scope and acceptance

- [x] Offer three analytical model visualizations: dual rings, frequency surface
  and accumulated alarm-time surface. Keep dual rings as the initial choice.
- [x] Render smooth colored peaks above explicitly placed components, with height
  and color relative to the chosen measure's selected-set maximum across scenes.
  Label counts/minutes and the interpolated nature of the spatial overview; retain
  exact component values and distinguish zero, missing data and unmapped equipment.
- [x] Preserve camera, scene, selection, reporting filters, chart synchronization,
  accessible details and the WebGL fallback while changing visualization.
- [x] Verify surface construction/picking, zero/equal/extreme/nearby values,
  existing rings, English/light desktop and German/dark narrow presentation,
  relevant web tests, production build and architecture/design/localization guards.

Extends [IOP-262](IOP-262-dual-progress-rings.md),
[IOP-264](IOP-264-error-analysis-3d.md) and
[IOP-257](IOP-257-analysis-spatial-view.md), within Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md),
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md) and
[ADR-0039](../../architecture/adr/ADR-0039-asset-domain-enrichment.md).
Reuse existing scoped reads, explicit placements and renderer adapters. No new
architecture, API, schema, identity or private-data writes. Accumulated alarm time
may overlap and does not establish plant downtime.

[Execution and validation](../completed/IOP-265-spatial-activity-surfaces-plan.md).
[Publication evidence](../completed/IOP-265-publication-plan.md).
