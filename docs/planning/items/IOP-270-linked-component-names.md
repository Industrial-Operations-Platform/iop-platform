# IOP-270 — Rename linked components without registering their links again

Status: In progress; story and develop published to origin, PostgreSQL transaction validation pending.
Owner request on 2026-12-07: initialize the component label from the selected
registered asset name on linking/registration confirmation, and allow later label
edits without unlinking or re-registering the analytical association.

## Scope and acceptance

- [x] Linking or confirming registration copies the returned asset name into the
  component label. Cancellation/failure preserves the previous label and link.
- [x] Later label edits persist with the same component/asset IDs and source aliases,
  including scenes with pre-existing duplicate placements.
- [x] New duplicate assignments remain rejected, including replacing a legacy point
  with another component. Existing ambiguous placements remain explicit review input.
- [x] Verify API rules, browser persistence, desktop/narrow rendering and existing
  identity/architecture guards; record evidence and commit locally.

Locator owns labels and placements; Assets owns names and source aliases. Reuse
Accepted [ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md)
and [ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md).
This refines [IOP-268](IOP-268-unique-equipment-placement.md) without closing its
pending PostgreSQL validation. No private data repair, schema, deployment or new
architectural pattern is requested.

[Execution evidence](../completed/IOP-270-linked-component-names-plan.md).

## Owner-requested follow-up — 2026-12-08

The owner reported immediate registration during component editing, a later
placement conflict blocking scene save, and lost work after refreshing. Confirmation
must prepare a draft only; persistence belongs to the explicit scene save.

- [x] Commit pending registration/source aliases and scene placement atomically on
  scene save; confirmation, cancellation, unlinking and discarded drafts never
  reserve equipment or write registry data. Reuse existing unplaced registrations.
- [x] Preserve the draft on save errors, reject conflicting choices without changing
  it, and prevent accidental refresh from silently discarding unsaved components.
- [ ] Verify real application/transport boundaries, new-component placement,
  multi-component drafts, failed saves/retries and duplicate protection.

Application, HTTP/adapter and desktop/narrow browser checks pass. The additional
PostgreSQL rollback regression is implemented but could not start without a
working container runtime. Keep the item and follow-up plan open for that evidence;
the bounded implementation increment is published through develop. No private scenes
or previously abandoned registry records were changed.

[Follow-up plan](../active/IOP-270-draft-registration-plan.md).

The owner authorized publication on 2026-12-08 and instructed the agent not to wait
for GitHub Actions. [Verified Git publication](../completed/IOP-270-publication-plan.md).
