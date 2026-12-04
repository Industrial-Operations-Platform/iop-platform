# IOP-255 — Continue equipment analysis and clarify report filters

Status: Completed; validated locally, publication approval pending. Owner request
on 2026-12-04 asks to add equipment to an
already open analysis or clear the selection and start a new one. Direct equipment
search must represent the actual multi-code selection, and Frequency/Duration
filters need an organized, aligned presentation.

- [x] Reopening Find equipment offers explicit continuation or a fresh selection.
  Continuation starts with all currently selected exact equipment identities and
  preserves applied months/other filters. A fresh selection clears unrelated
  restrictions when opened. Closing the dialog leaves the report unchanged.
- [x] Preserve same-location and 100-equipment limits, exact repeated-code scope,
  duplicate handling, bounded prefix/place selection and stale/error behavior.
- [x] Represent multiple equipment codes truthfully in ReportFilters; applying an
  unrelated filter must retain the whole set. Keep single-code and All choices.
- [x] Align numeric filter fields, give them concise localized hints and state
  their actual units. Verify English/German desktop/narrow/light/dark behavior,
  selection transitions and unchanged server-owned report semantics.

Extends [IOP-247](IOP-247-equipment-family-selection.md),
[IOP-242](IOP-242-equipment-quick-access.md) and
[IOP-239](IOP-239-single-equipment-analysis.md). Reuse Accepted ADR-0032 and existing
set-based report/search contracts. No API, persistence, physical identity,
publication, deployment or private-data change is included.

[Evidence](../completed/IOP-255-analysis-equipment-refinements-plan.md).
