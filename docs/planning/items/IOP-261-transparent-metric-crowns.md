# IOP-261 — Transparent metric crowns with bounded relative heights

Status: Completed; published through develop with full CI and automatic Railway
delivery verified on 2026-12-07.
Authorized by the owner's selection of the 3D crowns proposal
on 2026-12-07, adding transparency and balanced heights for nearby sensors and
concentrated analytical values.

## Scope and acceptance

- [x] Replace the detached frequency/time bars with two concentric 3D annular
  crowns anchored to each explicitly mapped component. Keep orange frequency,
  violet accumulated alarm time, exact-value hover and independent gold selection.
- [x] Make crowns translucent so nearby markers and component geometry remain
  readable. Preserve picking, view modes, per-measure visibility and mobile WebGL
  fallback; introduce no model/identity/data writes.
- [x] Normalize each measure across all mapped scenes in the current selection
  and period, using its smallest/largest positive values. Use a bounded logarithmic
  visual range to reduce outlier dominance. Equal positive values use one middle
  height; known zero stays flat and missing data has no marker. Clearly label the
  relative scale and retain exact counts/minutes.
- [x] Verify min/max, all-zero/equal/single-positive/extreme distributions,
  transparency, open-center geometry, selection and overlapping markers. Inspect
  real English/light desktop and German/dark mobile rendering and fallback recovery.

Refines [IOP-260](IOP-260-sensor-metric-highlights.md) under Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md) and
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md).
These are visual heights, not physical dimensions or a new analytical measure.

[Execution evidence](../completed/IOP-261-transparent-metric-crowns-plan.md).
[Publication evidence](../completed/IOP-261-publication-plan.md).
