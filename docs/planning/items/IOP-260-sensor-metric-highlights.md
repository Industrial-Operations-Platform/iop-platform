# IOP-260 — Sensor metrics and synchronized 3D highlights

Status: In progress; published increment requires the mobile WebGL fallback correction
reported on 2026-12-07. Full remote validation is pending correction.
Authorized by the owner's screenshots and request on 2026-12-07.

## Scope and acceptance

- [x] Show frequency and accumulated alarm time together by default as small 3D
  charts around explicitly mapped components, with distinct colors, labelled scales
  and exact values. Preserve missing-data semantics and optional individual measures.
- [x] Give selected components a clear independent color and outline in analysis
  and Asset Locator. Chart selection highlights its explicit placement immediately
  when the model is visible; ambiguous placements still require an explicit choice.
- [x] Hovering components or their metric markers shows the component identifier
  in both the analytical viewer and the main Asset Locator. Analytical tooltips
  include exact mapped source codes and both available measures.
- [x] In Data only, chart clicks retain an explicit action prompt; choosing 3D
  location opens Data and model with that component selected and highlighted.
- [x] Verify light/dark desktop and narrow rendering, synchronized selection,
  missing/zero values, hover cleanup, and existing individual-analysis navigation.

Extends [IOP-257](IOP-257-analysis-spatial-view.md) and
[IOP-259](IOP-259-spatial-layout-filters.md), within Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md),
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md) and
[ADR-0039](../../architecture/adr/ADR-0039-asset-domain-enrichment.md).
Reuse existing scoped reads and explicit identity; no API, schema, mapping or
private plant data changes. Alarm duration is accumulated time, not downtime.

[Execution evidence](../completed/IOP-260-sensor-metric-highlights-plan.md).
[Publication evidence](../completed/IOP-260-publication-plan.md).
[CI correction](../active/IOP-260-renderer-fallback-plan.md).
