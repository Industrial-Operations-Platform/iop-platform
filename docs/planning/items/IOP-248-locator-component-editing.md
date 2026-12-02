# IOP-248 — Filter, select and position Locator components

Status: Completed; integrated into develop and published to origin. Authorized by
the owner's 2026-12-02 request to isolate
motors, conveyors, photoelectric sensors or combinations during model editing,
select one or several components or all matches, and position motors below belts
while viewing the model from underneath.

## Scope and acceptance

- [x] Combinable component-type filters affect both the 3D scene and accessible
  list during Administrator editing. Hidden components cannot remain selected or
  be affected by group edits; filters never remove saved geometry.
- [x] Select individual components, multiple components or all visible matches.
  Move selections together horizontally and vertically, or apply one elevation,
  retaining identities, links, relative offsets and revision-save safeguards.
- [x] Orbit below the reference plane, use an explicit bottom view, and hide the
  base/guide plane when needed. Permit schematic elevations from -1 to 1 so motors
  can sit below zero. Unknown elevations and provisional evidence remain explicit.
- [x] Verify filtering, selection, saved full geometry, bounds, camera continuity,
  read-only restrictions and actual desktop/mobile English/German rendering.

Reuse [IOP-211](IOP-211-locator-models-and-access.md),
[IOP-245](IOP-245-locator-return-navigation.md), Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md) and
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md).
Existing scene revisions and authorization own persistence; no schema migration,
survey claims, private model activation or deployment is included.

[Execution evidence](../completed/IOP-248-locator-component-editing-plan.md).

The owner approved merging `feature/IOP-248-locator-component-editing` into
`develop` and pushing both branches to `origin` on 2026-12-02.
[Verified publication](../completed/IOP-248-publication-plan.md).
