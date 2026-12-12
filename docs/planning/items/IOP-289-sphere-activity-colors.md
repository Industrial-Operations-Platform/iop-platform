# IOP-289 — Green-to-red sphere activity scale

Status: Completed; included in the owner-approved develop/origin publication. Owner request on 2026-12-12: keep the sphere rendering and
change its color scale so the maximum is intense red and measured zero is green,
with intermediate colors descending through the gradient.

## Scope and acceptance

- [x] Use a shared green/yellow/orange/intense-red sphere palette in light/dark,
  with the same interpolation in the exact opaque core, cloud and legend.
- [x] A measured zero uses a green opaque core without an activity cloud; missing
  or invalid measurements must not be presented as a green zero. Explain that
  green refers to zero for the chosen historical measure, not live plant health.
- [x] Preserve IOP-288's shared intensity scale, smooth opacity transition, size,
  gold selection, picking, exact values/percentages and existing ring/surface modes.
- [x] Verify palette anchors, zero/missing distinctions, both measures/themes,
  relevant/full web tests, API tests, production build/design and 3D browser views.

Refines [IOP-288](IOP-288-sphere-intensity-transition.md). Uses the existing identity
tokens, legend and Three.js adapter within Accepted ADR-0032; no API/schema or
architectural change. The existing surface palette remains separate.

[Execution plan](../completed/IOP-289-sphere-activity-colors-plan.md).

Publication approved on 2026-12-12; see the
[publication record](../completed/IOP-289-publication-plan.md).
