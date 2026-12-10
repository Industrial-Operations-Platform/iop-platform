# Conceptual data model

Current implementation and evidence: [architecture](../../ARCHITECTURE.md) and
[delivery status](../planning/poc-delivery.md). This document records the design
contract; original delivery handoffs below are not outstanding runtime blockers.

## POC applicability

The [local POC scope](../product/scope-poc.md) and [delivery map](../planning/poc-delivery.md)
select the first analytical slices. The broader model below is not a requirement
to implement every module, entity or lifecycle before the demonstration. Preserve
scope and data invariants in delivered paths. Temporary local login and profile
administration are delivered under [ADR-0035](adr/ADR-0035-transitional-authentication.md).
Corporate identity binding and undelivered capabilities remain separate scope;
the current selected operational increments are listed below. Existing
identity, scoped authorization and RLS requirements continue to apply.

This document combines a conceptual baseline with delivered physical slices below.
Organization/site, users/memberships/access, import/RAW, analytical projections,
Handover, Workforce, Maintenance and Asset schemas were implemented through IOP-194.
IOP-203–210 add formal records, improvements, locator scenes/placements, integration
configuration, Asset type/enrichment/mapping sidecars, canonical OIP links, jobs and
site Audit. See the [completion guide](../development/platform-completion.md).
PostgreSQL/shared-table isolation follows Accepted ADR-0013. Physical schemas and
constraints for undelivered capabilities remain to be designed. Earlier bootstrap
sections describe their original slice; later runtime sections supersede the
original absence of business grants, receivers and administrative profiles.
Module ownership is defined in [modules](modules.md).

## Relationships

| Area | Concepts and relationships |
| --- | --- |
| Core | Organization owns zero or more Sites and scoped configuration; each Site belongs to exactly one Organization and has explicit time-zone context. |
| Identity/access | Provider identity maps to a platform user; membership relates users to organizations; role assignments target an organization or its site. Active membership alone grants no access. Workforce membership is separate from authentication. |
| Workforce | Teams and users are assigned to shifts at sites; handovers reference shifts, authors and open issues. |
| Assets | A site has assets with types, optional parent assets and separately typed relationships such as controller links. Physical location is independent of composition. |
| Mapping | External references relate source identity and local scope to canonical assets; source codes alone are not global keys. |
| Locator | A map belongs to site/location context and has versions; a placement links an asset to one specific map version. |
| Maintenance | A maintenance record references an asset, responsible users, status and outcomes; handovers can link it. |
| Ingestion | A source has import runs and preserved RAW records; normalized records retain source/run/record references and mapping version. |
| Intelligence | Event occurrences or aggregates reference message definitions, source context and resolved assets where known. Assets and message definitions have an explicit many-to-many association. |
| Audit | Records reference organization/site scope, actor, action, subject, time and correlation context; activity views are derived separately. |

## Transitional access storage

Authentication owns local credentials, session digests and login budgets. Users/RBAC
owns organization/site profiles, organization access-administrator assignments and
access-change audit, in addition to stable users/memberships/site grants. A profile
selects fixed bundles; membership alone grants no permission. Disabling an account
revokes sessions and local assignments while retaining its stable platform ID and
historical references. The local installation supports one organization/site and
exclusively owned local identities. See the [migration](../../infra/database/migrations/20260930000000-transitional-access.sql)
for forced RLS, constraints and enumerated grants; corporate binding is future work.

## Asset identity and locator

Canonical asset identity is the stable scoped registry reference; its physical
assignment may remain unverified until reviewed evidence exists.
Imported equipment codes and alarm text can suggest candidates; they do not
prove that a physical asset exists or identify it uniquely. Track validation
status and evidence; unresolved mappings remain visible for review.

Do not impose a fixed site/hall/area/equipment hierarchy. Validate parent links
for cycles and scope. Controller links express relationships, not permission to
control equipment. A single generic message can apply to several assets, so a
message match alone must not select one asset automatically.

