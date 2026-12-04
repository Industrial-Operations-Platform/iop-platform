# IOP-254 — Reference-image tools and persistent icon actions

Completed locally. Branch `feature/IOP-254-locator-reference-tools` starts from clean
develop `8ca55a3`. [Context](../items/IOP-254-locator-reference-tools.md).

1. Extend Locator's owning References port and current management use cases for
   bounded PNG ingestion. Reuse the existing raw HTTP parser (5 MiB) and protected
   upload concurrency/deadline admission in host/application.ts, private
   content hashes, 4 MiB/image, 16-megapixel, 250-reference and 64 MiB catalog
   budgets. Validate binary structure before writes, reject linked/foreign paths,
   retain immutable originals and archive-level import provenance, and publish
   manifest changes atomically under existing scoped management serialization.
   Record safe upload audit metadata.
   Wire reviewed transport contracts and generated browser types without embedding
   private source content in Git/public assets or changing authorization.
2. Add a separate Reference image section with current preview, catalog selection,
   PNG upload, preview/apply/cancel and clear error/busy states. Offer both asked
   retain-versus-empty options explicitly at apply time, defaulting to retention;
   keep replacement explicit, provisional and revision checked. Reuse domain/
   application rules, with file and browser processing confined to their adapters.
3. Compose persistent icon actions using shared IconButton/ActionIcon and localized
   accessible names/tooltips. Keep draft note/save guards, explicit discard restoring
   loaded content/invalid fields, selected deletion and placement cancellation.
   Make tools/model viewport bounded and stable; scroll only properties. Desktop
   tools occupy the left column; narrow layouts retain both model and tools.
4. Add meaningful API/domain/file/HTTP, web and browser tests for limits, scope,
   image/history/revision behavior, discarded/invalid drafts and icon action reach.
   Run full API tests, focused web/architecture/localization guards, contract checks
   and builds; inspect actual light/dark desktop/mobile captures.
5. Synchronize guide/data model/item/backlog and evidence, check relative links,
   IDs/statuses/whitespace and changed indexed secret hygiene, archive completed
   execution and commit on the story branch. No private scene mutation or publish.

Files: Locator domain/application and private files/PostgreSQL adapters; host
Locator controller/contracts plus generated OpenAPI/browser schema; web Locator
application/HTTP/React/tools/layout and shared action glyphs; focused tests and
canonical guide/data model/planning. Existing inward dependencies, scoped file
storage, current-role grants and revision patterns suffice; no new architecture or
dependency-story translation is proposed. The read IOP-252/253 contexts are English.

## Evidence

- Full API `npm test` passed: 600 tests in 57 suites, including the existing
  hexagonal guards. New cases exercise raw HTTP upload/authenticated delivery,
  4 MiB/5 MiB body rejection, malformed names/media/signature/chunks/checksums,
  excessive pixel counts, catalog count/aggregate budgets, foreign manifests and
  linked directories. Originals, archive-level provenance and retry identity are
  preserved. Scoped management locking and safe hash-only Audit are verified.
- Save tests verify explicit reference-change admission, retained provisional
  component identities/links, fresh traces after an empty start, old-image history
  and optimistic conflicts. Legacy occupied-reference changes remain rejected.
  File publication and database Audit retain their documented separate durability
  boundaries; scene changes still use the existing atomic revision save.
- All 140 Locator web tests passed in 12 suites. New cases verify retain/empty
  transitions, discard of invalid-only and modified drafts, restoration after
  component deletion, placement cancellation and icon names/tooltips. A final
  focused action test also verifies closing a clean editor without saving.
- All 38 Locator browser scenarios passed. Final desktop English light/mobile
  German dark reference scenarios passed again after the reference-control width
  adjustment. They upload binary PNGs, cancel preview, apply/save/reload, retain
  component data, exercise empty/discard and verify fixed icon positions while
  properties scroll. Desktop tools sit left of the model; mobile keeps both panes.
  Captures were inspected; page and property-body horizontal overflow are rejected.
- API and web builds passed; web includes TypeScript/four design guards. Both
  localization tests and browser contract check passed. OpenAPI/browser artifacts
  were regenerated. An initial parallel API rebuild raced the startup check;
  sequential rebuild and the complete final API suite passed. Existing Three.js/
  chunk-size advisories remain.
- Guide/data model/shared glyph documentation and item/backlog synchronized.
  Relative links, IDs/statuses, whitespace and changed indexed secret hygiene are
  checked before commit. Captures remain ignored local evidence; checked-in image
  fixtures are synthetic. Final private-reference tests also verify preservation
  of opaque per-reference metadata alongside archive provenance;
  no private plant files/scenes were changed, and no merge/push/deployment of this
  story occurred. IOP-253's requested local develop integration is independent.
