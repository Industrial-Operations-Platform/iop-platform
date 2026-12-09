# IOP-276 — Contiguous belt junction

Status: Completed; integrated into develop and published to origin.

Owner request (2026-12-09): represent BJ / Belt Junction / Gurtanschlussförderer
from the supplied photograph and schematic, with adjacent narrow belts and an
oblique discharge end for 45° or 60° connections. BJ/BJm are external catalog
terminology; the generic template is Belt junction.

## Acceptance

- Provide a distinct belt junction template with contiguous parallel belts of
  progressively different lengths, forming an oblique tip; keep Multi-belt unchanged.
- Edit belt count (1–32), junction angle (45°/60°) and left/right orientation.
  Total dimensions remain editable; individual width derives from total width/count.
- Retain settings, identity, links and provisional evidence through save/reload,
  duplication and compatible revisions; reject invalid or incompatible settings.
- Verify API admission/revisions, geometry/picking, editor validation, shared design
  and architecture boundaries, and desktop/mobile rendering.

Reuse [IOP-251](IOP-251-locator-component-categories.md) and Accepted
ADR-0032/0037. No new storage schema or architectural pattern. Existing installed
catalog entries/scenes are not reclassified by adding a generic geometry option.

[Execution and validation](../completed/IOP-276-belt-junction-plan.md).
[Approved publication](../completed/IOP-276-publication-plan.md).
