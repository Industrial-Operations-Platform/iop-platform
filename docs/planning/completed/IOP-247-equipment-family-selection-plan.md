# IOP-247 — Equipment family selection execution

Status: Completed. Authorized by the owner's multiple-equipment/prefix request.
Branch: `feature/IOP-247-equipment-family-selection`, created from `develop`.
Scope: [item](../items/IOP-247-equipment-family-selection.md).

## Changes and steps

1. Add framework-free equipment draft helpers and extend the analysis application
   selection transition to a nonempty, same-location set of exact codes. React
   owns only dialog state/presentation; the existing report API owns aggregation.
2. Update `EquipmentSearch.tsx`, its workspace composition, analysis CSS and German
   resources: checkbox selection, explicit open/clear actions, retained selected
   list, literal prefix bulk selection and disambiguating location context.
   The first choice fixes the location until all selections are cleared, avoiding
   cross-products from independent sector/area/code report filters.
3. Increase the existing authorized PostgreSQL lookup bound from 20 to 100
   tuples with an overflow flag. Preserve authorization, literal search, ordering,
   source scope and current-import predicates; keep the API schema unchanged.
4. Update focused unit/browser/database regression expectations and
   `docs/product/analysis-settings.md`; synchronize item/backlog and evidence.
   Read dependency stories are already English; no translation changes required.

## Validation and evidence

- Run selection/application and lookup/component tests; verify exact-prefix
  punctuation, deselection, retained searches, same-code/different-location
  ambiguity, truncation, 100-entry limit and explicit application/cancellation.
- Run web build (including design guard), architecture checks, API `npm test`
  and relevant browser journeys at desktop, 375px German/dark and 320px.
- Inspect generated screenshots; check overflow and single/multiple analysis.
- Attempt relevant real PostgreSQL regression if Docker is available; record
  environment limitations honestly. Check documentation links/status and diff.
- Commit validated changes locally; no merge, push, activation or deployment is
  authorized. Request publication approval only after the result is reviewable.

Implemented the checkbox draft, literal prefix selection and explicit open action.
The existing workspace callback now receives the selected array; no additional
composition change was necessary. Selecting several codes uses existing group
analysis, while selecting one retains the focused equipment view. Native checkbox
keyboard interaction replaces the previous immediate-open suggestion list.

Validation results:

- `npm.cmd test` passed: builds/design guard, contract parity, 576 API tests,
  387 web tests, 78 database configuration tests and 110 tooling tests (four
  existing optional tooling tests skipped). Architecture/localization checks pass.
- `npm.cmd run typecheck` passed, including API, web and database TypeScript.
- Focused equipment tests passed all 12 cases; application workspace tests passed
  all 17 cases. Final frontend build/design checks and equipment cases passed
  after the Escape/long-prefix refinements. The existing Vite size advisory remains.
- Six Playwright scenarios passed for quick access and focused single-equipment
  analysis at 1440px English/light, 375px German/dark and 320px English/light.
  Synthetic API fixtures verify manual keyboard selection, prefix-only selection,
  exact location scope, deselection, explicit application/cancellation, retained
  month gaps and editable report filters. Inspected selection screenshots in all
  three layouts; checkboxes, selected-row accents and wrapped actions are clear.
  Chromium's native search-input Escape clearing initially prevented dialog
  cancellation; a text input with searchbox semantics preserves Escape closing.
- Restricted Windows browser runs completed scenarios but stalled during process
  cleanup; a rerun with permission to terminate its test-owned server processes
  exited successfully. This required no project configuration change.
- Attempted the targeted PostgreSQL lookup regression; Testcontainers could not
  find a working container runtime. Docker is unavailable. Updated the 235-code
  and short-prefix expectations and passed `node --check` for the suite. The real
  database regression remains a publication-CI gate, as in IOP-242.
- Authorization/SQL review: only the result bound changed. Explicit scope,
  current-import joins, parameterized literal matching, timeout and authorized
  transaction remain intact. No persistence, transport shape or new pattern.
- Final rebuilt quick-access Playwright run passed all three responsive cases,
  including 200-character prefix wrapping and Escape cancellation. Documentation
  link/status review and `git diff --check` passed.

## Closure

All acceptance criteria are implemented; item/backlog synchronized and plan
archived. Changes are ready for local commit and owner review. Real PostgreSQL
execution remains the stated publication-CI gate. Publication of
`feature/IOP-247-equipment-family-selection` through `develop` to `origin` requires
the owner's explicit approval under ADR-0008. Railway has not been changed.
