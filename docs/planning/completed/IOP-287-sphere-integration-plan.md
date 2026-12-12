# IOP-287 — Integrate and publish sensor activity spheres

Status: Completed; owner-approved cumulative publication. The owner explicitly requested publishing the sphere feature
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


## Results

The exact integration commit 01662ab contains source sphere commit c90599c and
published develop 441f3d4. Its complete Linux npm run test:poc exited 0 using
Node 24.21.0 and npm 10.9.2, with disposable PostgreSQL and Chromium.

| Validation | Result |
| --- | --- |
| Script tests | 14 suites / 114 passed |
| API and architecture | 64 suites / 660 passed |
| Web behavior/localization | 88 suites / 684 passed |
| Database configuration | 79 passed |
| Real PostgreSQL integration | 32 suites / 353 passed |
| Complete Chromium journeys | 206 passed, 8.6 minutes |
| Typecheck, builds, four design guards and browser contract | Passed |
| Repository secret guard | Passed, 1,827 indexed files |
| All four CI container images | Built successfully |
| Synthetic Railway image | Migrations, web/API, secure login, password change and non-root runtime passed |

Both sphere journeys passed with the repository's normal configuration (14.4s
and 14.1s), covering frequency/alarm-time modes, picking, selection, percentages,
zero/missing data, camera and fallback in desktop/light and mobile/German/dark.
Inspected the integrated sphere captures and legends. Evidence is ignored under
.railway/IOP-287/: local-validation.log, images.log, image-check.log,
browser-results/ and sphere-preview/.

No runtime/test corrections were necessary after the merge. Sphere application
and renderer code remain identical to c90599c; published date/filter controls and
the existing date-summary CI corrections remain identical to 441f3d4. All original
206 browser scenarios still pass. Only the backlog conflicted; the duplicate story
ID was reconciled by retaining IOP-286 for the published CI correction and mapping
the sphere story to IOP-287 while preserving its original branch/commit evidence.

The primary tree and original source worktree were clean before integration.
Unrelated worktrees were preserved. Validation containers used synthetic data;
the Railway image check removed its own services/network/volume. Documentation
links, IDs/statuses, whitespace and the cumulative branch delta were checked.

## Publication closure

The owner explicitly authorized publishing the sphere source branch, the complete
integration branch and develop. Publish these three refs atomically to origin:

- refs/heads/feature/IOP-286-sensor-activity-spheres (original c90599c)
- refs/heads/feature/IOP-287-sphere-integration (complete reviewed integration)
- refs/heads/develop (final cumulative merge)

The final closure changes documentation only. Verify the merged tree against the
integration branch, remote heads directly and clean synchronized develop. Report
the resulting merge hash in the session; do not wait for or infer Actions or
hosted deployment success.
