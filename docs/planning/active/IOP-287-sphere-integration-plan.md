# IOP-287 — Integrate and publish sensor activity spheres

Status: In progress. The owner explicitly requested publishing the sphere feature
with the accumulated functions and verifying all tests on 2026-12-12.
Branch: `feature/IOP-287-sphere-integration`, based on develop `441f3d4`.
Source: `feature/IOP-286-sensor-activity-spheres` at `c90599c`, based on `111e632`.

## Scope and steps

1. Import the existing sphere story without losing the published IOP-284/285 date
   and filter changes or the IOP-286 CI correction. Preserve the original source
   branch and feature commit; merge it into this cumulative integration branch.
2. Resolve documentation conflicts and the independently allocated IOP-286 ID:
   retain IOP-286 for the published CI correction and use IOP-287 for spheres.
   Preserve the original story meaning, acceptance and evidence; record the mapping
   and update only sphere references in imported docs/backlog/design/operator guide.
3. Review the combined Locator application, React and Three.js changes and existing
   sphere tests within Accepted ADR-0032/0037 and the shared visual identity.
   Fix any integration-related regression within this scope; no unrelated cleanup.
4. Run the full local CI pipeline: secret guard, typecheck, script/API/web/database
   tests, production builds, browser contract and complete Chromium journeys.
   Exercise real PostgreSQL in disposable test containers. Build all four CI images
   and run the synthetic Railway image check when the test runtime is available.
   Inspect desktop/mobile sphere captures and confirm both date and sphere modes.
5. Record evidence, synchronize statuses and archive this plan. Commit logical
   changes, merge the validated cumulative branch into develop and atomically push
   the source sphere branch, integration branch and develop to origin. The owner's
   current request authorizes this publication; do not ask again. Finish clean on
   synchronized develop, verify remote refs directly and do not poll Actions.

Expected files: imported sphere implementation/tests/docs, sphere item/evidence
renamed to IOP-287, this plan and backlog. No new API/schema, architectural pattern
or feature beyond the already implemented spheres. Existing unrelated worktrees
remain untouched. All read dependency story contexts are already English.

## Validation and evidence

The primary checkout and source sphere worktree were clean. Remote develop equals
local develop `441f3d4`; the source sphere branch is not published. Docker was
stopped; start the installed runtime for isolated complete CI validation without
changing its configuration or operating real project services.
