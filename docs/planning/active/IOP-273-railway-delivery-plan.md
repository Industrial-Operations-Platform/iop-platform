# IOP-273 Railway delivery recovery

Status: In progress. Owner request: 2026-12-08, deploy the latest developed
features missing from Railway after failed validation and documentation-only pushes.
Branch: `fix/IOP-273-railway-delivery`, from develop `d13430e`.

## Scope and steps

Use the existing explicit `workflow_dispatch` deployment on develop. The runtime
merge `a4baa11` failed validation; later test/documentation changes do not trigger
automatic Railway publication. Do not bypass validation or change runtime behavior.

1. Inspect the failed CI run and current delivery state.
2. Dispatch Platform validation on develop with `deploy=true`.
3. Observe full validation and Railway delivery. If validation fails, diagnose the
   concrete failure and update this plan before any necessary scoped correction.
4. Verify the deployed revision through the existing delivery evidence and live
   revision endpoint. Preserve installed private data and access configuration.
5. Record evidence here and in the item/backlog, archive the completed plan and
   commit the documentation. Ask before publishing new Git commits.

Files: this plan, `docs/planning/items/IOP-273-locator-continuity.md` and
`docs/planning/backlog.md`. No architecture changes or story translations planned.

Validation: the existing full hosted validation and deployment smoke checks;
exact live revision readback; documentation links, status consistency and
`git diff --check`. The current request explicitly authorizes Railway delivery
and observing its result, beyond the default Git-publication-only convention.

## Test recovery refinement

The owner explicitly requested correcting blocking tests on 2026-12-08. Run #172
failed database setup (90-second Handover hook), followed by late Docker stream
callbacks after suite teardown, and analytical browser error recovery waiting for
a busy refresh control. Reproduce before corrections. Scope may include
`infra/database/test/shift-handover.spec.cjs`,
`infra/database/test/analytical-poc.spec.cjs`, database test setup/configuration,
and the analysis React adapter plus `apps/web/test/workspace-readiness.spec.tsx`
only if a reproduced application race requires it. Existing inward boundaries
and design components remain authoritative; preserve assertions and full CI gates.

## Local validation increment

- Increased only the Handover setup budget from 90 to 180 seconds: container
  startup plus two migration passes must finish before Jest tears down the suite.
  The previous budget was shorter than Testcontainers' default startup budget.
- Added an analysis refresh failure/retry regression; all 15 workspace readiness
  tests pass without changing application behavior or weakening browser assertions.
- Full database/browser integration run with local Docker: 31 suites / 350 tests
  pass; the existing opt-in suite/test remains skipped (32 suites / 351 tests
  discovered). The previously failed analytical browser scenario passes unchanged.
- API: all 64 suites / 648 tests pass. Web production build/design checks pass.
- Manual run [#174](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/48026911853)
  was dispatched on develop `d13430e` with deployment enabled; still in progress.
  Git publication of this stabilization increment requires owner approval. Delivery
  success and a live revision readback remain outstanding.

The owner explicitly approved merging `fix/IOP-273-railway-delivery` into develop,
pushing both branches to origin and completing Railway delivery and documentation
closure on 2026-12-08. Run #174 has passed full hosted platform validation and is
building the containers. The stabilization increment changes tests/documentation
only; the runtime revision being validated already contains all pending features.
