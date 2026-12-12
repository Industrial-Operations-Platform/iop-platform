# IOP-291 — Clip analytical spheres at the floor

Status: Completed; included in the owner-approved develop/origin publication.
Owner request and publication approval: 2026-12-12.

## Scope and acceptance

- Clip both analytical sphere modes at the scene's horizontal floor surface.
  No cloud, opaque core or gold halo fragment below that surface is visible,
  including when the base plane is hidden or the camera is below it.
- Preserve sphere origins, color/intensity, fade above the floor, exact values,
  zero/missing semantics and selection. Clipped core regions cannot be picked.
- Update associated tests for floor heights, elevated and intersecting spheres,
  both measures/themes, rendering and picking; run relevant and combined checks.

Refines [IOP-289](IOP-289-sphere-activity-colors.md) and
[IOP-287](IOP-287-sensor-activity-spheres.md). Asset Locator owns the existing
Three.js adapter under Accepted ADR-0032/0037. Reuse Three.js material clipping;
no API, schema, business rule or architectural boundary changes.

[Execution and evidence](../completed/IOP-291-sphere-floor-clipping-plan.md).

[Approved batch publication](../completed/IOP-291-batch-publication-plan.md).
