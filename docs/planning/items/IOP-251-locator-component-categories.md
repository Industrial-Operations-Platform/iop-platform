# IOP-251 — Locator component categories and variants

Status: In progress; presentation baseline completed locally, category-management
preference pending. Authorized by the owner's 2026-12-03 request to organize
components into categories/subcategories, such as motorized rollers and belts,
with room for future additions.

## Scope and acceptance

- [x] Centralize the existing template taxonomy as hierarchy data, with transport
  subcategories for belts and motorized rollers and appropriate device/auxiliary
  families. Derive variant choices from that catalog rather than duplicating UI
  switches for every family.
- [x] Use family/variant selection when adding or reclassifying components, and
  hierarchical family/type filters. Preserve compatible variants across families,
  stable identities, roller groups, revision saves, current permissions and the
  persistent model/inspector layout.
- [x] Validate hierarchy completeness, extension behavior, family transitions and
  mixed filter selection, plus English desktop and German/dark mobile journeys.

Reuse [IOP-250](IOP-250-locator-rollers-photoeyes.md) and Accepted ADR-0032/0037.
This first slice organizes existing geometry kinds; it does not invent new
renderers or silently change saved scene classifications.

The owner has been asked whether categories must also be creatable/renameable
from the UI. That preference is pending; shared mutable catalog management is
not implied by the presentation-only baseline and will be scoped explicitly if
requested. Baseline organization is validated and committed independently of that
answer. Keep the item and plan open until the owner resolves that scope choice.

[Execution](../active/IOP-251-locator-component-categories-plan.md).
