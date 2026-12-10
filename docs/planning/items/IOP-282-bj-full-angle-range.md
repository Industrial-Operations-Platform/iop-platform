# IOP-282 — Full belt junction angle range

Status: Completed; integrated into develop and published to origin.

Owner request (2026-12-10): allow the full inclusive 0–90-degree BJ angle range,
including decimal values. Extend [IOP-279](IOP-279-curve-spacing-junction-angle.md)
without changing count, side, identity or revision semantics.

Acceptance: synchronize editor/API/contracts/localization and operator/model docs;
keep both endpoint geometries finite, bounded and pickable; verify invalid input,
endpoint save/reload and desktop/mobile rendering. At 0 degrees retain the existing
bounded schematic limiting shape; at 90 degrees the belts have equal lengths.
Reuse existing Locator boundaries under Accepted ADR-0032/0037; no migration.

[Execution evidence](../completed/IOP-282-bj-full-angle-range-plan.md).
[Combined validation and publication](../completed/IOP-283-stack-publication-plan.md).
