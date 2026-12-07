# IOP-262 — Flat dual progress rings for analytical sensors

Status: Completed; story and develop published to origin. CI/delivery verification
is delegated to the owner under the explicit no-wait instruction on 2026-12-07. The owner
requested the double progress-ring alternative on 2026-12-07 because the extruded
3D crowns were difficult to read.

## Scope and acceptance

- [x] Replace the crowns with two flat concentric progress rings around each
  mapped component: orange outer frequency, violet inner accumulated alarm time.
  Remove all vertical metric volume and detached bars.
- [x] Each arc represents its exact value divided by that measure's selected-set
  maximum across all scenes for the current period. Use a clear zero-to-maximum
  legend. Remove obsolete crown-height/logarithmic/minimum normalization.
- [x] Keep neutral full-ring tracks, clear colored progress, gold component
  selection, exact code/value hover, picking, view modes and metric choices.
  Known zero has empty tracks; missing data has no analytical marker.
- [x] Verify angular progress, hollow flat geometry, zero/equal/extreme values,
  selection, nearby sensors, English/light desktop, German/dark mobile and the
  existing Locator context-loss fallback.

Refines [IOP-261](IOP-261-transparent-metric-crowns.md) and
[IOP-260](IOP-260-sensor-metric-highlights.md) within Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md) and
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md).
No API, physical geometry, identity, schema or installed/private data changes.

[Execution evidence](../completed/IOP-262-dual-progress-rings-plan.md).
[Publication evidence](../completed/IOP-262-publication-plan.md).
