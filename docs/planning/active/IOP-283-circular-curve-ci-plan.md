# IOP-283 — Circular curve CI correction

Status: In progress.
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
