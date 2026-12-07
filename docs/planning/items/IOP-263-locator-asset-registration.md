# IOP-263 — Confirm registration of missing Locator assets

Status: Completed; published through develop; remote runtime validation in progress
at publication closure. Owner request
on 2026-12-07: when registering a sensor whose
equipment code is absent from the registered-asset suggestions, allow creating it
after explicit confirmation and linking it to the selected schematic component.

## Scope and acceptance

- [x] Offer registration after a successful empty lookup for a nonblank code.
  Typing, lookup failures and cancellation never create an asset or change a link.
- [x] Confirm the exact code before saving an unverified identity through Assets;
  link the returned canonical ID in the current scene draft. Explain that the
  registry save is immediate and the scene link needs the normal scene save.
- [x] Preserve Administrator/current-grant checks, duplicate-code protection,
  idempotent retries, existing links on failure and provisional placement status.
- [x] Verify the use case, confirmation/cancellation/failure, scene save/reload,
  English/German presentation and desktop/mobile light/dark rendering.

Reuse [IOP-253](IOP-253-locator-asset-suggestions.md), Accepted
[ADR-0032](../../architecture/adr/ADR-0032-hexagonal-application-boundaries.md) and
[ADR-0037](../../architecture/adr/ADR-0037-operational-completion.md). Assets owns
registration; Locator owns placement. No inferred aliases, new API/schema,
deployment or private scene changes.

[Execution evidence](../completed/IOP-263-locator-asset-registration-plan.md).
[Publication](../completed/IOP-263-publication-plan.md).