Retain the historical locator design: versioned map images, asset markers with
coordinates in [0, 1], and search by canonical code or scoped source alias. Define
coordinate origin/orientation before implementation. Placements refer to a map
version so replacing an image cannot silently reinterpret coordinates. A lookup
should show ambiguous, unvalidated or unmapped results honestly. IOP-206 implements private PNG references, revisioned JSON scenes/placements and
an isolated Three.js rendering adapter under ADR-0037. Whole-plant metric
registration remains pending physical input. IOP-211 adds reusable motor and
photoelectric-sensor identities with private source candidates and Administrator-only
guarded revision updates. Complete manual component baselines, canonical links and
survey evidence are preserved. Exact registered-ID navigation uses explicit
placements; alarm-message type suggestions retain source/import/physical-record/date
provenance and require an explicit draft edit. Storage remains bounded to 250 scenes,
1 MiB per snapshot and 16 MiB across current site scenes; projected over-budget
writes are rejected before any scene, revision, placement or Audit change.

[IOP-249](../planning/items/IOP-249-locator-metric-measurements.md) adds optional
revision-bound `widthMeters` metadata for an explicitly supplied full scene width.
Normalized component fields and old snapshots retain their meanings. The web
converts all axes uniformly in rendered space and displays m/cm; no source image
implicitly establishes scale. Same-reference saves from older clients preserve
omitted scale metadata; explicit null clears it. Scale changes keep geometry and
links while resetting calibration/placement verification to provisional. The
existing JSON snapshot store and optimistic revision boundary own persistence.
Optional per-section `rollerDimensions` retains roller diameter in normalized
vertical units and axial length in normalized scene-depth units. Omitted legacy
fields preserve the same roller identity's profile; non-roller conversions remove
it. Optional scoped metric template defaults affect newly created transport only,
remain separate from scene calibration and introduce no plant-wide dimensions.
Transport surface height is body-base elevation plus body height.

IOP-251's multi-belt geometry optionally stores `beltLayout` in the same component
snapshot: integer `count` (1-32) and individual `width` in normalized scene-depth
units. The sum of belt widths must fit component `depth`. The browser permits
temporary incompatible draft values while blocking save; the API validates all
new and legacy-preserved layouts before persistence. Omission preserves the same
multi-belt identity's settings; conversion to another kind removes them. No new
table or migration is needed. Scope, asset identity and survey evidence retain
their existing meanings.

IOP-281 adds optional `circularCurve` for `roller-curve` snapshots: `angle` (1–360
degrees), `outerRadius`, `rollerLength` and `rollerDiameter`. All three lengths use
normalized scene-width units; the radius ends at the radially outer roller tip.
The profile replaces legacy `rollerDimensions`, while `rollerGroups` retains the
whole count and explicit drive assignments. Width/depth are derived footprints.
Spacing is the chord between centers, derived from radius, roller length, sweep
and count. A full circle has at least three rollers with equal closing pitch.
Existing scene snapshots remain unchanged until explicit circular conversion;
older-client omission preserves the profile for the same kind/identity.

IOP-276 adds optional `junctionLayout` for `belt-junction` snapshots: integer `count`
(1–32), `angle` (any finite value from 20 through 70 degrees, including decimals) and `side` (`left`/`right`). Contiguous strip
width derives from total component depth/count. Omission preserves settings for
the same identity and kind; conversion removes them. Legacy unconfigured junctions
use provisional drawing defaults. Existing generic `junction` and `multi-belt`
components retain their geometry. No table, permission or migration changes.

IOP-254 adds Administrator-owned PNG ingestion to the same scoped private reference
catalog. Original content-addressed images remain immutable; bounded structural/
checksum admission precedes file publication. The existing Locator management
lock serializes catalog writes, published by atomic manifest replacement. Safe
reference-creation Audit contains only the hash identity/state, never image bytes
or source labels. File publication and database Audit are separate durability
boundaries: retrying an uncertain upload reuses the same image identity and can
complete its idempotent audit; it never applies a scene change automatically.
Scene save accepts optional `referenceChange` with the expected prior reference
and an explicit retain-versus-empty decision. Retained placements become
provisional and old snapshots retain their original image. Empty-model replacement
admits fresh traces while rejecting retained old identities. Existing optimistic
revision and scope checks continue to own scene/placement atomicity.

