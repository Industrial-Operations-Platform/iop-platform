# IOP-285 — Year timeline and flexible analytical dates

Status: Completed; included in the owner-approved develop/origin publication. Owner request of 2026-12-11: put a friendly date selector
above the analytical breakdown, default to the latest month, and support years,
intervals across years and arbitrary individual months.

## Scope and acceptance

- [x] Keep dates visible above the detailed criteria. Show a compact localized
  summary and a bounded, keyboard-accessible year timeline inside the date popover.
- [x] Support a whole available year, an inclusive month range across years and
  individual nonconsecutive months. Mark unavailable months without inventing data.
- [x] Default new analysis to the latest imported month; retain applied dates
  during navigation and retain other draft criteria while editing dates.
- [x] Keep one explicit Apply action for dates and criteria, plus existing reset
  and empty-selection protection. Verify English/German, desktop/mobile and both
  appearances, behavior tests, architecture/design guards and builds.

Depends on [IOP-284](IOP-284-explicit-filter-application.md); extends
[IOP-241](IOP-241-scalable-month-picker.md). Reuses Accepted ADR-0023/0032,
the shared Popover/controls and the existing month-based report contract.
Ranges are inclusive calendar months; only available reporting months are included.
No new persistence, API, architectural pattern or calendar-day filtering.

[Execution plan](../completed/IOP-285-date-timeline-plan.md).

Publication approved by the owner on 2026-12-11; see the [stack publication record](../completed/IOP-285-stack-publication-plan.md).
