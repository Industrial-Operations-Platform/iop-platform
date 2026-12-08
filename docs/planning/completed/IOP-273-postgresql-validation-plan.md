# IOP-273 PostgreSQL validation

Status: Completed; actual PostgreSQL suite passed in GitHub Actions on 2026-12-08.
Branch: `fix/IOP-273-locator-continuity`.

The [implementation/data slice](../completed/IOP-273-locator-continuity-plan.md)
is complete. Local execution was blocked by the missing container runtime; the
previously unavailable evidence is now present in the failed overall CI run.
This closes only IOP-273's PostgreSQL slice, not IOP-268 or IOP-270.

Validation scope: build the API/database tooling and run `asset-locator.spec.cjs`
through the database Jest configuration. Verify linked-type correction alongside
transaction rollback, current grants, placement uniqueness and immutable history.
No installed equipment changes or deployment are needed for this check.

## Observed evidence

On implementation merge `a4baa1161ddf283a69751c3366f733a6c1baead4`,
[run 48005803044, local-platform job](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/48005803044/job/147271772919)
passed all 32 database suites / 351 tests. The log explicitly records
`PASS infra/database/test/asset-locator.spec.cjs (7.819 s)`, including the
registered-type correction regression, placement constraints, transaction rollback
and retained history. The overall run failed later on three outdated browser
navigation expectations; that failure does not invalidate the completed database
suite. No rerun, installed database mutation or deployment was needed to establish
this evidence. The [CI correction](IOP-273-ci-navigation-plan.md) handles
the remaining browser expectations.
