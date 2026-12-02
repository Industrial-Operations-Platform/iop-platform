# IOP-247 — Focused equipment family analysis

Status: Completed. Authorized by the owner's follow-up requesting combined and
individual family information for a specific day or month.
Branch: `feature/IOP-247-equipment-family-selection`, originally created from
`develop`; continue this unmerged story without mixing another story or promotion.
Scope: [item](../items/IOP-247-equipment-family-selection.md).

## Changes and steps

1. Add framework-free family selection, reporting-period and summary helpers under
   the analysis domain. Reuse exact source scope, imported-day and aggregate-ratio
   rules; share activity calculations with single-equipment analysis.
2. Extend `AnalysisWorkspace` report composition/cache hydration with a report
   grouped by equipment at daily resolution and pinned to the joint revision.
   At most 100 selected codes fit the existing 100-group API bound. Never derive
   complete member totals from the top-ten `series` or paginated source records.
   Reuse current API/authorization/query patterns; no API/schema/ADR change.
3. Add a focused React family view composed from shared controls, cards, tables,
   DateField and trend plot. Inspect all selected months, one selected month or an
   eligible day; load its exact filtered snapshot through the application with
   stale-response/error handling. Show combined totals, all member contributions,
   activity peaks and monthly/daily joint tables; allow equipment drill-down.
4. Route same-location multiple-equipment Daily / monthly selections to that view
   in `Workspace.tsx`. Preserve single detail and other analytical views. Update
   trend zero coverage, scoped CSS, German resources and product documentation.
5. Update/add domain, application/cache, component and responsive browser tests,
   including the existing quick-access journey. Record validation and commit this
   coherent extension locally. Existing read dependency stories are English.

## Validation

Verify full totals despite bounded charts/pages, zero member activity, missing and
excluded dates, nonconsecutive months, weighted ratios, exact daily/month focus,
snapshot consistency, cache reuse, stale requests, failures and individual links.
Run typecheck, `npm.cmd test`, design/architecture/localization guards and affected
Playwright journeys at desktop/light, 375px German/dark and 320px. Inspect rendered
screenshots and overflow. Check documentation links/status and `git diff --check`.
The prior real PostgreSQL gate remains pending Docker-enabled publication CI;
this slice changes no backend query or contract. No merge/push/deployment approved.

## Implementation and evidence

The focused view replaces the generic heatmap/ranking presentation for an explicit
same-location family. It shows five joint metrics, every selected equipment code
with totals and percentage contributions, activity highlights, a joint trend and
monthly/daily tables. Scope controls reuse `CompactSelect` and `DateField`; selecting
a table period inspects it directly, and a member opens its single-equipment view.

The application composes at most one additional equipment-grouped daily report
per snapshot, with the joint revision. Cache hydration reuses that response for
both member totals and daily observations. Complete member groups must reconcile
frequency, seconds and record count with joint totals; partial/foreign/duplicate
groups or a changed revision cannot become fabricated zero equipment activity.

Validation:

- `npm.cmd test` passed: 576 API, 397 web, 78 database configuration and 110 tooling
  tests, with four pre-existing optional tooling tests skipped. Builds, design and
  architecture guards, localization and generated-contract parity passed.
- `npm.cmd run typecheck` passed across API/web/database. Final web build and the
  eight new family domain/component cases passed after layout refinements.
- Family cases verify nonconsecutive months, all 100 members, zero activity,
  weighted ratios/contributions, imported/excluded/missing days, exact month/day
  selection, stale asynchronous responses, retry and revision failures.
  The 16-case application/cache suite verifies pinned complete group composition,
  cache reuse/invalidation and the existing report behavior. All six existing
  single-equipment calculation cases passed after sharing activity calculations.
- Nine Playwright scenarios passed: family detail, quick access and single detail
  at 1440px English/light, 375px German/dark and 320px English/light. The rebuilt
  family suite then passed all three layouts again after visual refinements.
  Synthetic fixtures verify exact joint/member totals for November and one day,
  zero-activity days, excluded Sundays, individual links and preserved quick search.
- Inspected desktop and mobile screenshots of overview and specific-day views.
  Five metrics fit one desktop row; the compact period controls follow the shared
  contract. Contribution columns scroll inside the shared table viewport on narrow
  screens instead of collapsing into individual letters. Browser assertions check
  horizontal scrolling, readable code-column width and absence of page overflow.
- No backend query, persistence, transport contract or architectural pattern
  changed. Real PostgreSQL execution for the earlier lookup bound remains pending
  container-enabled publication CI; Docker is unavailable on this workstation.

The existing Vite bundle-size and Three.js deprecation advisories remain outside
this scope. No remote data, merge, push or deployment was performed.

## Closure

All extended acceptance criteria are met. Final rebuilt family browser checks
passed in all three layouts after reusing the application selection transition for
individual links. Documentation links, IDs/statuses and `git diff --check` passed.
Item/backlog synchronized and plan archived. Commit locally for owner review;
publication of `feature/IOP-247-equipment-family-selection` through `develop` and
both refs to `origin` still requires explicit authorization under ADR-0008.
