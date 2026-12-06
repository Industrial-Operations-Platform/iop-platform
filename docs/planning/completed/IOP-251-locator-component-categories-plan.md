# IOP-251 — Component category organization

Completed; presentation, persistent catalog and multi-belt geometry are published
through origin/develop and deployed to Railway development. The owner resolved
the management preference and authorized publication on 2026-12-06. Full CI,
installed migration and the 124-type import are verified in the
[delivery record](IOP-251-railway-delivery-plan.md).
[Authorized scope](../items/IOP-251-locator-component-categories.md).
Branch: `feature/IOP-251-locator-component-categories`, created from clean integrated
develop `dff5a63` after the approved IOP-250 publication. No unmerged dependency.

## Changes and steps

1. Define a framework-free catalog hierarchy and template metadata within the web
   Locator domain/application. Derive family paths, variants, compatible family
   transitions and family-filter operations from metadata. Preserve existing kind
   identifiers and canonical API validation; no schema/API/geometry change.
2. Compose shared family/variant controls into `ComponentEditor` and the workspace
   add toolbar. Group existing type filters by family with aggregate selection,
   partial-state indication and family isolation. Reuse shared controls/tokens and
   the current scrolling inspector, with English/German presentation labels.
3. Cover catalog completeness/extension and pure transitions/filters, then browser
   add/edit/filter/save journeys on desktop and narrow dark German UI. Run Locator,
   localization/design/architecture checks and web build; inspect actual renders.
4. Update the operator guide and item/backlog, check links/statuses and diff, record
   evidence and commit the baseline. Resolve the pending category-management
   preference before dependent management/persistence work.

## Boundaries and validation

Locator application owns editing/filter transitions; React owns presentation and
selection controls. Use Accepted ADR-0032/0037 and existing component kinds/revisions.
No new architectural pattern, dependency-story translation, private scene changes
or deployment in this implementation slice. Publication is recorded separately;
IOP-219/249 remain independent.

Initial typecheck found an existing IOP-250 browser assertion reading offsetWidth
from an HTMLElement-or-SVGElement locator. Narrow that node before checking its
scrollbar; this test-only correction is necessary for the current web typecheck.

## Baseline evidence and follow-up delivery

- Locator web suite passed: 114 tests in seven suites, including complete/localized
  metadata coverage, additional nested categories, shape-preserving family changes,
  default/fallback variants, partial family selection and actual picker/filter UI.
- All 26 Playwright Locator scenarios passed, including English desktop (1440px)
  and German/dark mobile (390px), family conversion/addition, mixed/isolate filters,
  hidden-selection clearing, retained complete saves, grouped curve identity and
  existing model/metric/reference privacy behavior. Inspected family-picker and
  family-filter captures in ignored `apps/web/test-results/`; the model remains
  visible while category controls and filters wrap inside the scrolling inspector.
- Web production build passed TypeScript, four design guards and Vite. Both
  localization tests and all 26 API architecture-boundary checks passed. Existing
  large-chunk advisory remains. API schemas/storage/rendering are unchanged; full
  API/database tests are not repeated for this presentation-only increment.
- Clean-code review: category data and editing/filter rules remain framework-free;
  React uses shared controls. The same metadata owns paths, names, variants and
  defaults. New metadata categories need no parallel picker/filter switch logic.
  No user scene, registered identity or source classification was rewritten.
- Operator guide and item/backlog synchronized; links/statuses, whitespace and
  staged secret checks verified before the coherent local baseline commit.

This parent plan and item are completed after verified catalog activation.
The owner's 2026-12-06 request explicitly authorizes the persistent type catalog;
see its [implementation evidence](../completed/IOP-251-component-type-catalog-plan.md).
The explicitly requested configurable MB geometry is recorded in the
[multi-belt slice](../completed/IOP-251-multi-belt-component-plan.md).
The presentation baseline remains published to origin/develop. The follow-up branch
is `feature/IOP-251-component-type-catalog`; its owner-approved integration and
remote publication are verified in the
[catalog publication record](../completed/IOP-251-catalog-publication-plan.md).

The owner's additional foldable-tool request is completed separately on this same
branch; see its [execution evidence](../completed/IOP-251-foldable-tools-plan.md).
The later catalog request resolves the former management preference. Both completed
presentation increments have verified
[publication evidence](../completed/IOP-251-publication-plan.md).
