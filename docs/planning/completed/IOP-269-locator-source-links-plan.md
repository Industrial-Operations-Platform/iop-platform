# IOP-269 — Locator source links execution

Status: Completed on 2026-12-07; story and develop published to origin.
Authorized by the owner's 2026-12-07 correction request and
placement-filter clarification. Branch: `fix/IOP-269-locator-source-links`, created
from clean develop `31ee743`. [Item](../items/IOP-269-locator-source-links.md).
IOP-268 was a separate unmerged story at implementation time; its later,
independently owner-approved publication is preserved by the IOP-269 integration.

## Changes and steps

1. Inspect the existing Assets source catalog, Locator search and registration
   composition. Add explicit source candidates to the linking workflow, retain
   exact context on confirmation and reuse Assets-owned content preparation.
2. Filter saved placements through Locator and current draft assignments before
   presenting choices. Preserve the current link, manual registration, bounded
   reads, keyboard behavior, stale-response protection and failures.
3. Audit placed hosted identities using forced read-only queries. Freeze an ignored
   repair manifest containing original heads and exact candidate tuples. Apply only
   unambiguous missing aliases through existing Assets application saves, checking
   expected revisions and reviewed/conflicting source associations first. Verify
   actual Locator resolution and unchanged scene/source records afterward.
4. Add regression tests and operator guidance; validate, record evidence, archive
   this plan and commit the coherent increment. Do not publish without approval.

Expected files: Locator and Assets browser application models/use cases, React
`AssetLinkPicker`/`LocatorWorkspace`, host composition and English/German resources;
existing API Locator search/application tests if filtering requires server work;
related web/unit/e2e tests and operator docs. Keep cross-feature wiring in the host
and domain/application code independent of adapters. Add API contracts/generated
schema only if the existing bounded contracts cannot express the behavior.
Private audit/repair tooling and manifests remain ignored under `.railway/IOP-269/`.
Read dependency items IOP-253/263 are English; no translation changes are needed.

## Validation and evidence

Run focused use-case/React tests, relevant API tests (`npm test` for API changes),
web build/design/localization and architecture guards. Exercise real desktop and
narrow layouts with explicit selection, cancellation, source aliases, linked-code
exclusion and missing/zero analytical coverage. Check changed documentation links,
status/ID consistency, whitespace and secret hygiene before committing.
Read-only inspection confirmed the reported code has one saved provisional
placement, no aliases and no reviewed source mapping; actual hosted Locator returns
`unmapped` although the source catalog returns its exact Halle/area/code tuple.

The frozen hosted inventory contains 5,665 assets, 72 scenes, 30 placements
and 8,429 exact analytical source contexts. Four placed identities have a unique
source tuple, no analytical alias and no reviewed mapping; the private repair
manifest targets only those four original revision-1 heads. Two other placed codes
have no admitted analytical source candidate and are excluded. Preserve original
asset revisions and compare scene, source-total and reviewed-mapping digests after
the authorized versioned repair. The remaining 23 distinct placed identities
already retain their exact source aliases. No geometry changes are part of this repair.

The four repairs succeeded through the deployed Assets application and created
revision 2 on each affected identity. All 5,661 unrelated asset heads, 5,681
original asset revisions, 72 scenes and reviewed mappings remain identical; source
row count/frequency/seconds are unchanged. Independent forced-read-only verification
resolves 27 distinct placed codes as mapped (26 with one placement; one existing
code has two placements), and two codes have no source data. The duplicated
placement is retained for owner review; the independent IOP-268 story owns the
server-side placement invariant and must not be silently integrated here.

Implementation uses existing bounded Assets catalog/Locator identity queries and
host composition; no API, schema or server application code changes are needed.
Saved scenes and the current draft determine unavailable identities. Reported
choices retain source context and require confirmation; existing unplaced assets
are updated with expected revisions while retaining verification and metadata.
Fresh registered-search placements also exclude identities assigned in other scenes
since the editor was opened; the current scene uses its deliberate draft state and
retains the existing optimistic scene-save conflict checks.

## Final validation and closure

- `npm.cmd test --workspace @iop/web`: 81 suites / 591 tests passed. Final focused
  source-link, registration, Assets, analytical scene/surface and localization
  checks passed 49 tests after the last source-catalog refinement.
- `npm.cmd run build --workspace @iop/web`: TypeScript, four design guards and
  production build passed. The existing bundle-size advisory remains.
- `npm.cmd test --workspace @iop/api -- --testPathPatterns=hexagonal-boundaries`:
  all 26 checks passed. No server/API/schema changes were made.
- Six real-browser journeys passed in English/light at 1440px and German/dark
  at 390px: partial source search and explicit confirmation, assigned-code filtering
  across scenes and unsaved drafts, existing unplaced identities, source aliases in
  saved requests, scene save/reload, manual registration with uncertain-response
  retry, and registered-code/name search. No page errors or unexpected requests.
  Inspected desktop options and confirmation plus narrow German/dark options and
  confirmation; the concise hint keeps both the input and first choices visible.
  Private screenshots/configuration: `apps/web/test-results/IOP-269/` and
  `apps/web/tmp/IOP-269-playwright.config.ts`.
- Hosted audit/repair and the independent read-only verification are frozen in
  ignored `.railway/IOP-269/{inspect,plan,apply,verify}.json`. The four repaired
  identities resolve through the actual deployed Locator with one placement each.
  All source totals, original revisions and unrelated heads/geometry are retained.
- All 281 relative links in changed documentation resolve; story/backlog statuses
  and IDs agree, the active plan is archived, `git diff --check` is clean and
  bounded secret hygiene found no issues across the 16 changed/new files.

The browser fix was implemented on the isolated story branch; the owner later
authorized its develop/origin publication. See the [publication evidence](IOP-269-publication-plan.md).
No manual deployment was performed. The owner explicitly authorized the bounded hosted alias
repairs. Existing ambiguous placements and codes without source data remain review
inputs rather than guessed repairs. Item/backlog and operator guidance are
synchronized and validation passed before the local commit. IOP-268 was not
modified by this implementation; its independently published changes are retained.
