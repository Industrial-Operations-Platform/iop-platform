# IOP-286 — Execution plan

Status: Completed; owner-approved publication and deployment retry. Authorized by the owner's request to fix the failed Actions
deployment on 2026-12-11. [Scope](../items/IOP-286-date-summary-ci.md).
Branch: `fix/IOP-286-date-summary-ci`, based on `develop` at `92bac82`.

## Changes and steps

1. Read failed run 48776956981/job 149955383928 and reproduce its five browser
   assertion failures against the existing production build before test edits.
2. Update `apps/web/e2e/analysis-drilldown.spec.ts` and
   `apps/web/e2e/equipment-quick-access.spec.ts` to expect localized month names,
   independently of production summary helpers. Keep exact ISO payload assertions
   and all behavioral assertions intact. No product/runtime changes planned.
3. Verify the corrected five scenarios and full 206-scenario Chromium suite;
   run API npm test and check the production build/design guard. Use isolated test
   fixtures only. Existing CI validates unchanged unit/database/contract layers.
4. Record evidence, synchronize item/backlog, move the plan to completed/ and
   commit locally. Ask before merging and pushing this newly named review branch.
   Publication approval must also identify the existing manual workflow input
   `deploy=true`: under IOP-225, test-only pushes validate but do not independently
   deploy the runtime that was skipped in the failed run. Preserve that policy.

Expected additional files: this item/plan, backlog and ignored local validation
logs/captures. No new ADR: established presentation/test boundaries remain intact.
Read dependency contexts IOP-225/283/285 are English; no translation-only changes.

## Evidence

GitHub shows validation failure and Railway skipped. The five errors are exact
text mismatches (ISO month labels versus localized month/year labels), not request
payload or plant-data failures. Full validation will verify behavior after those
first failing assertions rather than assuming the remaining steps pass.

Validation environment: use native Windows Chromium. WSL's Docker shim reports
integration unavailable; no Docker/Desktop settings or real services are changed.
The initial sandboxed full run could not write legacy absolute temporary
screenshots in two unrelated administration scenarios. The same complete suite passed with the required filesystem permission; those
unrelated tests were not modified.

The five reported failures were reproduced locally before the two assertion edits;
all five corrected journeys then passed, including English/German, desktop/mobile,
exact ISO payloads and cached restoration. Inspected both localized equipment
dialog captures. Web production build/TypeScript and all four design guards passed;
API npm test passed 64 suites / 660 tests. The complete Chromium rerun passed all 206 scenarios in 11.0 minutes (exit 0).
Evidence remains ignored under `.railway/IOP-286/`.

## Final validation and closure

- Reproduced all five original failures before edits; all five corrected scenarios
  and the full 206-scenario suite now pass. Exact ISO payload, retained filter,
  caching, identity and viewport assertions remain unchanged.
- Runtime, application source, workflow and build inputs match develop at 92bac82.
  The correction changes exactly two existing display assertions and planning docs.
- Repository secret guard passed for 1,819 indexed files. Documentation links,
  IDs/statuses and Git whitespace checked; read dependency stories were English.
- Existing successful CI unit/database/contract evidence at 92bac82 remains valid
  for unchanged layers. No hosted run or deployment was triggered during local validation.
- The existing IOP-225 policy classifies this fix as validation-only. The owner
  approved integrating fix/IOP-286-date-summary-ci into develop, publishing both
  refs to origin and dispatching validation.yml on develop with deploy=true.
  See the [publication record](IOP-286-publication-plan.md); no new Actions result
  or successful deployment is inferred from publication or dispatch.
