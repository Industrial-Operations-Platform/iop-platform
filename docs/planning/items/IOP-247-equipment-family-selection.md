# IOP-247 — Equipment family selection and focused analysis

Status: Completed; selection and focused family analysis validated locally, publication pending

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
  search and revision. Single-equipment detail retains its existing semantics
  and server-owned totals.
- [x] Bound lookup and selection to 100 entries. Explain truncated results and
  require a narrower search before bulk selection; never label a partial family
  as complete. Prefixes do not create physical asset relationships.
- [x] Provide accessible English/German controls and verify selection rules,
  stale/error responses, exact location scope and desktop/narrow rendering.
- [x] Replace the generic Daily / monthly comparison for a selected family with
  a focused view similar to the single-equipment detail: combined totals,
  per-equipment totals/contributions, activity highlights and daily/monthly totals.
- [x] Inspect all selected months, one selected month or one specific eligible
  reporting day. The joint and individual figures must use the same authorized
  revision and exact filters; an equipment link opens its focused detail.
- [x] Include all selected codes, including zero matching activity, without using
  paginated records or top-ten series to infer complete individual totals. Retain
  missing-import/exclusion semantics and distinguish alarm sums from zone downtime.

Extends [IOP-242](IOP-242-equipment-quick-access.md) and preserves
[IOP-239](IOP-239-single-equipment-analysis.md). Reuses Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md)
and existing exact set-based reporting filters; no new persistence or API shape.

Selection implementation: [plan](../completed/IOP-247-equipment-family-selection-plan.md).
Focused family analysis: [plan](../completed/IOP-247-equipment-family-analysis-plan.md).
Real PostgreSQL regression awaits a container-enabled publication CI run; no
merge, remote publication or Railway activation has been authorized.
