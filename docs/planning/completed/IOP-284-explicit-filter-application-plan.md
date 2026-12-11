# IOP-284 — Execution plan

Status: Completed; included in the owner-approved develop/origin publication. Owner request: 2026-12-11.
Item: [IOP-284](../items/IOP-284-explicit-filter-application.md).
Branch: `fix/IOP-284-explicit-filter-application`, based on `develop` at `111e632`.
First story of the authorized filter/date batch; IOP-285 will branch from its
validated head. Read dependency stories are already English; no translations.

## Changes and steps

1. Update the analysis React `ReportFilters` adapter to separate date drafts from
   optional dimension suggestions. Make Apply independent of preview status.
2. Reuse the domain ancestor-completion rule through a framework-free application
   use case on explicit submission. Protect against stale responses and retries.
3. Update relevant component/browser tests and German localization.

Expected files: analysis application/React adapters, report-filter tests and
browser journeys, localization, this item/plan and backlog. No server changes.

## Validation and evidence

Run focused tests, web build (including design guard), architecture checks,
relevant Playwright journeys, and API `npm test`. Verify month edits send no
preview requests, Apply remains available during suggestion loading/failure,
only current submissions apply, and criteria survive retries.

## Closure

Record results, synchronize the item/backlog, move this plan to completed/ and
create a local logical commit. Publication requires the owner's approval.

## Results

- Web report-filter tests: 12 passed; web production build and all four design guards passed.
- API `npm test`: 64 suites / 660 tests passed, including architecture checks.
- Playwright ancestor journeys: both desktop/light and mobile/dark scenarios passed;
  captures inspected. Windows server teardown remained running after test completion.
- Date edits are local. Dimension suggestions remain optional and nonblocking;
  explicit submission validates ancestors and preserves drafts on failure.
- No API/schema changes or new architectural patterns. All read story contexts were English.

Publication approved by the owner on 2026-12-11; see the [stack publication record](IOP-285-stack-publication-plan.md).
