# IOP-267 — Visible chart-to-surface sensor highlights

Status: Completed; story and develop published to origin on 2026-12-07.
Remote CI/delivery results are not part of this publication verification.
Requested by the owner on 2026-12-07 with a screenshot of
chart selection hidden beneath the analytical surface.

## Scope and acceptance

- [x] Highlight the exact peak sphere as well as its component when selecting
  equipment or choosing its explicit 3D location. Keep it visible over the surface
  in both appearances without changing the measure's height or color scale.
- [x] Preview an explicitly mapped sensor while hovering its equipment chart when
  the model is visible. Leaving the chart restores the persistent selection;
  hovering must not move the camera or trigger reads/model reconstruction.
- [x] Preserve ambiguous-placement choices, exact source identity and values,
  camera state, dual rings, missing/zero semantics and the accessible fallback.
- [x] Verify selection/hover lifecycle, real desktop/narrow surface rendering,
  relevant tests, build and architecture/design/localization checks.

Refines [IOP-260](IOP-260-sensor-metric-highlights.md),
[IOP-265](IOP-265-spatial-activity-surfaces.md) and
[IOP-266](IOP-266-3d-navigation-surface.md) within Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md),
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md) and
[ADR-0039](../../architecture/adr/ADR-0039-asset-domain-enrichment.md).
Existing React/ECharts/Three.js presentation adapters own this change. No new
architecture, API, identity mapping, private data or permission changes.

[Execution and validation](../completed/IOP-267-surface-sensor-highlight-plan.md).
[Publication evidence](../completed/IOP-267-publication-plan.md).