Optional `scaleEstimate` provenance records the assumed transverse belt width and
reference component identity. Scoped private measurement configuration can supply
an approximate belt width for previewing otherwise unscaled, unsurveyed scenes;
no plant width is a generic default. Saving uses the existing immutable scene
revision; estimated calibration and placements remain provisional. Explicit scales,
explicit clearing and surveyed geometry are preserved by automatic estimation.

IOP-251 stores extensible Locator type definitions in the site-scoped
`asset_locator.component_types` table, with stable ID, optimistic revision, exact
case-sensitive code and bounded definition snapshot. Names, optional German name,
default schematic kind and source/page are scoped catalog data. Types do not
duplicate canonical asset identities. Existing scene snapshots optionally retain
`componentTypeId`; their saved label/geometry remain immutable when a catalog
default changes. Legacy omission preserves an assigned type and explicit empty
string clears it. Current management authorization, the Locator lock, pinned
transactions, forced RLS and safe material Audit cover writes and atomic imports.

## Event normalization and analytical integrity

Preserve RAW input and provenance before canonicalization. Validate required
values, trim configured textual dimensions, normalize units and represent source
time-zone/period semantics explicitly. Preserve original duration values alongside
converted values. Do not silently drop invalid rows through dimension joins;
record rejection/unresolved reasons and reconcile accepted plus rejected inputs.

Distinguish an individual occurrence from a Hitliste-style summary carrying a
date/period, count and accumulated duration. Aggregates cannot reconstruct exact
start/end times or shift membership. Frequency sums require compatible grain;
summed alarm duration is not automatically plant downtime because conditions
may overlap. Metric definitions must state grain, coverage and limitations.

Define source-scoped idempotency keys so re-imports do not duplicate facts; a
local RAW row ID alone does not deduplicate repeated file uploads. Correction,
replay and mapping-version semantics need explicit design. Reconcile counts and
frequency/duration totals against source data, explaining exclusions/corrections.
Trace every analytical result back to its contributing normalized and RAW records.

## Isolation invariants

Customer scope applies to records, aliases, joins, map access and derived views.
References must not cross customer boundaries; site-scoped operations also check
site access. Accepted [ADR-0013](adr/ADR-0013-tenancy-data-isolation.md) selects shared tables,
application authorization, scoped relational constraints and row-level security. Historical globally unique labels
and customer-specific table names are not imported as generic constraints.


## Organization/Site identity and scope

Accepted [ADR-0012](adr/ADR-0012-organization-site-scope.md) uses Organization for
the existing customer isolation boundary, without requiring correspondence to a
legal entity or provider tenant. Organization and Site IDs are stable, opaque and
unambiguous within the platform; names and external codes are mutable scoped data.
Rename preserves identity. A site transfer between organizations requires a
separately approved migration design and is not an ordinary update.

A Location is a configurable subdivision within a site, not an authorization node.
Source hierarchies do not automatically create sites or physical locations. Each
module classifies data as organization-owned or site-owned; a missing site is not
an unexplained wildcard. Site facts, import runs and RAW provenance resolve to one
organization/site context before admission as site data. Ambiguous or conflicting
mappings remain visible and prevent affected input from entering normalized site data.

Site operations validate both IDs and all references, including references to
another site within the same organization. Organization scope is valid only for
operations explicitly declared at that level. Any future cross-site analysis needs
an explicit nonempty authorized site set within one organization, with no silent
omission of unauthorized sites and no cross-organization query implied. Results
retain site, period and coverage context; multi-time-zone aggregation remains
subject to temporal and metric design.

Scope must survive queries, jobs, audit, caches, files and derived views. Current
authorization policy applies at job execution and result retrieval; stored context
is not a permanent grant. Physical enforcement follows Accepted ADR-0013 and is implemented for delivered
module schemas; undelivered schemas remain future work, and membership/grant policy follows Accepted ADR-0014.


