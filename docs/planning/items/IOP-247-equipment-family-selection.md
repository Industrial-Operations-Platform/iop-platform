# IOP-247 — Equipment family selection and focused analysis

Status: Completed; published through develop and verified on Railway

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
- [x] Interpret the owner's SIT manual excerpts (sections 1.2.1–1.2.3): installation,
  location, equipment class/reference and optional connection. Preserve exact source
  codes; compare dotted/underscored place notation without rewriting identifiers.
- [x] Select a complete exact place family within its source/sector/area; exclude
  adjacent place codes and other installations. Keep manual/prefix selection and
  reject truncated or over-budget place lookups rather than selecting partial data.
- [x] Display component/place meaning in search and equipment details; summarise
  complete family contributions by place, class and component reference. Distinguish
  multi-letter classes, cabinet fields and terminal voltage classes. B remains the
  manual's broad photoelectric/proximity/PPI class; unknowns remain unclassified.
- [x] Keep source grammar/legend in an explicitly scoped Hitliste adapter under
  Accepted ADR-0005/0032. Interpretation is descriptive source evidence, not asset
  registration, verified physical identity, electrical advice or a new hierarchy.

Extends [IOP-242](IOP-242-equipment-quick-access.md) and preserves
[IOP-239](IOP-239-single-equipment-analysis.md). Reuses Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md)
and existing exact set-based reporting filters; no new persistence or API shape.

Selection implementation: [plan](../completed/IOP-247-equipment-family-selection-plan.md).
Focused family analysis: [plan](../completed/IOP-247-equipment-family-analysis-plan.md).
Designation interpretation: [plan](../completed/IOP-247-equipment-designations-plan.md).
On 2026-12-02 the owner approved merging the story into develop, pushing both refs
to origin and Railway activation. [Publication evidence](../completed/IOP-247-publication-plan.md)
records successful complete CI, the real PostgreSQL regression, exact live revision
`050b2bb`, 12 hosted synthetic browser scenarios and unchanged remote data counts.
