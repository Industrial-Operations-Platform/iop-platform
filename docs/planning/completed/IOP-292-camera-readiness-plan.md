# IOP-292 — Execution and publication record

Status: Completed implementation and publication preparation. Owner explicitly
requested finishing and publishing the fix to GitHub on 2026-12-12.
Branch: `fix/IOP-292-camera-readiness`, from `develop` at `6904a22`.
[Scope](../items/IOP-292-camera-readiness.md).

## Changes

Asset Locator's React adapters own renderer readiness. Camera/base controls are
disabled until the concrete renderer is initialized; hidden/context-lost viewers
cannot accept commands. Renderer creation/cleanup uses layout effects so a scene
commit cannot expose enabled controls before passive cleanup disposes the old
renderer. Existing pose retention, selection, errors and ownership remain.

Changed SceneViewport.tsx, PlantOverview.tsx, locator-view-state.spec.tsx and the
two affected browser files. Three new unit regressions cover initial readiness,
suspension/return and base redraw. Browser journeys verify applied front/bottom
presets before strict pixel/floor assertions. No tolerance changes, artificial
delays, automatic retries, API/schema or architectural boundary changes.

## Validation and evidence

- Failed run 194 passed scripts, 660 API tests, web and PostgreSQL validation;
  202 browser journeys passed. Reuse its successful evidence for unchanged layers.
- Exact-revision Linux reproduction matched both analytical failures and their
  RGB values. The editor race is intermittent; all three new unit regressions
  fail deterministically before the fix. They pass with the correction.
- An initial readiness flag passed focused tests but still exposed the passive
  cleanup window in the full run. Layout effects close that window; no failing
  expectation was weakened. The superseded run was stopped with evidence retained.
- Final Linux Node 24.21.0/npm 10.9.2/Chromium validation: typecheck, production
  build, four design guards, all 88 web suites / 710 tests and all 206 browser
  journeys passed. Full browser run: 8.9 minutes, exit 0. All four affected
  journeys also passed three consecutive executions each (12 passes, 2.2 minutes).
- Inspected desktop/light and mobile/German/dark floor-cut captures. Only the
  five planned code/test files overlay the clean tracked baseline; byte equality
  and SHA-256 hashes are recorded in .railway/IOP-292/final-validation.log.
  Reproduction, repeated runs and captures remain in that ignored evidence folder.
- Documentation links, IDs/statuses, whitespace, changed-file secret rules and
  the bounded delta reviewed. Dependency stories are English; no translations.
  Validation uses disposable containers; live platform services/data are untouched.

## Approved publication

Fetch and verify origin, commit the validated correction, merge it into develop
without rewriting history, then atomically push the correction branch and develop
to origin. Verify both remote heads directly and finish clean on synchronized
develop. The session reports commit/merge hashes and direct ref comparison; do not
poll new Actions or claim hosted delivery success from the push.
