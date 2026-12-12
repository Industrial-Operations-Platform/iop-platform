# IOP-288 — Readable sphere intensity and continuous opacity transition

Status: Completed; included in the owner-approved develop/origin publication. The owner clarified the sphere appearance on 2026-12-12:
the whole sphere's color and transparency must distinguish activity from a distant
view, with a continuous fade from the center. The exact sensor dot stays opaque
and uses the same intensity color.

## Scope and acceptance

- [x] Normalize sphere display color/opacity against the existing shared maximum
  across selected mapped components/scenes so small population shares do not
  compress every sphere into the same faint color. Keep exact values and actual
  selected-total percentages unchanged in hover/details; label display scaling.
- [x] Replace the abrupt faint-cloud/solid-dot contrast with a continuous radial
  opacity transition. Stronger values use stronger opacity over the sphere;
  the edge fades to transparent and the exact central dot stays fully opaque.
- [x] Preserve fixed illustrative size, zero/missing semantics, exact source picking,
  gold selection, camera, rings/surfaces and all other filters/navigation.
- [x] Verify both measures and appearances, including a distant overview with
  different values, relevant tests, build/design checks and actual render captures.

Refines [IOP-287](IOP-287-sensor-activity-spheres.md) within the existing Locator
application/React/Three.js boundaries and Accepted ADR-0032. No API, schema,
new metric or physical influence interpretation.

[Execution plan](../completed/IOP-288-sphere-intensity-transition-plan.md).

The owner's subsequent green-to-red palette refinement is tracked in
[IOP-289](IOP-289-sphere-activity-colors.md); the accepted fade remains unchanged.

Publication approved on 2026-12-12; see the
[publication record](../completed/IOP-288-publication-plan.md).
