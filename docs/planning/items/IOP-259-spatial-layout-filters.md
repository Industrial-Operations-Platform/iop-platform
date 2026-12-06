# IOP-259 — Visible 3D analysis and stable grouped Locator filters

Status: Completed; story and develop published to origin on 2026-12-06.
Authorized by the owner's 2026-12-06 screenshot and request.

## Scope and acceptance

- [x] Put the visual model first in the 3D analysis panel, with compact navigation
  icons and logically ordered scene, heat, selection and supporting data controls.
  Keep the mixed view usable on desktop and show the model before data on narrow screens.
- [x] Use arrow/icon camera controls with accessible names, including movement,
  orbit, top/bottom, zoom, reset and selection focus, consistent with editor controls.
- [x] Saving a scene revision during editing preserves type filters, multi-selection,
  guide visibility, open tools and camera pose; opening another scene resets its filters.
- [x] Present all variants of a component family together, with a prominent family
  toggle and optional variant details, preserving partial selection and Show only.
- [x] Verify rendered English desktop and German dark narrow layouts, camera actions,
  filter/save regressions and relevant architecture/design/localization checks.

Extends the presentation delivered by [IOP-257](IOP-257-analysis-spatial-view.md)
and the family filters in [IOP-251](IOP-251-locator-component-categories.md).
Reuse Accepted [ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md)
and [ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md).
No API, schema, identity, permissions or installed dataset changes.

[Execution and validation](../completed/IOP-259-spatial-layout-filters-plan.md).
[Publication evidence](../completed/IOP-259-publication-plan.md).
