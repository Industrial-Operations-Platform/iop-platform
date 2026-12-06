# IOP-251 — Locator component categories and variants

Status: Completed; published through origin/develop, validated in full CI and
deployed to Railway development with the 124-type catalog and MB activated.
Authorized by the owner's 2026-12-03 request to organize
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

The presentation baseline did not imply mutable catalog management. The owner's
2026-12-06 request below resolves that pending preference with an extensible
component-type table. Installed activation and source import are verified in the
[delivery record](../completed/IOP-251-railway-delivery-plan.md).

[Execution](../completed/IOP-251-locator-component-categories-plan.md).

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
follow-up continues the existing review branch. Owner-approved integration into develop and publication
of both refs to origin are verified; see the
[publication evidence](../completed/IOP-251-publication-plan.md).

## Persistent component type catalog

On 2026-12-06 the owner explicitly requests a stored, extensible table of all
component types and abbreviations, available when adding a Locator component.
This resolves the pending management preference for a component-type catalog;
arbitrary taxonomy/renderer editing is outside this increment.

- [x] Persist site-scoped types with stable IDs, exact abbreviation, English and
  optional German names, chosen schematic geometry and source provenance.
- [x] Allow Administrator catalog maintenance and make additions immediately
  selectable in the Locator. Display/search abbreviations and full names.
- [x] Retain the selected type on saved components and old scene revisions;
  preserve legacy untyped components, canonical links and current permissions.
- [x] Prepare all 123 mark-code rows from the supplied Abkürzungen 1.0 PDF as
  scoped data; distinguish catalog definitions from verified installed assets.
- [x] Validate permissions, scope, duplicates/conflicts, persistence and rendered
  desktop/mobile workflows.
- [x] Publish the reviewed implementation and its story branch through develop
  to origin under the owner's explicit 2026-12-06 authorization.
- [x] Verify the full container integration suite, apply the installed migration
  and import/verify all 123 source definitions plus the owner-supplied MB entry in
  the intended installation. All 124 types are available in the refreshed
  authorized picker context; existing scenes remain unchanged.

[Catalog evidence](../completed/IOP-251-component-type-catalog-plan.md). API and
browser tests pass; PostgreSQL/WASM verified the migration, source import and RLS.
Full container and installed verification subsequently passed in the linked
[delivery record](../completed/IOP-251-railway-delivery-plan.md).

## Configurable multi-belt geometry

The owner's 2026-12-06 follow-up explicitly adds an MB / Multibelt Junction (DOTM)
representation, using the attached parallel-belt equipment image as a reference.

- [x] Offer a reusable multi-belt template and allow the scoped MB definition to
  use it. Vendor terminology remains catalog data.
- [x] Edit the integer belt count and width of each belt, alongside total module
  width/length/height. Show metric units when calibrated and schematic units
  otherwise; reject a layout whose belts cannot fit the configured footprint.
- [x] Render separate parallel belts on a shared frame, preserving dimensions,
  identity, asset links, provisional evidence and normal selection/duplication.
- [x] Retain belt settings through scene save/reload and old-client omission;
  verify admission, solid geometry and English/German desktop/mobile workflows.

[Multi-belt evidence](../completed/IOP-251-multi-belt-component-plan.md).
This geometry increment is published through develop with the persistent catalog.
Installed activation is verified with the catalog parent.
[Catalog/MB publication evidence](../completed/IOP-251-catalog-publication-plan.md).

## Hosted delivery correction

The missing MB was caused by failed runtime validation and a skipped deployment.
Narrow provisioning, migration-list/import-order and responsive UI corrections
passed full CI and Railway delivery. The exact served build includes the belt
controls/renderer, and its authorized refreshed context exposes all 124 types,
including MB and MB BJ as multi-belt geometry. Existing scenes and imported months
are preserved. Hosted browser control was unavailable; the record distinguishes
live build/context checks from synthetic rendered-browser evidence.
[Delivery execution](../completed/IOP-251-railway-delivery-plan.md).
