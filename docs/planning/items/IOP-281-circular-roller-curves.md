# IOP-281 — Circular roller curves defined by angle and radius

Status: Completed; integrated into develop and published to origin.

Owner request (2026-12-10): replace confusing length-based motorized curve editing
with a circular model: explicit sweep angle, outer roller-tip radius measured from
the hypothetical circle center, and spacing between roller centers around the arc.
Allow increasing radius and closing a full circle. Owner confirmed that spacing
edits keep the angle and radius fixed and recalculate the roller count.

## Acceptance

- Configure a motorized roller curve by angle and outer tip radius rather than
  independent total length/width. Place roller axes radially on a true circle,
  including a closed circle without duplicate endpoint rollers or a visible gap.
- Expose center-to-center spacing and show the resulting whole roller count;
  clearly distinguish curve dimensions from roller axial length and diameter.
- Preserve identity, links and existing scenes until explicitly converted. Retain
  configuration across revisions, duplication and compatible editing; validate
  geometry and invalid drafts in the API and UI.
- Verify calculations, geometry, round trips, shared design/architecture guards,
  contracts and desktop/mobile rendering. Keep S-curves and BJ behavior separate.

Related: [IOP-279](IOP-279-curve-spacing-junction-angle.md),
[IOP-250](IOP-250-locator-rollers-photoeyes.md). Reuse Accepted ADR-0032/0037.

[Execution and validation](../completed/IOP-281-circular-roller-curves-plan.md).
[Approved publication](../completed/IOP-281-publication-plan.md).
