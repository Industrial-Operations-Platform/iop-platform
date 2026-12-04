# IOP-254 — Editable reference images and persistent editor actions

Status: Completed; integrated locally into develop, remote publication pending. Owner request
on 2026-12-04 asks to update the image used to
build an area from a separate tools section, and keep practical icon actions for
cancel, save, component deletion and draft discard visible while editing.

- [x] Add a Reference image tool section with the current private image, existing
  reference selection and bounded PNG upload through the Administrator-owned
  Locator boundary. Preserve original content-addressed files/history and scope;
  applying a replacement stays a versioned draft until the normal scene save.
- [x] Offer explicit keep-components or start-empty behavior at replacement time,
  with preview and calibration remaining provisional. Keeping components is the
  default for manual alignment; neither choice mutates a saved scene until save.
- [x] Keep the tools pane and model visible, with one scrollable property body and
  persistent icon actions for save, discard, delete and cancel placement. Use shared
  controls, tooltips, accessible names, native keyboard behavior and clear disabled
  states; preserve current permissions, field validity and optimistic revisions.
- [x] Verify private image admission/storage/transport, rejection and scoped access,
  stale saves, retained history, action behavior, localization and actual desktop/
  mobile rendering. Document outcomes and commit validated increments locally.

Reuse Accepted ADR-0032/0037 and the existing scoped private-reference adapter,
serialized Locator management transaction and immutable scene save. No deployment,
remote publication, plant data rewrite or stage/master promotion is authorized.
IOP-253 is integrated locally into develop; its remote publication remains separate.

[Evidence](../completed/IOP-254-locator-reference-tools-plan.md).
[Develop integration](../completed/IOP-254-develop-integration-plan.md).
