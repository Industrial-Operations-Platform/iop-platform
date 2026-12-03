# IOP-250 — Roller conveyors and paired photoelectric sensors

Status: Completed locally, including the owner's drive-group refinement.
Authorized by the owner's 2026-12-03 request and supplied
schematic showing motorized rollers coupled by Poly-V belts.

## Scope and acceptance

- [x] Add a reusable roller-conveyor type with transverse rollers, an embedded
  motor roller and schematic Poly-V couplings. Administrators can add it or change
  an existing belt segment to it, retaining its identity, dimensions and asset link.
  Existing belt conveyors remain available; do not infer plant-wide conversions
  from the cropped image or overwrite saved private scenes.
- [x] Render each photoelectric sensor as facing emitter/receiver bodies with
  inward lenses and a thin dashed optical line. Preserve the paired component's
  stable identity, selection and reported-evidence emphasis.
- [x] Verify API admission and revision round trips, geometry/footprint bounds,
  filtering/editing and desktop/mobile English/German presentation.

Reuse [IOP-211](IOP-211-locator-models-and-access.md),
[IOP-248](IOP-248-locator-component-editing.md), Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md) and
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md).
This extends existing component catalogs and rendering adapters, with no new
architectural pattern, database migration, asset identity inference or live state.

[Execution evidence](../completed/IOP-250-locator-rollers-photoeyes-plan.md).

## Owner-requested drive groups

The owner clarifies that one section contains separate connected groups, commonly
8 or 10 rollers, with an explicitly chosen motor roller per group.

- [x] Configure several ordered groups within one section, with convenient 8/10
  presets and bounded editable counts. Poly-V couplings stop at each boundary.
- [x] Choose or clear each group's motor roller; never automatically assign its
  position. Assigned motor rollers have a distinct color from metallic idlers.
- [x] Retain group configuration and assignments through scene revisions and old
  clients, preserving identities, links and unrelated geometry. Verify bounds,
  partial assignments, group edits, rendering and desktop/mobile English/German UI.

[Drive-group execution](../completed/IOP-250-roller-drive-groups-plan.md).
