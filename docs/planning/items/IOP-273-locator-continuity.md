# IOP-273 — Balanced Locator controls, retained navigation and asset classification

Status: Completed; implementation and test stabilization published through develop
to origin; full hosted validation and Railway application delivery verified.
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
GitHub Actions. [Verified publication](../completed/IOP-273-publication-plan.md).

[Completed implementation and data execution](../completed/IOP-273-locator-continuity-plan.md).

The installed development registry now includes all 8,283 distinct reported codes:
2,631 missing identities were created unverified, and 4,881 supported blank types
were filled. Existing metadata and explicit types were preserved. The 31 manual
definitions are available alongside the 124 retained catalog types. Unknown types
remain editable review input. The code and story branch are published through
develop to origin. CI/deployment results are not part of this verification.

API, web and desktop/mobile browser regressions pass. The previously unavailable
[PostgreSQL validation](../completed/IOP-273-postgresql-validation-plan.md) passed
in GitHub Actions: 32 suites / 351 tests, including the Locator suite.

The owner's subsequent CI failure report identifies three older browser variants
that still expect sidebar navigation to reset Locator, contrary to the current
retention requirement. Those expectations are corrected with retained-scene,
filtered return and explicit reset coverage; all 53 Locator browser tests pass.
The owner approved publishing `fix/IOP-273-ci-navigation` through develop to origin
on 2026-12-08. The correction and develop merge are published to origin.
[Verified correction publication](../completed/IOP-273-ci-publication-plan.md).
No production behavior or CI bypass was needed.
[CI correction evidence](../completed/IOP-273-ci-navigation-plan.md).

The owner requested resolving the remaining blocking tests and delivering all
pending developed features to Railway on 2026-12-08.
[Verified delivery recovery](../completed/IOP-273-railway-delivery-plan.md):
all 351 PostgreSQL tests and 198 browser tests passed in run #174; Railway serves
revision `d13430e`, whose application inputs match the latest develop revision.
