# IOP-270 — Rename linked components without registering their links again

Status: Completed; validated locally, publication approval pending.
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
