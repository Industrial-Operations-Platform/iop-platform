# IOP-271 — Restore the reported sensor's analytical rings

Status: Completed; story and develop published to origin on 2026-12-08. Owner request on 2026-12-08: inspect Railway development
and correct `=P74+74.36.10-B506.2`, whose registered placement has no dual rings
while comparable zero-valued equipment retains its neutral tracks.

## Scope and acceptance

- [x] Inspect the deployed revision, exact source identity, placement uniqueness
  and selected analytical coverage; distinguish missing data from measured zero.
- [x] Correct the demonstrated cause within existing Assets, Locator and OIP
  ownership. A bounded hosted association repair is authorized if exact and
  unambiguous; preserve geometry, source facts, original revisions and other assets.
- [x] Verify the affected sensor and comparable zero/missing cases, record evidence
  and commit the completed increment. Publication requires separate approval.

Reuse Accepted [ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md),
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md) and
[ADR-0039](../../architecture/adr/ADR-0039-asset-domain-enrichment.md), and the
existing [IOP-262](IOP-262-dual-progress-rings.md) ring semantics and
[IOP-269](IOP-269-locator-source-links.md) source-link workflow.
No inferred physical identity, invented analytical values or unrelated repair.

[Execution evidence](../completed/IOP-271-sensor-analytical-rings-plan.md).
The hosted sensor has one placement but no admitted analytical source identity.
Registered components now retain neutral tracks without inventing values or aliases.
The implementation did not change hosted data. The owner authorized publication
and instructed the agent to leave develop clean and synchronized without waiting
for GitHub Actions. [Verified publication](../completed/IOP-271-publication-plan.md).
