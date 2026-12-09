# IOP-278 — Conveyor endpoint heights and optional legs

Status: Completed; full local validation passed, integrated into develop and published to origin.

Owner request (2026-12-09): configure whether conveyors have legs, their individual
leg count, and independent transport surface heights at the two longitudinal ends.
Y is vertical; the XZ footprint stays fixed as the surface inclines.

## Acceptance

- Transport templates expose independent surface heights at local -X and +X ends,
  with metric controls when a scene scale exists. Heights describe the surface,
  not the body center or the feet. Equal heights produce a level conveyor.
- Enable/disable legs and choose an exact bounded individual count (1–64 when
  enabled). Legs remain vertical and reach the reference floor under the slope.
- Preserve identity, links, footprint and configuration through immutable saves,
  duplication and compatible template changes; retain legacy omitted settings.
- Verify API validation/revisions, geometry, editor behavior, English/German UI,
  desktop/mobile rendering and architecture/design guards.

Reuse existing Locator domain/application and React/Three.js adapters under
Accepted ADR-0032/0037. No new architecture or migration is needed. Existing
unconfigured scenes retain their appearance until explicitly configured.

[Execution evidence](../completed/IOP-278-conveyor-heights-legs-plan.md).
[Full local regression validation and precision correction](../completed/IOP-278-local-validation-plan.md).
[Approved publication](../completed/IOP-278-publication-plan.md).
