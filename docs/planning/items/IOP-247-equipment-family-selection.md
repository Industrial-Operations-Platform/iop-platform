# IOP-247 — Select equipment manually or by code prefix

Status: Completed; local implementation validated, publication pending

The owner requests multiple selection in **Find equipment** so related sensors
and motors in the same place can be analysed together, either picked manually
or selected using their common code prefix.

## Scope and acceptance

- [x] Mark/unmark several imported equipment codes before explicitly opening the
  existing Daily / monthly analysis. Closing cancels the draft selection.
- [x] Select codes starting with the entered literal prefix in one exact
  sector/area context; allow individual corrections and retained choices while
  searching. Distinguish repeated codes and keep selection within that location.
- [x] Preserve selected months, replace unrelated filters and reset paging,
  search and revision. Single-equipment detail and multi-equipment comparison
  retain their existing semantics and server-owned totals.
- [x] Bound lookup and selection to 100 entries. Explain truncated results and
  require a narrower search before bulk selection; never label a partial family
  as complete. Prefixes do not create physical asset relationships.
- [x] Provide accessible English/German controls and verify selection rules,
  stale/error responses, exact location scope and desktop/narrow rendering.

Extends [IOP-242](IOP-242-equipment-quick-access.md) and preserves
[IOP-239](IOP-239-single-equipment-analysis.md). Reuses Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md)
and existing exact set-based reporting filters; no new persistence or API shape.

Execution and validation: [plan](../completed/IOP-247-equipment-family-selection-plan.md).
Real PostgreSQL regression awaits a container-enabled publication CI run; no
merge, remote publication or Railway activation has been authorized.
