# IOP-285 — Execution plan

Status: Completed; included in the owner-approved develop/origin publication. Authorized by the owner's 2026-12-11 date/filter request.
Item: [IOP-285](../items/IOP-285-date-timeline.md).
Branch: `feature/IOP-285-date-timeline`, based on
`fix/IOP-284-explicit-filter-application` at `feb6332`.
Second story in the authorized batch. No translation-only edits: read dependency
contexts IOP-237/241/284 are already English.

## Changes and steps

1. Extend the shared `MonthMultiPicker` presentation component with localized
   summaries, a bounded year timeline, selection modes and latest-month shortcut.
   Keep date selection rules independent of analysis/transport code.
2. Arrange `ReportFilters` with visible dates and collapsible breakdown criteria
   below, and a single Apply action at the end. Preserve reset and draft state.
3. Verify new-session latest-month behavior; preserve deliberate navigation dates.
4. Update shared CSS, Popover resizing for changing date-mode contents,
   English/German resources, component documentation and visual
   identity contract for the owner-requested presentation. No new palette/fonts.
5. Extend month/filter unit and Playwright scenarios for range/year/specific
   selection, no draft-month requests, keyboard behavior and responsive rendering.
   Update readiness and saved-equipment assertions that consume the shared date summary.

Expected files: shared month control/CSS/README, analysis React adapter/CSS and
application selection if necessary, localization, related unit/browser tests,
design contract, item/plan/backlog. Fix validation failures within these changes.

## Validation and evidence

Run web tests, production build/design guard, browser contract and relevant
Playwright journeys (desktop/mobile, English/German, light/dark). Inspect generated
captures. API suite passed in the preceding story; rerun if API changes become
necessary. Check documentation links, IDs/statuses and each incremental Git delta.

## Closure

Complete acceptance/evidence, move plan to completed/ and commit locally. Ask once
to publish both named story branches and develop atomically to origin.

## Results

- Web suite: 87 suites / 677 tests passed. Initial full-suite failures were two
  assertions expecting old date text; both were updated and the full suite rerun.
- Web production build, TypeScript and four shared design guards passed; browser
  contract check passed. API/architecture suite in the preceding story: 64 suites /
  660 tests passed. No API changes required another API run.
- Nine Playwright scenarios passed: ancestor completion at desktop/mobile,
  month comparison/reset at desktop/mobile in both appearances, and 36-month
  cross-year selection at 1440/375/320px in English/light and German/dark.
  All three year-picker scenarios were extended and rerun successfully to verify
  actual applied year/range requests, retained equipment and latest-month defaults.
- Browser assertions verify no report requests while editing dates, inclusive
  cross-year payloads, twelve-month year payloads, nonconsecutive selections,
  empty-selection protection, Escape/focus return and viewport bounds.
- Inspected desktop and mobile form, individual-month, whole-year and range
  captures in ignored apps/web/test-results/month-picker-years-* directories.
  Dates are above the breakdown and Apply is below all conditions. Windows test
  servers were stopped after completed scenarios because teardown otherwise
  remained running; every runner subsequently exited successfully.
- New-session latest-month behavior already existed through the executive initial
  selection; browser evidence confirms detail navigation retains it. No application
  default change was necessary. Existing deliberate navigation dates stay intact.
- Component ownership, transport boundaries and shared identity reviewed; no new
  architectural pattern, API/schema change or project-language translation needed.
- Documentation links, item IDs/statuses and both incremental branch diffs checked.

The owner approved integration and publication of both story branches and develop on 2026-12-11. See the [stack publication record](IOP-285-stack-publication-plan.md).
