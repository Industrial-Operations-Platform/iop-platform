# IOP-256 — Reliable large equipment sets and saved searches

Status: In progress; implementation passed full story CI, but the subsequent
develop run failed and Railway deployment was skipped. The owner requested
delivery recovery on 2026-12-04 after approving publication to origin/develop.
Requested by the owner on 2026-12-04: an analysis of
53 sensors spanning several code sections fails; Find equipment should save
searches containing more than one component.

- [x] Admit the existing maximum of 100 selected equipment codes throughout the
  report API; reproduce 53 codes across several sections without truncating totals.
  Preserve other filter budgets, exact location scope and current permissions.
- [x] Save a named multi-equipment selection in Find equipment, list and restore
  saved selections, and allow their removal. Preserve exact codes and location;
  reopening a saved set uses the currently selected reporting months.
- [x] Implement persistence for the current user and organization/site/source only,
  using existing OIP persistence/authorization patterns. Treat saved references
  as selection data, never authorization or copied analytical results.
- [x] Verify boundary failures, use-case/transport isolation, accessible
  English/German desktop/mobile presentation and existing equipment workflows.
- [x] Execute the real PostgreSQL migration, full-total, cross-user/source and
  forced-RLS integration scenarios in an environment with a container runtime.
- [ ] Resolve the failed develop validation, complete the owner-requested Railway
  update and verify the exact served revision while preserving remote data.

Extends [IOP-247](IOP-247-equipment-family-selection.md) and
[IOP-255](IOP-255-analysis-equipment-refinements.md). Several code sections within
one source location remain supported; cross-location tuple analysis, shared
searches, automatic publication and deployment are outside this request.

[Execution evidence](../completed/IOP-256-saved-equipment-searches-plan.md).
[Delivery recovery](../active/IOP-256-railway-delivery-plan.md).

Local evidence: 607 API tests, 86 focused web tests and 29 browser scenarios pass;
the final four saved-search scenarios were repeated after visual refinements.
The [remote validation](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47401057268)
passed 607 API, 511 web, 344 PostgreSQL and 174 browser tests, plus all container
builds and the synthetic Railway-image check. This includes strict provisioning
grants, offline migration compatibility and saved-set isolation.
Owner-approved publication is recorded in the execution evidence.
CI uses disposable synthetic databases; local implementation changed no private data.
