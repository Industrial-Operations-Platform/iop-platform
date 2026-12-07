# IOP-266 — Continuous analytical surface and focused 3D navigation

Status: Completed; story and develop published to origin on 2026-12-07.
CI/delivery verification is delegated to the owner under the explicit no-wait
instruction. Requested by the owner
on 2026-12-07 with screenshots of
the clipped heat surface and undifferentiated camera button row.

## Scope and acceptance

- [x] Extend analytical surface color across the whole scene plane, removing
  white gaps and clipped islands. Retain exact peaks, zero/missing distinctions,
  explicit placements and a labeled interpolated background.
- [x] Offer shared top/bottom, front/back, left/right and isometric presets in
  Asset Locator and analytical viewers. Switching orientation retains the current
  camera target and proximity, including an explicitly focused component/group.
  Keep an explicit reset action for returning to the overall scene.
- [x] Reduce the undifferentiated button row with visible control groups,
  game-style directional pads and a compact preset selector. Preserve keyboard
  access, accessible names, shared identity and desktop/narrow usability.
- [x] Verify surface coverage/picking, off-center focused camera orientation and
  zoom, standalone/editor/analysis composition, fallback, relevant web tests,
  production build and architecture/design/localization checks. Inspect real
  English/light desktop and German/dark narrow rendering.

Refines [IOP-265](IOP-265-spatial-activity-surfaces.md) and
[IOP-259](IOP-259-spatial-layout-filters.md) within Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md) and
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md).
Locator owns its existing React/Three.js presentation adapters; analytical
composition reuses them. No new boundary, API, schema, identity, permission or
installed/private data changes. Surface background is illustrative, not measured
activity or plant downtime.

[Execution and validation](../completed/IOP-266-3d-navigation-surface-plan.md).
[Publication evidence](../completed/IOP-266-publication-plan.md).
