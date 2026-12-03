# IOP-251 — Locator component categories and variants

Status: In progress; category and foldable-tool presentation published to origin/develop,
category-management preference pending. Authorized by the owner's 2026-12-03 request to organize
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

## Foldable workflow tools

The owner additionally requests compactable Locator options so unrelated tools
do not obstruct filtering, browsing components, adding or modifying equipment.

- [x] Separate editing tools into independently foldable Modify, Filters,
  Components, Add and Scene sections, with a quick task-focus selector and a
  collapse-all action. Open useful sections by default and reveal editing on
  component selection without forcing every section open.
- [x] Folding preserves draft inputs, invalid-input save guards, filters, selected
  identities and camera pose. Keep saving reachable and the model visible; retain
  keyboard/native disclosure operation and reader/reference privacy.
- [x] Verify focused and multi-section workflows, save/reload, invalid collapsed
  fields and English desktop/German dark mobile rendering.

[Tool-layout evidence](../completed/IOP-251-foldable-tools-plan.md). This authorized
follow-up continues the existing review branch; category-management scope remains
independently pending. Owner-approved integration into develop and publication
of both refs to origin are verified; see the
[publication evidence](../completed/IOP-251-publication-plan.md).
