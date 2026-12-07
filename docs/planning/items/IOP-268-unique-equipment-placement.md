# IOP-268 — One current physical point per registered asset

Status: In progress; published through develop, real PostgreSQL validation pending.
Owner request on 2026-12-07: prevent the same equipment
from being registered at two different points, avoiding duplicate/false highlights.

## Scope and acceptance

- [x] Reject multiple current component links to one canonical asset within a
  scene or across scenes in the same organization/site, including concurrent saves.
  Cover normal saves, initialization and model preparation through existing ports.
- [x] Permit moving the existing point, removing a link and subsequently placing
  the asset elsewhere. Retain immutable historical placements and current access checks.
- [x] Report a specific conflict in English/German without losing the scene draft.
- [x] Exclude pre-existing ambiguous placements from analytical spatial metrics;
  retain explicit navigation/review choices and do not automatically alter private data.
- [ ] Verify use cases, HTTP conflict handling, PostgreSQL atomicity/concurrency,
  analytical metrics and architecture/localization checks.

Assets already rejects duplicate scoped registry codes. Locator owns this additional
placement invariant under Accepted [ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md)
and [ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md), reusing its
existing site management transaction lock. No schema, identity inference, automatic
deduplication, deployment or private-data edits are requested.

[Execution plan](../active/IOP-268-unique-equipment-placement-plan.md).

The PostgreSQL concurrency/atomicity/history regression is implemented, but this
checkout has no working container runtime. The item remains open until that suite
passes against disposable PostgreSQL. The owner approved publication without
waiting for remote checks and will report failures. No private or remote scene
was manually edited. [Verified Git publication](../completed/IOP-268-publication-plan.md).
