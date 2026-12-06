# IOP-258 — Keep the workspace stationary when opening equipment actions

Status: Completed on 2026-12-06; integrated into `develop` and published to origin
with the owner's explicit approval. Remote validation is in progress at publication
closure; see the linked evidence.
Requested by the owner on 2026-12-06 with screenshots of
the German Equipment action dialog shifting the underlying analytical workspace.

## Scope and acceptance

- [x] Opening and closing Equipment action preserves the position and width of
  the main content, charts, header actions and bottom navigation on a scrollable
  page with a classic vertical scrollbar.
- [x] Keep background scrolling locked, native modal focus behavior and existing
  cancel, individual analysis and 3D location actions.
- [x] Verify desktop and narrow layouts, including overlay scrollbars and both
  appearances, without horizontal page overflow.

Reuse the shared presentation styles and Dialog under Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md).
The existing workflow is documented by [IOP-257](IOP-257-analysis-spatial-view.md).
No analytical, API, schema, authorization or physical equipment changes.

[Execution evidence](../completed/IOP-258-equipment-dialog-position-plan.md).
[Publication evidence](../completed/IOP-258-publication-plan.md).