## Accepted storage requirements

Organization-owned rows carry non-null `organizationId`; site-owned rows also carry
non-null `siteId`. Classify platform-global identity/reference data explicitly and
expose it only through narrow owner contracts. Missing site is never a wildcard.
Constrain site ownership and use scoped candidate keys/composite foreign keys for
same-organization and site-local references. Source aliases and idempotency keys
include their owning scope and source namespace. Ordinary writes cannot reassign
scope ownership.

Customer base tables require enabled/forced RLS with visibility and write checks
against validated transaction-local scope. Application queries and authorization
remain scoped too. Derived views/projections and other access paths require their
own review before runtime grants. Verify pool reuse, rollback, concurrency and
foreign-reference rejection against actual runtime credentials before claiming
isolation; this conceptual section supplies invariants, while the linked migrations and
completed delivery plans supply DDL and executed isolation evidence.


## Accepted membership and role assignments

[ADR-0014](adr/ADR-0014-scoped-rbac.md) requires an active platform user and active
organization membership, plus current role assignments at the exact operation
scope. Assignments identify user, known role and organization; site-role assignments
also identify a site owned by that organization. Validate role/scope compatibility.
The pilot does not require a separate site-membership flag.

Role definitions are controlled application configuration with explicit permission
bundles. Memberships and assignments are organization-owned data; client/provider
strings cannot define arbitrary permissions. No assignment inherits to another site
or a newly created site. Removing membership revokes its assignments; restoration
requires new explicit grants. Other organizations' memberships remain independent.

An organization access administrator can delegate the fixed bundles within its own
organization, including explicit site access to itself, without implicit access to
site data. Ordinary access changes preserve at least one active access admin and
serialize relevant authority checks with mutations. Global identity disablement
still stops access and can require operator recovery. Detailed constraints, locking,
bootstrap/recovery and RLS lookup policies need implementation verification.


## Accepted temporal semantics

[ADR-0016](adr/ADR-0016-time-and-timezone-model.md) separates exact instants from
calendar dates and local schedule intent. Persist known instants as `timestamptz(3)`
and dates as `date`; keep site/source IANA zone and interpretation provenance
separately. Preserve RAW values, applied configuration revision and converter
rule/build identity with resolved bounds, offsets and relevant local labels.
System receipt/creation times do not replace source occurrence times. Missing or
ambiguous event times remain explicit quality states; timestamps are not unique IDs.

Known periods are half-open `[start, end)` with end after start. Derive elapsed
duration from instants, keeping it distinct from accumulated alarm duration.
Calendar days and months resolve in an explicit zone; do not assume fixed elapsed
length. Source date-only aggregates retain unknown window/zone semantics and cannot
be split into shifts, fabricated occurrences or proportional partial-period totals.

Future shift instances retain definition revision, local start-date label, zone,
local boundary intent including end-day offset, resolved UTC bounds and any explicit
disambiguation. Nonexistent local times are rejected/unresolved; repeated times
need an evidenced offset or recorded scheduling choice. Planned/actual intervals
remain distinct. This defines semantics without implementing workforce scheduling.

Configure site zones before temporal use; ordinary replacement after use is
unsupported. Corrections require reviewed reprocessing/migration and preserve old
provenance. Retain historical resolved periods through rule updates. Future cross-site
reports explicitly distinguish common instant windows from per-site local dates and
expose each site's bounds while preserving authorization. Physical tables, libraries,
source-window confirmation and runtime round-trip checks remain future work.


## Implemented organization storage (POC)

Accepted [ADR-0020](adr/ADR-0020-local-organization-bootstrap.md) supplies
`platform_core.organizations`: `organization_id` is a non-null, case-sensitive,
opaque text primary key and root scope; `display_name` is validated non-null text
and is not unique. Platform Core owns this table. IDs retain the existing bounded
configuration format. Zero sites are supported without creating implicit scope.

