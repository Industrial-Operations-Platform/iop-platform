# IOP-290 — Front inclined view and current preset selection

Status: Completed; included in the owner-approved develop/origin publication.
Owner request and publication approval: 2026-12-12.

## Scope and acceptance

- Add a centered, elevated front preset labelled Isometric front (German:
  Isometrisch vorne), preserving the current target and viewing distance.
- Show the chosen preset in View until the camera moves; then show Choose a view.
  Cover pointer, keyboard and toolbar movement, reset/focus and overview controls.
- Update existing regression expectations and add coverage for the new behavior,
  localization, retained redraws and front orientation.

Asset Locator owns the existing React/Three.js adapters under Accepted ADR-0032.
No API, schema or architectural boundary changes. Reuses the camera continuity
from [IOP-273](IOP-273-locator-continuity.md).

[Execution and evidence](../completed/IOP-290-front-view-selection-plan.md).

[Approved batch publication](../completed/IOP-291-batch-publication-plan.md).
