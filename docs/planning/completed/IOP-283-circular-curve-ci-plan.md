# IOP-283 — Circular curve CI correction

Status: Completed; integrated into develop and published to origin with IOP-282.
Branch: `fix/IOP-283-circular-curve-ci`, based on
`feature/IOP-282-bj-full-angle-range` at `c2a6ca7` under the stacked-batch directive.
[Scope](../items/IOP-283-circular-curve-ci.md).

1. Inspect the existing failed develop Actions job and reproduce the two timed-out
   custom-curve editor journeys against the real production build and HTTP fixtures.
2. Update only stale Length/Width assumptions to circular conversion/angle/radius,
   preserving group/motor, responsive viewport, save/reload and layout checks.
   Expected implementation file: apps/web/e2e/locator-resources.spec.ts.
3. Run corrected journeys and full relevant validation for the combined BJ/fix
   stack. Reuse CI evidence for unchanged layers where applicable; record local
   platform limitations explicitly. No runtime boundary or architecture change.
4. Record results, close items/plans and commit on each story branch as appropriate;
   perform the owner-approved single final publication of both branches and develop.
   Verify remote heads directly; do not poll the new Actions/deployment run.

Expected documentation: IOP-282/283 items/completed plans, backlog and one stack
publication record. No unrelated cleanup. Dependency stories are English.

## Evidence so far

- Read the existing failed Actions run and reproduced both 30-second Length-field
  timeouts locally before edits. Corrected desktop/mobile journeys pass (11.0s).
- Journeys explicitly convert legacy geometry and edit a 3.4m outer radius;
  retain type conversion, custom 6/11/1 group setup, motor selections, inspector
  scrolling, stable canvas, reachable saving, persisted shape/group checks and
  unchanged opposing S-curve. A thinner synthetic barrel retains all three motor
  choices while whole-count fitting grows the final group. Metric comparisons use
  tight numeric tolerance rather than exact floating-point equality.
- Full Linux validation runs in a disposable Node 24.21.0/npm 10.9.2 container
  with synthetic Testcontainers PostgreSQL and Chromium. Its test overlay matches
  the working file exactly (SHA-256
  `23ffdced29224a1b11cdce8d85c170101b3c98b4d395d0ca029d3784fa6988b4`).
- Image builds initially failed reading Windows private-file attributes before
  building. Retry uses a tracked-files-only archive of the BJ parent head in an
  isolated Linux directory, separate image tags and a synthetic Railway check.
  No checkout permissions or real services were changed. Logs remain ignored
  under `.railway/IOP-283/`.

## Final validation

The complete Linux `npm run test:poc` finished with exit 0 on the combined BJ
runtime and exact corrected test overlay. Results:

| Layer | Result |
| --- | --- |
| Script tests | 14 suites / 114 passed |
| API/HTTP/architecture | 64 suites / 660 passed |
| Web behavior/localization | 87 suites / 675 passed |
| Database configuration | 79 passed |
| Real PostgreSQL integration | 32 suites / 353 passed |
| Full Chromium journeys | 206 passed, 8.9 minutes |
| Typecheck, builds, design and browser contract | Passed |
| All four CI container images | Built successfully |
| Synthetic Railway image | Migrations, web/API, secure access, password change and non-root runtime passed |

The synthetic image check needed the existing Compose plugin mounted into its
disposable runner; retry passed and removed its test services/volume. These were
test-environment corrections, not changes to project configuration or real
installations. Runtime image sources are the tracked BJ parent, which is unchanged
by this test-only fix. Logs and captures remain ignored. Inspected both corrected
desktop/mobile editor captures. No additional failures required implementation.

Correction commit: `ad6d4ef`. The owner-approved
[stack publication](IOP-283-stack-publication-plan.md) includes IOP-282 and IOP-283
in one final push; the new hosted CI/deployment outcome is not inferred or polled.
