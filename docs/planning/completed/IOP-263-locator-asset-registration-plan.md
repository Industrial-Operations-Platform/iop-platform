# IOP-263 — Confirmed registration from Locator

Status: Completed and published through develop. Remote runtime validation is in
progress at [publication closure](IOP-263-publication-plan.md).
[Authorized scope](../items/IOP-263-locator-asset-registration.md).
Branch `feature/IOP-263-locator-asset-registration` starts from develop `ca81663` in
an isolated ignored worktree. The original worktree's unrelated IOP-262 publication
edit is preserved. Read dependency contexts are already English.

## Changes and steps

1. Add an Assets application operation constructing an unverified manual identity
   through the existing save port and caller-retained request key. No inferred
   source aliases or backend permission changes.
2. Declare the narrow registration callback in Locator's application boundary and
   inject it at the host composition root. Supply the selected component's English
   geometry type and scene location without cross-feature adapter dependencies.
3. Extend `AssetLinkPicker` with successful-empty-result gating and a shared Dialog
   showing the exact code, immediate registry persistence and separate scene save.
   Keep a stable retry request, prevent duplicate submits and ignore unmounted
   completions. Link only a successful returned identity; retain errors/current link.
4. Add German resources, focused application/React/browser checks, and update
   `docs/development/asset-locator.md`, item and backlog with evidence.

Expected files: Assets application; Locator application, picker and workspace;
host `WorkspaceApp`; localization resources; relevant web unit/e2e tests; this plan,
item, backlog and Locator guide. Reuse existing shared controls and identity.

## Validation and evidence

- `npm.cmd run build --workspace @iop/web`: passed TypeScript, all four design
  guards and production Vite build. Existing large-chunk advisory remains.
- `npm.cmd test --workspace @iop/web`: 79 suites, 561 tests passed, including
  registration, suggestions, use cases, read-only boundaries and localization.
  An independent focused picker run passed all seven tests. Existing Three.js
  CommonJS deprecation and Node VM-module advisories remain.
- `npm.cmd run build --workspace @iop/api` followed by
  `npm.cmd test --workspace @iop/api`: 62 suites, 632 tests passed, including all
  hexagonal boundary checks and existing Assets idempotency/authorization checks.
  The initial test attempt lacked compiled API output; building resolved it.
- Four production-preview Playwright scenarios passed in 15.7 seconds: existing
  suggestions and confirmed registration on desktop English/light and mobile
  German/dark. Registration checks cancellation without a write, retention of the
  old link on failure, identical-key retry after a simulated committed save with
  an unavailable response, unverified identity/no aliases, explicit scene save,
  unchanged other components and the canonical link after a full page reload.
  No page errors, unexpected fixture requests or horizontal page overflow.
- Inspected confirmation screenshots in both variants and the saved mobile
  inspector. The shared dialog and controls preserve focus containment, readable
  labels and bounded layout. Synthetic captures remain in ignored
  `apps/web/test-results/iop-263/`. No private data was used or changed.

## Closure

Item/backlog and Locator guide are synchronized; the plan is completed. Local
documentation links and matching IDs/statuses were checked. Whitespace and bounded
secret hygiene passed for all 13 changed files (four documentation files).
The original worktree's unrelated edit
remains untouched. No API/schema, architectural pattern or source-alias change.
The implementation slice performed no publication or deployment; the subsequent
owner-approved merge/push and pending remote checks are recorded in the linked
publication plan.
