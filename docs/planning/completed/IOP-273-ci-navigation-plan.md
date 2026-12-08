# IOP-273 CI navigation correction

Status: Completed local correction; publication approved and underway.
Branch: `fix/IOP-273-ci-navigation`, from clean develop
`af82373`. Owner request: correct the reported GitHub Actions failure.

## Scope and diagnosis

[Run 48005803044](https://github.com/Industrial-Operations-Platform/iop-platform/actions/runs/48005803044)
failed at `local-platform / Validate complete local platform`: three viewport/locale
variants of the older Locator return-navigation browser test still expect the
sidebar to reset the overview. IOP-273 intentionally preserves the current scene.
The run passed API/web checks and all 32 PostgreSQL suites / 351 tests, including
`asset-locator.spec.cjs`. The later documentation-only green run skipped runtime
validation and does not establish that the original browser failure was fixed.

## Files, steps and validation

1. Reproduce the affected browser test against the unchanged application build.
2. Update only `apps/web/e2e/locator-resources.spec.ts`: assert sidebar scene
   retention and continued filtered return, while keeping explicit All scenes
   reset assertions. Preserve all three existing role/viewport/locale variants.
3. Record the superseding navigation requirement in the IOP-245 context. Close the
   IOP-273 PostgreSQL validation plan using the actual CI evidence; update the item
   and backlog when the corrected browser checks pass. Synchronize the completed
   implementation record's PostgreSQL-plan link after archiving that plan.
4. Run the failed variants, current unsaved-state regression and the Locator browser
   suite. Check TypeScript, links, status consistency, whitespace and secret hygiene.
5. Archive completed plans and create a local English commit. Publication requires
   the owner's approval under the existing workflow; do not change deployment or
   weaken/skip CI checks.

No production behavior, workflow filters, module boundaries or installed data
changes are needed. Locator owns the test expectations; the existing application
and authorization boundaries remain unchanged. Private logs/configuration and
synthetic browser evidence stay outside Git. All read story contexts are English.

## Results

- Reproduced the desktop failure before editing: the previous expectation could
  not find Source group because the intended current scene remained open.
- Updated the shared scenario for all three existing role/viewport/locale variants.
  It now checks the retained Packing scene, filtered Back to overview and explicit
  All scenes reset. The existing unsaved filtered-editor regressions are retained.
- Focused reproduction/correction run: all 5 scenarios pass. Complete Locator
  browser suite: all 53 tests pass in 4.6 minutes. Web TypeScript check passes.
  Application sources and CI/deployment configuration are unchanged, so passing
  API/database suites from the exact implementation run need no local repetition.
- Archived the PostgreSQL plan with the observed 32-suite / 351-test CI evidence.
  Only IOP-273's validation state changes; neighboring stories remain untouched.
- Documentation links/statuses, whitespace and bounded staged secret hygiene are
  checked before commit. Private failure logs and browser configuration/evidence
  remain ignored. The failed GitHub run is historical; no new remote CI or delivery
  success is claimed before publishing and observing a new run.

The owner approved publishing the correction story and its develop merge on
2026-12-08. [Publication execution](../active/IOP-273-ci-publication-plan.md).
