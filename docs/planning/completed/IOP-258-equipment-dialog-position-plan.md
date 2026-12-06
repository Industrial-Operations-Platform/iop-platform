# IOP-258 — Stable workspace geometry during equipment actions

Status: Completed locally on 2026-12-06. Authorized by the owner's bug report.
Branch: `fix/IOP-258-equipment-dialog-position`, created from clean `develop`.
[Scope and acceptance](../items/IOP-258-equipment-dialog-position.md).

## Changes and steps

1. Reproduce the width change caused by shared Dialog's body scroll lock on a
   tall analytical page with classic scrollbars.
2. Reserve the document scrollbar gutter in `apps/web/src/design/base.css` so
   hiding the scrollbar does not resize the workspace. Ownership stays in the
   shared browser presentation adapter; retain the existing Dialog lifecycle.
3. Add focused browser coverage in `apps/web/e2e/equipment-dialog-position.spec.ts`
   for real chart-triggered modal opening/closing, stable geometry and scroll
   lock. Reuse existing synthetic fixtures. Verify with classic and overlay
   scrollbars and inspect desktop/narrow screenshots in light/dark appearances.
4. Synchronize this plan, the permanent item and backlog; commit the validated
   increment locally. Publication requires the owner's separate approval.

## Validation

Run the focused browser regression against the original and corrected styles;
assert positions and widths of charts, header actions and bottom navigation,
preserved scroll offsets, and absence of horizontal overflow. Exercise Cancel,
Escape and close-button dismissal. Run existing spatial analysis journeys for
individual analysis, return and 3D location. Run web tests/build (including design
guards), architecture checks and documentation link/status/whitespace checks.
Inspect screenshots. No backend implementation changes require API behavior tests.

## Evidence and closure

- Reproduced with the original stylesheet: a real chart click removed a 15px
  classic scrollbar, growing the main content/bottom navigation from 1905px to
  1920px and moving header actions 15px right. The regression failed on these
  geometry differences before the fix and passed after reserving the root gutter.
- Three focused browser scenarios passed at 390/1280/1920px with actual 15px
  classic scrollbars, German/dark and English/light. Main content, both Pareto
  plots, family trend, header actions, navigation and document scroll offsets
  stayed identical through Cancel, Escape and close-button dismissal. Modal
  focus and background scroll locking remained intact; no horizontal document
  overflow or page errors occurred. Desktop/narrow before/open/after screenshots
  were generated under ignored `tmp/iop258/results` and visually inspected.
- Two existing spatial browser journeys passed with default overlay scrollbars
  at 390/1440px, covering individual analysis, return to general context, 3D
  location and view-mode changes. Commands used the ignored fixture-only local
  Playwright configuration in `tmp/iop258`; no API server/private data was used.
- `npm test --workspace @iop/web`: 75 suites / 524 tests passed.
  `npm run build --workspace @iop/web`: passed, including four design guards and
  TypeScript. Existing advisory bundle-size notices remain.
  `npm test --workspace @iop/api -- --testPathPatterns=hexagonal-boundaries`:
  all 26 architecture checks passed. Commands used `npm.cmd` on Windows.
- Shared styles remain independent of feature policy; Dialog's lifecycle and
  analytical actions are unchanged. No story translations were needed. Item
  and backlog now mirror completion; documentation links, IDs and Git whitespace
  were checked before the local commit. The owner subsequently approved merging
  this story into `develop` and pushing both refs to `origin`; see
  [publication evidence](IOP-258-publication-plan.md).
