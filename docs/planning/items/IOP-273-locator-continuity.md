# IOP-273 — Balanced Locator controls, retained navigation and asset classification

Status: In progress; implementation and installed registry/catalog completed,
disposable PostgreSQL validation pending.
Owner request: 2026-12-08.

## Scope and acceptance

- Center the shared 3D camera controls, retaining wrapping and accessible targets.
- Retain Locator scene, camera, selection, filters and unsaved editor state when
  switching workspace sections. Explicit asset navigation and overview/reset
  actions still work; user/profile changes discard the retained workspace.
- Saving a linked component updates its registered asset type from the selected
  catalog definition or geometry, atomically with registration and placement.
  Later classification corrections remain possible without replacing identity.
- Complete missing equipment-class definitions from the owner-supplied electrical
  layout manual as scoped catalog data; infer only supported code classifications,
  preserving explicit corrections and physical verification status.
- Validate API use cases, navigation/state regression, responsive rendering,
  architecture/design guards and documentation consistency; commit locally.

Reuse Accepted ADR-0032/0037 and the catalog and transaction patterns in
[IOP-251](IOP-251-locator-component-categories.md) and
[IOP-270](IOP-270-linked-component-names.md). Source terminology stays in scoped
configuration/integration adapters. The owner authorized merging the story into
develop and publishing both refs to origin on 2026-12-08, without waiting for
GitHub Actions. [Publication execution](../active/IOP-273-publication-plan.md).

[Completed implementation and data execution](../completed/IOP-273-locator-continuity-plan.md).

The installed development registry now includes all 8,283 distinct reported codes:
2,631 missing identities were created unverified, and 4,881 supported blank types
were filled. Existing metadata and explicit types were preserved. The 31 manual
definitions are available alongside the 124 retained catalog types. Unknown types
remain editable review input. Code changes are validated locally; approved Git
publication is in progress. CI/deployment results are not part of this verification.

API, web and desktop/mobile browser regressions pass. The new PostgreSQL regression
is implemented but cannot start without a container runtime; this remaining
[validation slice](../active/IOP-273-postgresql-validation-plan.md) keeps the item open.
