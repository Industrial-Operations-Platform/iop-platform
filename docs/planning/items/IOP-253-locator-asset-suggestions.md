# IOP-253 — Searchable registered asset suggestions

Status: Completed; integrated locally into develop, remote publication pending. Owner request on
2026-12-04 asks to type a component's
registered equipment code and receive suggestions rather than scroll through the
entire asset-link selector. The registration/link controls remain available after
the [IOP-252 editor refinement](IOP-252-locator-physical-defaults.md).

- [x] Put debounced registered-asset lookup beside the selected component's link.
  Suggest bounded code/name results from the existing authorized search boundary,
  including matches returned for source aliases; keep distinct registered IDs.
- [x] Support pointer and keyboard selection, loading/empty/error feedback and
  explicit unlinking. Typing, dismissing or failed/stale searches never create an
  asset or replace an existing link; preserve the current identity while searching.
- [x] Verify save/reload, race handling, current Administrator/read-only boundaries,
  English/German localization and desktop/mobile light/dark presentation.

Reuse Accepted ADR-0032/0037, existing shared controls, Locator search and immutable
scene saves. No registry creation/schema/API policy change, deployment or private
scene edit. Publication requires separate owner approval.

[Evidence](../completed/IOP-253-locator-asset-suggestions-plan.md).
[Develop integration](../completed/IOP-253-develop-integration-plan.md).
