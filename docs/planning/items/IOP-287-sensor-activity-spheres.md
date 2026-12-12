# IOP-287 — Sensor-centered activity spheres

Status: Completed; included in the owner-approved cumulative publication on 2026-12-12. Authorized by the owner's
2026-12-11 request and reference image.

## Scope and acceptance

- [x] Add frequency and accumulated alarm-time sphere options alongside the existing
  dual rings and surfaces, retaining dual rings as the default.
- [x] Center one spherical marker on each explicitly located component with measured
  activity. Use a solid core and a smooth fade to a transparent edge; color and
  opacity convey its contribution to the complete selected sample for that measure.
- [x] Keep one scale across scenes, include unlocated selected equipment in the
  denominator, and explain the percentage scale. Preserve measured-zero versus
  unavailable semantics, exact values, selection, hover, camera and list fallback.
- [x] Validate analytical normalization, rendering/picking, selection and both
  visualization options, with desktop English/light and narrow German/dark evidence.

Refines [IOP-265](IOP-265-spatial-activity-surfaces.md) and
[IOP-266](IOP-266-3d-navigation-surface.md) within Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md)
and [ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md).
Asset Locator owns the existing application and React/Three.js adapters. Reuse
selected analytical totals, explicit placements and shared identity tokens; no API,
schema, physical influence radius or live-health claim is added. Accumulated alarm
time can overlap and is not downtime.

[Execution and evidence](../completed/IOP-287-sensor-activity-spheres-plan.md).

## Cumulative integration

Originally allocated IOP-286 independently on the source sphere branch. That ID
is already published for the date CI correction; IOP-287 is the canonical sphere
story from this integration onward. Source commit c90599c and its branch remain
unchanged for traceability.

- [x] Combine spheres with the published filter/date and CI changes.
- [x] Pass complete validation without breaking existing tests.
- [x] Publish the cumulative head to develop/origin and finish with a clean tree.

[Integration plan](../completed/IOP-287-sphere-integration-plan.md).

The owner clarified distant-view contrast and continuous opacity on 2026-12-12;
see [IOP-288](IOP-288-sphere-intensity-transition.md) for the display refinement.
