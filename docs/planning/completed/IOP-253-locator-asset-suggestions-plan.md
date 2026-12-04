# IOP-253 — Registered asset suggestions in the component editor

Completed locally. Branch `feature/IOP-253-locator-asset-suggestions` starts from clean
develop `0a4e2c7`. [Context](../items/IOP-253-locator-asset-suggestions.md).

1. Add a feature-owned React AssetLinkPicker composing shared Input/Field/Button
   controls. Reuse LocatorApplication.search with a 200ms debounce, bounded visible
   suggestions, current-request guards, code/name labels and canonical-ID choices.
   Retain native input editing and provide combobox/listbox keyboard semantics,
   explicit unlinking, loading/empty/error feedback and dismissal without mutation.
2. Compose it in LocatorWorkspace through a ComponentEditor presentation slot,
   replacing the long asset select and detached scene-settings search. Cache only
   selected registered identities needed by the draft; keep registration action,
   role gates, independent form validity and immutable scene saves unchanged.
   Presentation remains in React adapters; no new architectural pattern or ADR.
3. Add meaningful component/workspace and desktop English/mobile German dark
   browser coverage for live queries, stale/error results, distinct IDs, keyboard/
   pointer choice, unlinking and save/reload. Inspect actual captures. Run Locator,
   localization/design/architecture checks and production web build; no API code
   changes are planned, so existing full API evidence remains applicable.
4. Update the operator guide and item/backlog, check links/IDs/statuses/whitespace
   and changed indexed secret hygiene, archive the plan and commit locally.

Files: React AssetLinkPicker, ComponentEditor, LocatorWorkspace, locator.css layout,
English-source/German resources, focused web tests/browser fixtures and the guide/
planning evidence. No dependency-story translations are needed; the read IOP-252
context is already English. No private data, activation or remote publication.

## Evidence

- `npm test --workspace @iop/web -- --testPathPatterns=locator`: 138 tests passed
  in 11 suites. New picker cases cover 200ms debounce, eight visible suggestions,
  duplicate codes with distinct IDs, keyboard/pointer choice, source-alias matches,
  out-of-order/rejected/dismissed requests and explicit unlinking. The workspace
  test verifies typing preserves the link, only a chosen canonical ID is saved,
  and save/reload/unlink retain optimistic revision behavior. Updated read-only
  assertions target the actual replacement control.
- All 36 Locator Playwright scenarios passed. Two focused desktop English light/
  mobile German dark scenarios passed again after final visibility/layout changes.
  They search a 200-asset fixture, narrow by code/name, choose by keyboard and
  pointer, preserve the link for unknown text, save/reload and explicitly unlink.
  Other scene components remain identical; no unexpected requests/page overflow.
- Inspected actual desktop/mobile captures. An initial capture exposed suggestions
  below the inspector viewport; opening the search now scrolls only that inspector
  to reveal the input/results. Final browser assertions require both input and
  matching option in the viewport, while the model stays visible. Shared control
  colors and light/dark identity remain canonical.
- Production web build passed TypeScript, four design guards and Vite. Both
  localization tests and all 26 hexagonal-boundary tests passed. Existing
  Three.js/chunk-size advisories remain. API/storage/contracts are unchanged, so
  no new full API run was required.
- Guide/item/backlog synchronized. Relative links, IDs/statuses, whitespace and
  changed indexed secret hygiene checked before the local commit. Evidence stays
  in ignored web test results. No private scene write, activation, merge, push or
  deployment; publication approval remains pending.
