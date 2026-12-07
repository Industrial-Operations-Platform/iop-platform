# IOP-268 — Unique equipment placement execution

Status: Blocked on real PostgreSQL validation; increment published through develop.
[Authorized scope](../items/IOP-268-unique-equipment-placement.md).
Story branch: `fix/IOP-268-unique-equipment-placement`, based on initially clean `develop`.
The initial branch switch was denied by the sandbox; the story documentation was
created at that same develop revision before the switch succeeded with scoped
escalation. All implementation and commits are on the story branch.

## Changes and steps

1. Add a framework-free Locator domain rule for one current placement per asset;
   invoke it for every application scene write and in the PostgreSQL save adapter,
   under the existing site management lock. Add a distinct HTTP 409 conflict.
2. Add English/German gateway feedback using the existing error presentation;
   retain the unsaved draft. Skip spatial metric contributions for legacy multiple
   placements, label their review state in `EquipmentAnalysisScene`, preserving
   explicit location choices and original analytical totals.
3. Update `docs/development/asset-locator.md`. Add API use-case/HTTP tests,
   PostgreSQL concurrency/rollback/history tests and web metric/error tests.
   Adjust existing PostgreSQL fixtures that intentionally reuse an asset across
   scenes to use independent identities or unlinked geometry.

Expected files: Locator domain/application/PostgreSQL adapter, host controller,
web Locator HTTP gateway/equipment heat, German localization, relevant API/web/database
tests, operator guide and this story's item/backlog/plan. No new architectural
pattern or transport schema; no dependency-story translations identified in the
English contexts read (IOP-206, IOP-263 and IOP-267).

The existing `apps/web/e2e/analysis-spatial.spec.ts` will exercise a unique motor
placement for metric rendering, then introduce a legacy duplicate to verify review
feedback and explicit navigation on desktop/light and narrow/German/dark layouts.

## Validation and evidence — 2026-12-07

- `npm.cmd test --workspace @iop/api`: 63 suites / 637 tests passed, including
  use-case, HTTP 409, adapter-before-write and hexagonal boundary checks.
- `npm.cmd run build` and `npm.cmd run typecheck`: API/web/database passed,
  including the four design guard checks. Existing bundle-size advisory remains.
- Web regression: the initial full run passed 584/585 tests; the old assertion
  that duplicated motor placements receive spatial measures was updated to the
  new omission behavior, and all four analysis-scene tests then passed. A focused
  concurrent run hit an existing 5-second editor-test timeout; the isolated editor
  suite passed all 35 tests without changing its timeout or implementation.
  The final focused run passed all 20 suites / 190 tests with a CLI-only 15-second
  timeout, including editor, heat, HTTP feedback, localization and design checks.
- Playwright `analysis-spatial.spec.ts` (also matching Error analysis): all six
  browser cases passed, covering real WebGL, unique metric peaks, legacy duplicate
  review, explicit placement choices, source totals, zero/missing coverage and no
  model writes at 1440px English/light and 390px German/dark. Inspected both
  `duplicate-placement-review.png` captures under ignored `apps/web/test-results/`:
  review feedback wraps, tables scroll and duplicate equipment retains report
  figures without repeating spatial activity. Windows npm server teardown stalled
  after the six passing cases; only the verified task runner/server processes
  were stopped. A clean runner exit is not claimed.
- Database suite was attempted with built modules using Jest and
  `--testPathPatterns=asset-locator`: setup failed before all 12 tests because
  Testcontainers could not find a working container runtime. No database assertion
  ran. Added concurrency, scene/revision/placement/Audit rollback and relocation
  history coverage; adjusted previously duplicated synthetic fixtures. Syntax check
  passed. Run this suite with Docker before closing the item; existing develop CI
  runs the complete PostgreSQL suite as part of `npm run test:poc`.
- Browser contract drift check passed. All 280 relative links in four changed
  Markdown files resolve; task IDs and item/backlog statuses agree, and whitespace
  is clean. No project-authored Spanish content was added.

The invariant uses the existing scoped Locator lease and READ COMMITTED transaction;
all scene writes share the pure rule. There is no schema migration or automatic
winner selection for legacy conflicts. Unrelated active plans, existing source
identity semantics, report totals, permissions and private data remain unchanged.

## Closure

Keep this plan active and the item In progress until real PostgreSQL validation
passes; then record results and move the plan to `completed/`. Commit the locally
validated implementation/documentation increment and request publication approval
for the story/develop to origin. The owner authorized that publication on
2026-12-07 and delegated remote-result follow-up to themselves; see the
[publication evidence](../completed/IOP-268-publication-plan.md). Git publication
is verified; remote-result follow-up belongs to the owner. No remote validation
result is inferred, and this implementation plan remains active for that evidence.
