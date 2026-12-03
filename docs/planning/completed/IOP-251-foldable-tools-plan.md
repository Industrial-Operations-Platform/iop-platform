# IOP-251 — Foldable Locator workflow tools

Completed locally. [Owner-authorized follow-up](../items/IOP-251-locator-component-categories.md#foldable-workflow-tools).
Continue `feature/IOP-251-locator-component-categories`, originally based on
develop, from clean validated baseline `cffc101`. No publication approval.

## Changes and steps

1. Add small pure tool-visibility helpers and React disclosure composition inside
   the Locator presentation adapter. Reuse shared Disclosure/CompactSelect/Button
   controls for independent folding, focused tasks, all-tools and collapse-all.
   Keep section contents mounted so hiding tools cannot clear invalid typed fields.
2. Recompose `LocatorWorkspace` into Modify, Filters, Components, Add and Scene
   sections. Reveal Modify on explicit selection, including reselecting the same
   component, but never from a draft-field change; keep filter work in
   place when selection is cleared. Preserve draft-save and camera lifecycles,
   accessible list, guide restrictions and the bounded scrolling inspector.
3. Add focused visibility/validation tests and real desktop/mobile folding flows.
   Adapt existing journeys to explicitly choose All tools when testing combined
   workflows. Verify keyboard summaries, hidden controls, invalid fields and full
   saves, plus Locator/localization/design/architecture guards and web build.
4. Inspect rendered screenshots, synchronize the operator guide and item/backlog,
   check links/statuses and final diff, archive this finished slice and commit.
   Keep the separate category-management decision and its active plan open.

## Boundaries and validation

This is presentation-only view state under existing ADR-0032/0037 boundaries;
there is no API, storage, authorization or new architectural pattern. No private
model activation, deployment, merge or push. No dependency-story translation.

- All 117 Locator web tests passed in eight suites, covering independent section
  state, explicit reselection, filter-driven selection clearing without inspector
  jumps, retained input nodes/invalid typed values and guarded full revision saves.
- All 28 Playwright Locator scenarios passed; four final folding/category scenarios
  were rerun after the explicit-reselection refinement. English light desktop
  (1440px) and German dark mobile (390px) verify Enter/Space disclosure operation,
  task focus, multiple open sections, collapse-all, visible placement cancellation,
  filter persistence, hidden invalid-input save guards, complete save/reload and
  the existing category, roller, photoelectric, metric and privacy journeys.
- Inspected folded/focused screenshots for both viewports in ignored
  `apps/web/test-results/`: the model remains visible, the inspector scrolls
  independently, and the save controls remain reachable without unfolding tools.
- Web production build passed TypeScript, four design guards and Vite; both
  localization tests and all 26 API architecture-boundary checks passed. Existing
  large-chunk advisory remains. No API/runtime schema or storage change required
  API/database regression beyond the existing boundary guard for this UI slice.
- Operator guide, item and backlog synchronized. Review checked only authorized
  files; relative links, IDs/statuses, whitespace and indexed secret hygiene were
  checked before the local commit. No hosted-version or private-source claim.

This increment is complete independently of the pending category-management
preference. Keep the parent item and its category execution plan In progress.
Subsequent owner-approved integration and remote publication are recorded in the
[publication evidence](IOP-251-publication-plan.md).
