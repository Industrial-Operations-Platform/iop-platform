# IOP-257 — Equipment actions and chart-first family navigation

Status: Completed locally on 2026-12-05. Owner refinement: 2026-12-05.
Branch: `feature/IOP-257-analysis-spatial-view`, continuing the clean, unmerged
story branch originally created from `develop`. Publication remains unapproved.
[Scope](../items/IOP-257-analysis-spatial-view.md) and
[previous presentation](../completed/IOP-257-analysis-presentation-plan.md).

## Changes and steps

1. Add an Analysis-owned, framework-free inspection selection transition. Retain
   the complete general selection separately from the selected equipment's period.
2. Chart and contribution-row clicks open a shared dialog offering individual
   analysis or location in the 3D model. Cancel preserves the current view. Locating
   keeps the general filters and opens/focuses the optional model; analysis opens
   the individual report. Retain the original view mode and family period focus
   for an explicit Back to general analysis action within the workspace. Clear the
   previous report before these transitions so returning in combined mode cannot
   briefly load the individual equipment's model with the general filters.
3. Collapse Place and component summaries and Individual equipment contributions
   by default. Place the combined family trend directly after the Pareto charts,
   keeping supporting details below. Preserve their data and manual expansion
   across period loads; retain table scrolling within the mobile data pane.
4. Update analysis application/React adapters, English/German resources, affected
   tests, operator documentation and story status. Reuse shared Dialog/Disclosure,
   existing report caching and the host render port under Accepted ADR-0032/0037.
   No API, schema, permission, source mapping or physical placement changes.

## Validation

Verify selection preservation and invalid equipment in application tests. Cover
dialog/cancel/analysis/location decisions, exact general-return context (equipment,
filters, months and inspected day/month), default collapsed details and chart order.
Run relevant web tests/build, localization/design/architecture/contract checks and
actual English/German desktop/mobile journeys. Inspect screenshots and ensure no
unexpected Locator writes or page overflow. Check documentation links/statuses and
Git whitespace; commit locally after validation. The initial PostgreSQL runtime
limitation remains unchanged by this frontend-only increment.

## Evidence and closure

- Full web suite: 75 suites / 524 tests passed. Final focused family disclosure
  checks passed all five tests after retaining expansion across period loads.
  Application tests preserve the complete original selection and reject foreign
  equipment; presentation tests distinguish requested actions from actual model
  focus. Web build/design, localization, 26 architecture checks and contract
  consistency passed. Existing bundle-size notices remain advisory.
- Final browser runs passed eight spatial/family/designation scenarios plus four
  saved-search scenarios at 320–1440px in English/light and German/dark. Actual
  Pareto clicks open the choice dialog without analytical or Locator reads before
  confirmation. Cancel preserves the current view; location keeps the family;
  individual analysis returns to the full selection, previous mode and inspected
  day. Both detail sections start closed, preserve explicit expansion during period
  changes and stay below the combined trend. Saved 53-equipment sets remain valid.
  No page errors, Locator writes or document overflow occurred.
- Desktop/mobile dialog and family screenshots were inspected. Data-pane tracks
  use a zero minimum so opened detail tables scroll within their available width.
  Clear the prior report before returning in combined mode to avoid a transient
  individual-model lookup. The model's local camera/heat presentation is newly
  initialized when returning from individual analysis; report context is restored.
- Reused ignored synthetic preview configuration; stopped only the two test
  servers created for this increment. No private plant data or backend changed.
  Updated the item, backlog and operator guide and moved this plan to completed.
  Documentation links/statuses, whitespace and indexed secret hygiene are checked
  before the local commit. Publication still requires approval for merging the
  story into `develop` and pushing both refs to `origin`.
