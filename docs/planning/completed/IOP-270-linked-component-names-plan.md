# IOP-270 — Linked component naming execution

Status: Completed on 2026-12-07; published through develop on 2026-12-08.
Authorized by the owner's 2026-12-07 correction request.
Branch: `fix/IOP-270-linked-component-names`, created from clean `develop` at `9fb47c6`.
[Scope](../items/IOP-270-linked-component-names.md).

## Changes and steps

1. Update Locator's pure placement rule to compare existing component/asset links:
   permit retained legacy conflicts while rejecting any new conflicting assignment.
   Both application and PostgreSQL adapter continue using the same rule and lock.
2. Update `LocatorWorkspace` to copy the selected/confirmed asset name once on
   linking; ordinary label editing retains the canonical link and source mapping.
3. Extend API use-case and browser editor/e2e regressions for retained duplicate
   names, new duplicate rejection, successful confirmation, cancellation, manual
   rename and scene save/reload. Synchronize `docs/development/asset-locator.md`.

Expected files: API Locator domain placement rule and tests; web Locator workspace,
editor/browser tests; operator guide, item, backlog and this plan. Read dependency
contexts IOP-206/219/263/268/269 are English; no story translation is required.

## Validation and evidence

- `npm.cmd test --workspace @iop/api`: 63 suites / 639 tests passed, including
  cross-scene and same-scene legacy renames, rejection of additional/replacement
  links, removal/relink protection, immutable history, adapter writes and boundaries.
- `npm.cmd test --workspace @iop/web`: 82 suites / 594 tests passed, including
  choosing a registered human-readable name distinct from its code, later rename,
  unlink behavior, registration cancellation/failure and localization guards.
  The focused Locator run also passed 17 suites / 183 tests.
- `npm.cmd run build` and `npm.cmd run typecheck`: API/web/database compilation
  passed, including all four design guard tests. Existing bundle-size advisory remains.
- Six Playwright journeys passed at 1440px English/light and 390px German/dark:
  registered-code/name choice, reported source confirmation and alias retention,
  failed registration/retry, draft duplicate filtering, rename and scene save/reload.
  Renaming a source-linked component makes no additional Assets save and preserves
  its exact aliases. No unexpected requests/page errors or horizontal overflow.
  Two final registration journeys also passed after bringing the label into view
  for screenshots. Inspected desktop and narrow German/dark renamed-label captures
  under ignored `apps/web/test-results/IOP-270/`; controls remain legible and bounded.
  Runner configuration is ignored at `apps/web/tmp/IOP-270-playwright.config.ts`.
- Browser contract matches the API artifact. All 283 relative Markdown links in
  changed documentation resolve; IDs/statuses agree and `git diff --check` passes.
  Bounded secret hygiene passes for all ten changed/new files; the existing index
  scan also passes for 1,743 files.

Both scene-write paths retain the same pure rule and existing management lock;
there is no persistence schema or transaction implementation change. Existing
conflicts are permitted only for retained component/asset assignments, and remain
reviewable/omitted from spatial metrics. No private/hosted records were changed.
Real PostgreSQL concurrency was not rerun; IOP-268's existing pending validation
remains open and this correction does not claim to resolve it.

## Closure

Acceptance is verified and item/backlog/operator guidance are synchronized. The
finished plan is archived. The owner authorized develop/origin publication on
2026-12-08; [Git publication](IOP-270-publication-plan.md) is verified. The subsequent
[draft-registration follow-up](../active/IOP-270-draft-registration-plan.md) retains
its own pending PostgreSQL validation; publication does not close the parent item.
