# IOP-247 — Source designation interpretation

Status: Completed. Authorized by the owner's supplied SIT designation/legend
excerpts and request for meaningful places, families and component information.
Branch: `feature/IOP-247-equipment-family-selection`, continued from the same
unmerged story originally branched from `develop`.
Scope: [item](../items/IOP-247-equipment-family-selection.md).

## Changes and steps

1. Record the supplied source evidence in `docs/product/equipment-designations.md`
   with English meanings, exact examples and limitations. No original manual images
   or private documents enter Git. Existing read story contexts are English.
2. Add an analysis-owned interpretation model/port and a Hitliste adapter containing
   the source grammar and full supplied class legend. Bind it at the host composition
   root to the exact existing local/reference example source scopes; other sources
   stay uninterpreted. Reuse Accepted ADR-0005/0032 adapter injection, not a new pattern.
   Session cloning must preserve the configured interpreter without sharing caches.
3. Add application use cases for safe exact-place selection: bounded lookups of
   dotted/underscored notation, exact parsed installation/place and sector/area
   filtering, deduplication and complete-family/100-code limits. Keep API shapes,
   authorization, original codes and server-owned aggregation unchanged.
4. Extend search with descriptive metadata and explicit same-place selection. Add
   reusable detail metadata to single/family views. Group complete family member
   totals by interpreted place, class or component reference in pure domain code;
   show unknown classes honestly and keep connection references distinguishable.
   Use shared controls/tables, English/German resources and existing visual identity.
5. Verify parsing, source/session isolation, class ambiguity, cabinet/terminal
   evidence, notation equivalence, exact place boundaries, lookup truncation/failure,
   full grouped totals and unknown fallbacks. Add focused unit/browser cases;
   update product guidance, item/backlog and archive the execution evidence.

## Validation

Run typecheck, `npm.cmd test` (API/web/design/architecture/localization/contracts),
affected Playwright scenarios at desktop/light, German mobile/dark and narrow
English. Inspect screenshots and table overflow. Check documentation links/status
and `git diff --check`; commit validated changes locally. The earlier real database
regression remains a Docker-enabled publication-CI gate. This slice changes no SQL,
API schema or persisted source facts. No merge, push or deployment is authorized.

## Implementation and evidence

The scoped Hitliste adapter recognises the supplied full code structure and all
31 legend classes. It retains unknown classes, distinguishes `+M01` cabinet context
from `-M1` equipment, and exposes documented connection/address/terminal categories.
The host recreates it only for the two explicitly configured source scopes on each
verified session; generic analysis depends on its inward-owned interpretation port.

Same-place selection reads at most two bounded catalog responses for dotted and
underscored notation, then compares complete installation/place and sector/area
identity. It deduplicates exact returned tuples, not measures or connection codes.
Truncation, failed reads and over-budget unions leave the existing selection intact.
Search and single-equipment detail expose meanings; complete family measures can
be summarised by place, class or component reference, preserving the grouping while
changing inspected periods. Raw identifiers never pass through UI translation.

Validation:

- `npm.cmd test` passed builds/design checks, contract parity, 576 API tests,
  416 web tests, 78 database configuration tests and 110 tooling tests (four existing
  optional tooling cases skipped). Architecture/localization guards passed.
- `npm.cmd run typecheck` passed across API, web and database. Final frontend build
  and targeted component tests cover the final raw-identifier rendering refinement.
  All four family view cases passed, including a German UI with an untranslated
  source identifier that happens to match an English UI resource key.
- Twelve adapter cases cover manual examples, all legend classes/resources,
  multi-letter distinctions, literal identifiers, dotted/underscored identity,
  cabinet/terminal context, unknown forms and exact scope binding. Two application
  cases cover complete family lookup, context boundaries, failures/truncation and
  limits. Three pure grouping cases reconcile measures and connection references;
  six search component cases include complete/incomplete place selection.
- Twelve Playwright cases passed for designation interpretation, family analysis,
  quick access and single-equipment detail at desktop/light, 375px German/dark and
  320px English/light. They verify both notation lookups, excluded adjacent/other
  installation places, class summaries including B/M/KM/SC, retained daily grouping,
  exact individual detail and existing noninterpreted-source journeys.
- Inspected screenshots of the interpreted search selection, class totals and
  single-equipment metadata. Shared actions wrap; wide grouped/member tables scroll
  inside their viewports. No horizontal page overflow. Labels/identifiers remain
  readable, including the original underscore notation and connection `A1`.
- No SQL, API schema, source facts, asset registry or physical hierarchy changed.
  The prior PostgreSQL gate remains pending container-enabled publication CI;
  Docker is unavailable locally. Existing Vite/Three.js advisories remain unchanged.

## Closure

All supplied-definition acceptance criteria are met. Final rebuilt designation
browser scenarios passed in all three layouts after the raw-identifier refinement.
Documentation links, IDs/statuses and `git diff --check` passed. Item/backlog
synchronized and plan archived. Changes are ready for a local story commit.
Publication of `feature/IOP-247-equipment-family-selection` through `develop` and
both refs to `origin` still requires the owner's explicit approval under ADR-0008.
