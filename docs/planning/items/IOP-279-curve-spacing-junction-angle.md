# IOP-279 — Editable curve roller spacing and junction angle

Status: Completed; integrated into develop and published to origin.

Owner request (2026-12-10): edit the distance between curve rollers rather than
the total component length, and choose any BJ junction angle from 20 to 70 degrees.
Owner clarification: adding rollers must grow the curve at the current spacing.
Editing spacing recalculates the whole roller count within the current footprint.
This applies to motorized roller curves and S-curves shown in the owner request.

## Acceptance

- Expose metric center-to-center roller spacing for roller curves, with a coherent
  relationship between spacing, roller count and component dimensions.
- Accept any finite junction angle from 20 through 70 degrees in the editor and
  API, preserving existing 45/60-degree scenes and revision behavior.
- Verify calculations, invalid input, geometry, persistence contracts and responsive
  rendering; preserve identity, asset links and unrelated settings.

Related: [IOP-274](IOP-274-tapered-roller-curve.md),
[IOP-276](IOP-276-belt-junction.md). Reuse Accepted ADR-0032/0037 and existing
Asset Locator boundaries and scene snapshots.

[Execution and validation](../completed/IOP-279-curve-spacing-junction-angle-plan.md).
[Approved publication](../completed/IOP-279-publication-plan.md).
