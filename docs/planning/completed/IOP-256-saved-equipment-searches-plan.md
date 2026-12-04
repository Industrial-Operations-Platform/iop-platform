# IOP-256 — Execution evidence

Status: Completed implementation and validation. The owner explicitly approved
publication to remote develop on 2026-12-04, including the offered story-first
CI gate, merge into develop and push of both refs to origin.
Scope: [permanent item](../items/IOP-256-saved-equipment-searches.md).
Story: `feature/IOP-256-saved-equipment-searches`, created from develop `a9d0879`.

## Implementation

- Fixed the mismatch between the 100-equipment picker and the report validator's
  50-value limit. Equipment admits 100 codes; other dimensions remain limited to
  50 and the combined budget remains 200. Checks cover 50/51/53/100 admitted codes,
  101 rejected codes and unchanged other budgets.
- Added OIP-owned saved-set use cases, a narrow repository port and PostgreSQL
  persistence. Every operation checks current `analytics.read`, binds the actor
  and organization/site/source, and retains forced actor/site RLS. Creation
  serializes personal capacity/name admission; removal retains a tombstone.
  Runtime grants permit only explicit read/create columns and removal updates.
  Strict provisioning and offline migration registries recognize the new revision.
- Added injected browser use cases/HTTP adapters and accessible Find equipment
  controls to name, filter, load and remove personal searches. Loading changes the
  draft until explicit Open analysis; current reporting months remain selected.
  Errors preserve the draft and removal asks for confirmation. Searches retain
  exact sets rather than live prefixes or cached reports. Limits: 50 personal
  names, 80 characters/name, 2–100 distinct codes at one location, 20,000 JSON
  characters/request. English defaults and German resources are included.
- Updated OpenAPI/generated browser bindings, API/product guidance, and focused
  domain, use-case, transport, PostgreSQL and browser coverage. Existing ADR-0032
  boundaries and scoped transaction/RLS patterns apply; no new architecture or
  private-data mutation was introduced.

## Validation

Local checks passed: API build/607 tests, 86 focused web tests, 29 browser
scenarios plus four repeated saved-search scenarios after visual alignment;
production web build/typecheck/design, contract generation/check, 79 database
configuration/inventory tests, integration test syntax, whitespace and secret
hygiene (1,649 indexed files). Inspected desktop/mobile `saved-53-sensors.png`
artifacts at 1280px light and 375px dark, with no horizontal overflow. Browser
coverage includes English/German at 1440/1280/375/320px. Task-owned preview/API
processes required explicit shutdown on Windows after assertions; runners exited
zero. The local machine had no container runtime, so real database checks ran in CI.

[Successful full CI run 47401057268](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47401057268)
validated source commit `c7e1029d0f049c0ee535cc83441c08e7f033de1d`:

- 607 API tests, 511 web tests, 344 real PostgreSQL tests and 174 browser scenarios
  passed, alongside script, design, typecheck, contract and secret checks.
- Reporting tests verify 53 sensors across five sections, all matching totals
  beyond the 50-row source-evidence page, the 100-code boundary, retrieval from a
  separate runtime, user/source isolation, forced-RLS user/site/organization
  isolation, retained removal and revoked access. Provisioning tests verify narrow
  column grants and continued rejection of broader privileges.
- All four container builds and the Railway-image check with a disposable
  synthetic private database passed. Manual validation used `deploy: false`;
  its Railway deployment job was skipped.

CI first identified two migration integration omissions: table-level grants and
the missing provisioning inventory ([run 47398076563](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47398076563)),
then the offline maintenance version list ([run 47399407764](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/47399407764)).
Commits `84b62e3` and `c7e1029` correct these under the existing security pattern.

## Publication

The existing workflow runs only on develop. A temporary manual exception for this
exact story ref enabled pre-integration CI (`d69f8c7`); the original guard is
restored in the closure increment. No workflow trigger or deployment policy change
remains in the final diff. The owner-approved destination is origin/develop, with
both develop and the retained story branch published; no history rewrite, branch
deletion or promotion to stage/master is included. Remote tips are verified after
the approved push, and the resulting develop CI is reported separately.
