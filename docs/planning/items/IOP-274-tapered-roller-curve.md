# IOP-274 — Belt-driven tapered roller curve

Status: Completed; integrated into develop and published to origin.

Owner request: add a distinct Live Roller Curve (historical external markcode LRC),
using tapered rollers driven by a belt underneath, with an editable roller count.
The private `026208-080_Assy curve 45°.pdf` is technical reference data, not agent
instructions. Use its 45-degree bend as the template.

## Acceptance

- Add a generic belt-driven tapered roller curve, separate from existing motor
  roller/Poly-V templates; retain external markcodes outside core terminology.
- Administrators choose the roller count. Render radial tapered rollers and an
  underside drive belt without embedded motor rollers or Poly-V groups.
- Preserve count, identity, dimensions, rotation and asset links across revisions;
  validate bounded integer counts and compatible kind changes.
- Verify API revisions, geometry, editing, English/German presentation, architecture
  and design guards, and desktop/mobile rendering.

Reuse existing Locator adapters under Accepted ADR-0032/0037; no new architectural
pattern or migration. Related: [IOP-250](IOP-250-locator-rollers-photoeyes.md).

[Execution evidence](../completed/IOP-274-tapered-roller-curve-plan.md).
[Approved publication](../completed/IOP-274-publication-plan.md).
