# IOP-273 PostgreSQL validation

Status: Blocked by missing local container runtime.
Branch: `fix/IOP-273-locator-continuity`.

The [implementation/data slice](../completed/IOP-273-locator-continuity-plan.md)
is complete. The [item](../items/IOP-273-locator-continuity.md) remains open only
for disposable PostgreSQL evidence; this does not close IOP-268 or IOP-270.

When a compatible runtime is available, build the API/database tooling and run
`asset-locator.spec.cjs` through the database Jest configuration. Verify the new
linked-type correction regression alongside transaction rollback, current grants,
placement uniqueness and immutable history. Record actual results, synchronize
item/backlog and move this plan to completed. Do not modify installed equipment
or publish/deploy merely to run this check.
