# IOP-278 local validation follow-up

Status: Completed; corrected and validated locally.
Branch: `feature/IOP-278-conveyor-heights-legs`.
Scope: [IOP-278](../items/IOP-278-conveyor-heights-legs.md), owner-requested local
test verification and missing regression coverage on 2026-12-09.

## Work and files

- Review the existing endpoint/leg tests and CI commands. Add a real PostgreSQL
  round-trip/immutable-history case in `infra/database/test/asset-locator.spec.cjs`.
- Extend the web transport-profile test with invalid endpoint drafts and recovery
  in both metric and schematic editors. Fix only defects these checks expose.
- Run the local platform layers with locked tooling and disposable synthetic data;
  use the existing WSL/Docker tooling where Windows lacks Docker or hangs during
  browser server teardown. Preserve unrelated running services and data.
- Record actual results, limitations and links; commit the coherent validation
  increment. The owner will check GitHub Actions; no polling or deployment.

The Locator domain/application boundaries remain unchanged under ADR-0032/0037.
API, web and database tests own their existing adapters; no new architecture,
migration or additional product requirement is introduced.

## Coverage review and evidence

- Added a PostgreSQL test using the real scoped runtime and store: read-after-save,
  immutable history, preserved profile on legacy/compatible kind changes, explicit
  zero legs, and atomic rejection when body height exceeds retained endpoints.
- Added two editor cases (metric/schematic) for blank, below-body, negative and
  above-maximum heights, recovery and retained leg settings. Focused suite: 28
  tests passed on Windows. The full browser run later exposed the precision
  defect documented below.
- Isolated Linux run uses Node 24.21.0/npm 10.9.2, locked dependencies, Docker
  PostgreSQL 17.6 and Chromium. Read-only source checkout plus the two test changes
  are copied into a disposable container; existing local services remain separate.
  Runner/logs are ignored under `.railway/IOP-278/`.
- `npm run check:secrets`, typechecks, builds/design guards and contract drift
  checks passed. Script tests: 14 suites/114 tests; API: 64/654; web: 85/647;
  early database configuration tests: 79 passed. Full `npm run test:poc` continues
  through PostgreSQL integration and browser checks before closure.

The first aggregate run passed all 32 PostgreSQL suites/353 tests, then ended
nonzero with 202 browser passes and two failures (desktop/mobile folded tools).
Do not report that aggregate invocation as successful. API/database behavior is
unchanged by the subsequent presentation correction; repeat affected web checks.

## Necessary correction discovered by full browser validation

The existing folded-editor journey leaves Save disabled for a newly added roller
at its minimum surface height. Investigate metric display rounding at the body
height boundary and add a focused regression before correcting the endpoint
editor. This stays within the new transport controls; preserve invalid drafts and
the existing fold/unfold assertions. Rerun affected web/geometry/browser checks.

The focused regression reproduced floating-point minimum rejection: displayed
15 cm is compared with 15.000000000000002 cm. Correct the existing Locator
`MetricLengthField.tsx` adapter to compare bounds at its six-decimal display
precision and return the exact bound when entry rounding crosses it. Include
minimum/maximum edit assertions; keep domain validation strict. This shared field
correction is necessary for the new endpoint controls, not a domain-rule change.

The new minimum-height test failed before the correction and passed afterward.
Added exact-boundary return and unit-switch regressions in
`locator-measurements.spec.tsx`; the two focused suites now pass 47 tests. The
corrected browser runner uses the final source/test overlays verified byte-for-byte
before builds/tests, with separate logs in `.railway/IOP-278/web-validation.log`.

## Final results

| Local layer | Result |
| --- | --- |
| Secrets rules and script tests | Passed; 14 suites / 114 tests |
| API behavior, HTTP and architecture | Passed; 64 suites / 654 tests |
| Database configuration | Passed; 79 tests |
| Real PostgreSQL integration | Passed; 32 suites / 353 tests, including the new transport revision case |
| Corrected web tests | Passed; 85 suites / 651 tests |
| Corrected builds, typecheck, design and contract guards | Passed |
| Previously failing folded-editor browser cases | Both passed; 17.8 seconds |
| Corrected full Chromium suite | All 204 passed; 11.8 minutes, exit 0 |

The first `test:poc` invocation failed in its final browser layer. The affected web
layers were rerun successfully after the fix; unchanged API/PostgreSQL layers
retain their successful results from that invocation. This is verified layered
evidence, not a claim that the first aggregate command succeeded.

No further missing regression case was identified within the story's acceptance.
The correction remains in the React measurement adapter; strict API/domain bounds
and existing invalid-draft fold/unfold assertions are preserved. Test-owned
containers were disposable; existing local services were not modified. GitHub
Actions and hosted deployment verification remain with the owner.