The initial local seed uses the migrator login with transaction-local scope and
forced SELECT/INSERT RLS; runtime has no business access. A matching rerun is a
no-op; a conflicting name is rejected. There is no update/delete path or policy.
IOP-026 supplies site constraints below; ordinary runtime authorization and business
module references remain later implementation. See [commands and evidence](../../infra/database/README.md).


## Implemented POC site persistence

IOP-026 implements Accepted [ADR-0021](adr/ADR-0021-local-site-bootstrap.md) as
`platform_core.sites`: opaque text `site_id` primary key, non-null `organization_id`
FK, `display_name` and explicit `time_zone`. A unique `(organization_id, site_id)`
key supports future scoped references without introducing business tables now.
Platform Core owns the table. Name/ID constraints and an invoker catalog-validation
trigger protect direct inserts; the command also validates the zone with Node Intl.

Forced RLS requires both seed selectors for migrator SELECT/INSERT. Identical seeds
leave the row unchanged; different owner/name/zone fails. Runtime has no business
grants. Site transfers, zone corrections, CRUD and lifecycle remain deferred.
See [commands and evidence](../../infra/database/README.md#initial-site-seed-iop-026).


## Accepted POC original CSV design

[ADR-0022](adr/ADR-0022-poc-csv-preservation.md) places bounded original CSV bytes
and scoped import provenance under Integrations in PostgreSQL. Original bytes and
mandatory metadata become durable together; a RAW receipt is distinct from successful
analytical admission. Scoped normalized references retain import identity and original
physical line numbers. See the [preservation contract](csv-preservation-poc.md) for
budgets, integrity, authorized retrieval and failure/reset semantics. This is accepted
design; IOP-042 subsequently implements physical RAW/import tables and publication
coordination as described below. IOP-045/147 deliver CSV decoding, the durable
OIP receiver and connected importer journey.
The [IOP-041 logical RAW model](raw-ingestion-poc.md) defines immutable receipt
fields, scoped physical-line references and availability/outcome distinctions.
IOP-041 is completed design; IOP-042 supplies storage while the importer journey
remains separate delivery.


## Minimal local principal storage

Accepted [ADR-0024](adr/ADR-0024-local-principal-bootstrap.md) and IOP-027 implement
Users/RBAC-owned `users_rbac.users`: global opaque `user_id` and non-null
`is_active`, without customer/profile/provider data. An explicit migrator seed
creates an active identity or verifies an unchanged active row; it never reactivates
an inactive identity. Forced RLS restricts ordinary seed statements to the explicit
principal. That principal slice delivers no runtime grants, scoped memberships or
role assignments; the subsequent IOP-030 slice is described below.
See the [database guide](../../infra/database/README.md#initial-local-user-seed-iop-027).


## Initial local membership and fixed site grants

IOP-030 implements Accepted [ADR-0025](adr/ADR-0025-local-membership-bootstrap.md):
`users_rbac.organization_memberships` has primary key `(organization_id, user_id)`,
references existing organization/global identity and has non-null `is_active`.
`users_rbac.site_role_assignments` has key `(organization_id, user_id, site_id, role_id)`
and composite foreign keys to membership and site ownership. Only the two fixed
site roles are stored; organization roles and administration remain deferred.
Foreign keys restrict deletion; no lifecycle cascade or restoration is provided.

Forced RLS restricts migrator SELECT/INSERT to explicit principal/organization and,
for assignments, site. Runtime has no grants. Atomic initial seed and strict unchanged
reruns provide installation evidence only; an inactive user/membership must still
deny future business operations independently of stored assignments.


## Accepted POC import batch lifecycle

The [IOP-042 batch model](import-batches-poc.md) defines attempt outcomes, known versus
unknown counts, all-or-nothing admission and explicit retry/reconciliation behavior.
[ADR-0027](adr/ADR-0027-poc-import-publication.md) is Accepted for quota,
cross-module publication and recovery mechanics. IOP-042 implements the Integrations
receipt/outcome, date-claim and dataset-quota tables with forced RLS and narrow
column grants. Original bytes and provenance are immutable through runtime grants;
only a received attempt can become terminal. See the [storage guide](../../infra/database/README.md#internal-import-batches-iop-042).
OIP receiving storage, CSV parsing and host activation were delivered separately
under IOP-045/147/148; they are no longer outstanding runtime blockers.


## POC canonical event aggregates

[IOP-043's logical model](event-aggregates-poc.md) specializes the CSV source
contract: one OIP fact per scoped import/data line, exact reported frequency and
accumulated seconds, all five source dimensions, frozen classification and RAW
provenance. Repeated tuples remain separate facts; no asset/message registry or
individual occurrence is fabricated. Reporting-date labels retain unknown windows.
The model defines logical grouping equality and publication invariants under
Accepted ADR-0023/0027. IOP-147 implements wire references, immutable aggregate
storage and the receiver; IOP-148 adds the relational analytical projection.
The logical design itself is not executable evidence; linked plans provide that.

## Relational Hitliste analytical projection — IOP-148

[ADR-0033](adr/ADR-0033-relational-hitliste-analytics.md) applies the owner's normalized
backup model. The OIP PostgreSQL adapter owns source-specific catalogs in `analytics`.
All keys and FKs below also carry organization/site/source scope.

```mermaid
erDiagram
    sektor ||--o{ fact_hitliste : sektor_id
    bereich ||--o{ fact_hitliste : bereich_id
    bereich ||--o{ betriebsmittel : bereich_id
    betriebsmittel ||--o{ fact_hitliste : betriebsmittel_id
    meldetext ||--o{ fact_hitliste : meldetext_id
    meldung_typ ||--o{ fact_hitliste : typ_id
    meldegruppe ||--o{ fact_hitliste : meldegruppe_id
    immutable_source_fact ||--o| fact_hitliste : import_and_line
```

`analytics.fact_hitliste` stores `datum`, `haufigkeit`, `dauer_sekunden`,
`dauer_original`, the six catalog FKs and `profile_version`. One row corresponds to
one admitted CSV line; repeated tuples remain separate. Equipment IDs identify the
normalized code/area pair and a composite FK prevents mismatched equipment/area
references. All five configured sectors and the explicit unclassified sector exist
in the catalog, including sectors with no observations. The `sektor_id` column
represents the current prepared classification used by the reports.

The profile is configuration; its rules are materialized into the relational model
on publication, explicit historical preparation and authorized startup backfill.
Original CSV and immutable input facts are preserved. Reports join these catalogs
in one scoped SQL snapshot and reject missing/stale projection coverage. Physical
FKs permit transient absence while reconstructing within a transaction; completed
publication and visible reports require complete one-to-one source coverage.

## Operational handover — IOP-168

[ADR-0036](adr/ADR-0036-shift-handover.md) defines site-owned journal entries, exact
external equipment references and immutable attributed revisions. Current snapshots
and revision appends commit atomically; creation request keys are scoped to actor
and site. Equipment references include namespace, code and configured location,
without creating canonical assets from analytics. Authorship and responsibility
reference same-site profiles. Calendar occurrence/deadline dates remain distinct
from server creation instants. See [storage and operation](../development/shift-handover.md).

## M6 runtime records

Workforce stores site-scoped typed settings, worker links, personal schedules and
assignments in `workforce.records`, with append-only `workforce.revisions`. Shift
instances retain their site business date, local hours and resolved UTC instants.
Phone references use stable zone IDs; names and assignment labels are snapshots.
`users_rbac.profiles.deleted_at` hides a logically removed profile while keeping
identity references and journal authors intact. Handover entry tombstones preserve
all revisions. See the [Workforce guide](../development/workforce.md).

## Maintenance and supporting Asset storage — IOP-194

`maintenance.records` retains the current scoped work snapshot and indexed
status/priority/location/asset/ownership/due-date fields. `maintenance.revisions`
contains immutable attributed full snapshots; settings and settings revisions
retain priority configuration changes. Projection and revision appends commit
atomically with expected-revision checks. Optional asset/user references remain
within the exact organization/site; names and labels remain in retained evidence.

`assets.records` retains stable registered identity, code, validation/retirement
state, location and current content; `assets.aliases` constrains active exact source
alias claims; `assets.revisions` retains earlier identity/alias/evidence content.
Retirement is logical. These tables use scoped constraints, forced RLS and narrow
column privileges. Original source evidence remains in its owning module.

The digital-record timeline combines source-owned read results with stable
date/recorded-instant/source/identity pagination and explicit source coverage.
Analytical reporting labels remain date-only daily aggregates with frequency,
accumulated seconds and original import/line references. Alias changes never
rewrite RAW facts. The later IOP-209 local increment adds versioned type/containment/
controller/review sidecars and explicit source-mapping decisions; OIP stores their
derived canonical aggregate links/history on the same publication/review transaction.
IOP-206 separately adds revisioned provisional scenes/placements. Original RAW and
source facts remain unchanged. Automatic physical identity inference, actual plant
composition/survey and precise registered coordinates remain absent or pending.
See [Maintenance/Assets](../product/maintenance-assets.md),
[Asset domain](../product/asset-domain.md) and [Locator](../development/asset-locator.md).


### Linked repair scopes

Maintenance snapshots retain category (legacy records default to Corrective), a
manual repair target, bounded exact equipment identities and reviewed linked-entry
revision/disposition/exclusion-reason references. Multiple evidence identifiers may
refer to one repair zone or a component absent from analytical catalogs. Source
entries remain Handover-owned; no report copy or inferred spatial relationship is
stored. Completion appends both module histories on the existing scoped transaction
through the owning receiver contract. Assignment revisions supply in-app recipient
activity; current unfinished work supplies Start independently of unread state.


IOP-194 review refinement keeps a unique current exact equipment-code asset, with
name equal to code and optional manually recorded within-area group/location details.
Asset verification/retirement states describe identity lifecycle, never location
health. Scoped source catalogs supply exact source/sector/area/code options; new
Handover/analytical aliases use the same asset code. Immutable earlier snapshots
retain historical names and mappings. Known-source initial inventory preparation is
explicitly invoked; no import-time entity inference or spatial placement is implied.

IOP-196 extends Handover JSON snapshots with optional bounded image data URLs and
validated site-person mention IDs/name snapshots. Existing append-only revisions
supply recipient notification instants and assigned-resolution monthly counts; no
new table or migration is introduced. Workforce derives current-actor schedule
statistics from complete bounded records and returns server-owned summary totals.

## Audit records

Accepted [ADR-0017](adr/ADR-0017-audit-model.md) defines versioned records with
stable event identity, explicit scope, actor/initiator, subject, outcome, safe
before/after fields, UTC observation/recording times and operation correlation.
Organization, site and restricted platform-security records remain distinct.
Ordinary runtime writes append; corrections link new records and subject deletion
does not cascade into audit history. No RAW payloads or secrets are copied.

Site Audit retention is 365 days for material changes/maintenance and
the pending platform-security contract specifies 90 days, measured from recording
time. Online expiry/purge does not promise simultaneous backup erasure. IOP-208
implements forced scoped `audit.site_events`, trusted operator-target authority
and narrow inspection/purge functions under ADR-0038. Ordinary runtime has four
deduplication SELECT columns and append-only safe-event INSERT columns; product
profiles receive no Audit browsing. Organization/security capture remains pending.

IOP-199 extends existing Handover snapshots with inclusive Information display dates,
exact Success source/ID/revision references and server-produced completed-record
labels. Source records and their revisions stay with Handover/Maintenance; publication
and authorized selected closures share one pinned transaction. Browser checkpoints
retain only scoped notification IDs/seen times, not record content or permissions.
No new table, migration or canonical equipment identity is introduced.

IOP-275 extends personal `oip.saved_equipment_searches` to allow 1–100 exact
equipment codes per named selection. A forward constraint migration preserves
existing rows, source/user scope, forced RLS, tombstones and the 50-search limit.
