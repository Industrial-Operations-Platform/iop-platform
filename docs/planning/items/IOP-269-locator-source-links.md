# IOP-269 — Preserve analytical links when locating equipment

Status: Completed; story and develop published to origin on 2026-12-07.
The owner will report remote CI/delivery failures; no remote results were polled.
Owner request on 2026-12-07 after verifying that an imported
equipment code was absent from Locator registration suggestions and its newly
registered component had no analytical rings.

## Scope and acceptance

- [x] Offer exact imported equipment candidates during Locator linking, including
  partial-code searches, and preserve their explicitly chosen analytical aliases
  when registering an unverified asset. Keep manual registration available.
- [x] Hide equipment already linked to another 3D component, including unsaved
  links in the current draft. Continue offering registered identities without a
  placement; retain the current component's identity. This is the owner's explicit
  clarification of the suggestion filter.
- [x] Audit the hosted development installation for other placed identities with
  missing analytical links. Repair exact, unambiguous source associations through
  authorized versioned Assets saves; preserve geometry, history and source facts.
  Report ambiguous, reviewed or conflicting cases without guessing identities.
- [x] Verify partial search, source selection/confirmation, duplicate prevention,
  failures/retries, rings/surfaces and saved mappings, with relevant automated and
  desktop/narrow UI checks. Commit locally and publish through develop after owner approval.

Assets owns source candidates, registration and aliases; Locator owns placements.
Reuse Accepted [ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md),
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md) and
[ADR-0039](../../architecture/adr/ADR-0039-asset-domain-enrichment.md). Exact source
choices do not validate physical identity. No new architecture, inferred prefix
identity, source-fact edits or deployment is authorized.

[Execution and hosted repair evidence](../completed/IOP-269-locator-source-links-plan.md).
[Verified Git publication](../completed/IOP-269-publication-plan.md).
Four existing hosted aliases were repaired and independently verified. Two placed
codes have no admitted source data, and one existing identity has two placements;
these are reported for review without invented data or automatic geometry changes.
