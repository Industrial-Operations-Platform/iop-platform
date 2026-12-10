# IOP-282 — BJ full angle range execution

Status: Completed; integrated into develop and published to origin.
Branch: `feature/IOP-282-bj-full-angle-range`, from develop `c2c1c0f`.
[Scope](../items/IOP-282-bj-full-angle-range.md).

1. Extend API domain/DTO and web domain/editor validation to inclusive 0–90.
   Make endpoint rendering explicit: finite bounded limit at 0, zero oblique run
   at 90. Reuse existing application/domain/React/Three responsibilities.
2. Regenerate OpenAPI/browser bindings; update localized errors, focused API/web
   and endpoint browser tests, canonical operator/model documentation.
3. Run API tests, relevant web tests, production builds/design/architecture guards
   and contract checks; inspect desktop/mobile captures. Check documentation links
   and statuses, close the item/plan and commit locally before requesting publication.

Expected files: Locator API domain/DTO/contracts and tests; web junction
domain/editor, localization, focused tests/e2e; operator/data-model and planning
records. Read dependency stories IOP-276/279 are English; no translations required.

## Validation and evidence (2026-12-10)

- API: 64 suites / 660 tests passed, including both endpoints, fractional admission,
  out-of-range rejection, save/reload and immutable endpoint revisions. The full
  run includes existing hexagonal boundary guards.
- Web junction/localization: 2 suites / 19 tests passed. Endpoint/near-endpoint
  geometry at 0/.001/89.999/90 is finite, bounded, mirrored and pickable. Invalid
  drafts block saving; both endpoints and fractional values are accepted.
- Production API/web builds, TypeScript, 4 shared design guards and generated
  OpenAPI/browser contract check passed. Existing Vite bundle-size and Three.js
  CommonJS advisories remain.
- Playwright: 2 journeys passed (7.0s), English/light desktop at 0 degrees and
  German/dark 390px mobile at 90 degrees. Verified invalid bounds, endpoint
  save/reload, retained count/side and no horizontal overflow. Inspected captures
  under ignored `.railway/IOP-282/browser-results/`; synthetic HTTP fixtures use
  the real production UI/WebGL renderer. Temporary port 4282 preview stopped.
- Review: existing domain/application/editor/renderer boundaries are retained;
  no migration, private scene mutation or unrelated changes. Explicit endpoint
  handling avoids division by zero and floating residue at 90 degrees. Zero
  retains the existing bounded schematic limiting shape, documented in the guide.
- Documentation checks resolved 329 local links; item/backlog states agree.
  Staged whitespace and bounded secret checks passed for all 14 changed files.

Implementation: `c2a6ca7`. The owner approved publication conditional on correcting
develop's circular-curve browser regression. [IOP-283](IOP-283-circular-curve-ci-plan.md)
records the successful combined full validation and
[single stack publication](IOP-283-stack-publication-plan.md).
