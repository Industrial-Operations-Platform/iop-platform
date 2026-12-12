# IOP visual identity — v1

The owner selected **Meeting preparation** as the platform-wide visual reference
on 2026-09-29, refining the preserved analytical identity from 2026-09-27. Its font,
navy headings, muted labels, white bordered surfaces and restrained blue actions
apply to Start, Shift Handover, report details, Data Analysis, forms and administration.
New and generated code must reuse this identity. Change it only on explicit owner
request; record revisions here and inspect desktop and narrow layouts.

## Canonical implementation

[`identity.ts`](../../apps/web/src/design/identity.ts) is the single source for palette,
typography, spacing and card tokens. The shared `IdentityRoot` (also used by `AppShell`) exposes these as `--iop-*` CSS
variables; the ECharts adapter imports the same tokens. Both are outer adapters:
style choices do not enter domain/application code. Extend semantic tokens here
instead of adding disconnected literal colors to components or chart options.

| Role | Value |
| --- | --- |
| Canvas / surfaces | `#f3f6f9` / `#ffffff` |
| Primary text / secondary text | `#172b43` / `#5e6e83` |
| Borders / primary action | `#dce5ed` / `#0876ca` |
| Active navigation surface / text | `#e8f3fc` / `#096faf` |
| Frequency / duration charts | `#138df4` / `#164f84` |
| Comparison sequence | `#138df4`, `#2424a5`, `#f3773d`, `#147e8a`, `#a755ad` |
| Heatmap low / high | `#e8f4ff` / `#0875cc` |
| Locator frequency / alarm-time markers | `locatorFrequency`: `#c45a18` (light), `#ffad7d` (dark); `locatorDuration`: `#934bb0` (light), `#d49ee5` (dark) |
| Sphere activity scale | `locatorSphereZero`: `#16a34a`; `locatorSphereLow`: `#f5d442`; `locatorSphereMedium`: `#f07c16`; `locatorSphereHigh`: `#e00000` in both appearances |
| Better comparison ink / surface / border | `#18734a` / `#eef8f2` / `#b9dec8` |
| Worse comparison | Existing error ink / surface / border tokens |
| Warning metadata ink / surface | `#805500` / `#fff5d6` |
| Keyboard focus | `#ad6e00` (light) / `#ffd074` (dark) |
| Divided disclosure headings (preserved baseline) | `#174e69` |

Use Inter with system-ui/sans-serif fallback. Keep white, lightly bordered cards,
navy figures, muted labels, restrained blue actions, flat backgrounds and no gradients. Anchored account/activity popovers alone use
the subtle shared shadow introduced in IOP-192. Report cards use 8px corners; metric cards use 7px corners, 19px
padding, 29px figures at weight 650 and 14px gaps. Existing narrow-screen reductions
remain in the shared [component stylesheet](../../apps/web/src/design/components/components.css).

Under the owner's [IOP-260](../planning/items/IOP-260-sensor-metric-highlights.md)
request, Locator analytical markers use orange frequency and violet accumulated
alarm time, distinct from blue/teal component materials. The owner's
[IOP-262](../planning/items/IOP-262-dual-progress-rings.md) choice uses two flat
concentric progress rings: outer frequency and inner alarm time. Each colored arc
is proportional to its value relative to that measure's selected maximum, using
the same labelled zero-to-maximum scale across all scenes. Neutral full-ring tracks
stay neutral during selection. Under the owner's
[IOP-271](../planning/items/IOP-271-sensor-analytical-rings.md) correction, uniquely
registered components retain empty tracks even without selected analytical data.
Hover values distinguish measured zero from unavailable data; absent coverage never
creates colored arcs or surface points. Unregistered or conflicting placements
without activity have no tracks. These marks have no vertical volume or physical-size claim.
Component selection uses the shared gold focus color and an outline while
preserving metric colors. Hover labels show exact component/source identifiers
and available values in both appearances.

The owner's [IOP-265](../planning/items/IOP-265-spatial-activity-surfaces.md)
terrain references add **Frequency surface** and **Alarm-time surface** alongside
the default **Dual rings**. The analytical surface and its labeled scale use
a continuous violet/coral/yellow ramp: shared `locatorSurfaceLow` (`#431c76`),
`locatorSurfaceMid` (`#e85b63`) and `locatorSurfaceHigh` (`#ffe66b`) in both appearances.
Height and color compare the chosen measure with its maximum across the selected
scenes; the interpolation does not add neighboring values. Under the owner's
[IOP-266](../planning/items/IOP-266-3d-navigation-surface.md) refinement, color
continues over the full scene plane, with the low ramp color as an illustrative
background outside local contributions. This background does not establish
measured zero and cannot select an invented source. Retain exact-value dots and
identify missing data separately from zero. Surface
height is a visual scale, independent of physical dimensions. Controls, typography,
component materials and gold selection retain the existing shared identity.

Under [IOP-267](../planning/items/IOP-267-surface-sensor-highlight.md), selected
surface dots enlarge and use the shared gold focus color with a contrasting
canvas-colored halo drawn above terrain. Their positions and the surface ramp
remain unchanged. Equipment-chart hover previews an explicit current-scene
placement without moving the camera; leaving restores persistent selection.
Multiple placements require a prior explicit choice. The same highlight persists
after choosing the 3D location action, including known-zero anchors.

Under the owner's [IOP-287](../planning/items/IOP-287-sensor-activity-spheres.md)
request, **Frequency spheres** and **Alarm-time spheres** add one sphere at each
explicit component origin. Under the owner's
[IOP-288](../planning/items/IOP-288-sphere-intensity-transition.md) refinement,
compare with the shared selected mapped maximum so differences
remain visible in distant views. Stronger values retain greater opacity throughout
the sphere. A continuous radial fade connects the opaque center to a transparent
edge; the exact-value dot stays opaque in the same intensity color. Label this
display scale with the measure and maximum across all selected scenes. Actual
selected-total percentages remain unchanged in hover/details, including equipment
without a location in that denominator.
Under [IOP-289](../planning/items/IOP-289-sphere-activity-colors.md), the sphere
palette runs green → yellow → orange → intense red using the shared sphere tokens
above. The exact same four stops drive the core, cloud and legend. Green is measured
zero for the chosen reporting period/measure; red is the selected mapped maximum.
Known zero uses a green opaque core without an activity cloud; unavailable or invalid
data has no sphere. The separate surface palette remains violet/coral/yellow. Sphere radius
is a fixed visual aid, with no physical influence claim. Gold halos supplement
body selection without changing analytical color. Exact hover/selection facts
include the contribution percentage. The diffuse boundary cannot select an
invented source or obscure neighboring source picking.

Under [IOP-291](../planning/items/IOP-291-sphere-floor-clipping.md), sphere
clouds, opaque cores and gold halos are clipped at the horizontal base surface.
Nothing below that height is rendered or pickable, even with the base hidden.
Origins, intensity colors and the fade above the floor remain unchanged.

IOP-266 groups the shared scene camera controls into visibly labeled movement,
orbit, zoom and view sections. Movement/orbit arrows form separate cross-shaped
pads, with the existing 44px shared buttons. A compact native preset selector
offers four isometric orientations and six orthogonal views, replacing the separate
top/bottom buttons. Presets keep the current target and distance; reset explicitly
returns to the overall scene. Groups wrap as units on narrow screens; editor
controls stay bounded so the model retains visible space.
Keep the preset selector within its group without feature overrides of shared
controls. When rendering is unavailable, omit unusable camera controls and retain
reachable editor reference imagery in the bounded viewer.

## Selectable appearance and balanced layout — IOP-202

The owner requested platform-wide dark mode and visual/code consistency on
2026-10-09. The table above is the light palette; `darkIdentity` supplies the same
semantic roles on a `#101a28` canvas with `#1a293c` surfaces, `#e3edf7` text and
`#a4b5c9` supporting text. Existing white-surface rules describe light appearance;
workspace surfaces, native controls, popovers and dialogs use the selected semantic
surface in either mode. Do not invert screens or add feature palettes.
Primary buttons use independent `onPrimary` ink; notification counters use
`onAttention`. Modal backdrops/shadows use independent `overlay` ink, so a dark
dialog dims its context rather than whitening it. Muted and primary light tokens were adjusted for readable normal
text on their intended surfaces. Semantic text contrast is checked at 4.5:1 in
both modes; color continues to accompany explicit labels.

The account menu places Appearance beside Language, above sign-out. Light/Dark
overrides are explicit; System follows the device, including live changes.
The browser stores `iop.appearance`, restores it before mounting the application
and synchronizes other tabs. When storage is unavailable the current session
remains usable. This is a browser preference, not a remotely stored account field.
`IdentityRoot` and chart adapters subscribe to the same appearance. Axes, legend,
tooltip, heatmap and zoom colors use the selected identity; analytical values and
permissions remain independent of appearance.

The approved public introduction keeps dedicated stable illustration tokens;
its Sign in/About dialogs follow the selected appearance. Workspace content is
centered within a shared 1600px bound on large screens. Metric labels/figures and
captions center; section headings, form labels and narrative prose retain their
reading hierarchy. Supporting page descriptions use a 72-character reading bound.
Shared tables use semantic column alignment and stable left-aligned `TableText`
prose under the IOP-214 refinement below. Controls reuse shared
hover, placeholder, disabled and keyboard-focus treatments in both modes.
Native select options and groups use explicit opaque `surface` backgrounds and
`ink` text, with `muted` text for disabled choices. This also applies when compact
filters or account rows use transparent closed controls. Keep native selection,
scrolling and browser/OS highlights. See [IOP-227](../planning/items/IOP-227-dropdown-contrast.md).

See [IOP-202](../planning/items/IOP-202-platform-quality-theme.md) for desktop/narrow
rendering, preference and regression evidence.

## Typography and hierarchy

### Owner-requested presentation home — IOP-201

The owner requested a minimal, modern interactive presentation home on 2026-10-09.
For the signed-out introduction only, use the original navy/blue/white palette
on a navy canvas with subtle radial light, translucent illustrative surfaces,
layered vector depth and gently animated background geometry. The shared `introTitleSize`
and `introTitleLineHeight` tokens provide the larger presentation heading; the
existing font remains unchanged. This scoped refinement permits these effects
on the public introduction while workspace cards, headings and controls retain
the flat identity above. Shared appearance-aware dialogs contain sign-in and About content.

The first view has concise copy and three selectable visual modules: Data Analysis,
Maintenance and Workforce. Detailed module/workflow prose belongs in About.
Only an explicit Sign in action reveals existing access controls. Decorative
illustrations never claim live operational data. Respect system reduced motion and
make module selection available through labelled keyboard buttons. The owner
removed the manual pause/resume control in [IOP-212](../planning/items/IOP-212-entry-recovery-filters.md);
normal decorative animation continues automatically. See [IOP-201](../planning/items/IOP-201-platform-landing.md).

The owner's foreground-only refinement replaces the cube and tilted labelled cards
with six upright, unnamed capability glyphs around the platform mark. Signals,
distribution, equipment, people, planning and history are illustrative features;
module selection illuminates the relevant glyphs and paths, with history shared
across all three selections. Keep the approved background, palette and movement.
The owner-supplied IOP gear/pulse logo from IOP-229 replaces the original Unified
Record mark. The same PNG artwork is used in the header, workspace shell,
decorative hub and favicon, preserving its 3:1 proportions and alpha transparency.
Preserve small size legibility, keyboard module selection, optional parallax and
reduced motion.

Use the existing `Inter, system-ui, sans-serif` stack. Inter is not bundled; when it
is unavailable the same system fallback applies to every view. Do not load a
feature-specific typeface. Sizes below are CSS pixels before browser zoom.

| Semantic role | Token / value |
| --- | --- |
| Page title | `pageTitleSize`: 28px; `headingWeight`: 700 |
| Section / card heading | `sectionTitleSize`: 16px; `headingWeight`: 700 |
| Clickable entry-summary title | `bodySize`: 14px; `labelWeight`: 600; `link` ink |
| Body, actions and standard fields | `bodySize`: 14px |
| Meeting card metadata | `captionSize`: 12.8px; muted ink |
| Compact tables / filters | `compactSize`: 12px |
| Fine print / analytical labels | `smallSize`: 11px |
| Uppercase page context | `eyebrowSize`: 10px |
| Emphasized labels | `labelWeight`: 600 |
| Content panel padding / action separation | `panelPadding`: 20px / `sectionGap`: 16px |

Existing chart titles, brand and metric roles keep dedicated shared tokens rather
than becoming alternate module themes. All stylesheet font sizes, weights, families
and line heights must inherit or use canonical tokens. Colors must use semantic
palette tokens; blue identifies primary actions, links and active navigation, while
report text and section headings remain navy. Clickable entry-summary titles use
blue link ink and semibold weight to distinguish them from bold category headings.
Preserve meaning without depending on color alone.

Use `PageHeading` consistently in overview and detail screens. Detail navigation
includes the module, current tab and current-page label inside the same heading;
retain its context, type scale and description. The tab breadcrumb returns to that
view with its selection intact; the module action explicitly returns home. Use shared `Panel`, `Button`, `Field`
and `Disclosure` variants for report content, actions and history. The detail action
row keeps a visible gap after the latest-update divider. Journal and Meeting
preparation use one feature-owned summary-card component, with a bordered clickable
surface, semibold blue title and semibold muted department. This applies to Journal, Meeting
preparation, Daily overview and the meeting open-issues list. Do not recreate that presentation
as a blue-link list with separators in another tab.

The workspace shell supplies profile-aware navigation; features supply their content.
Start includes operational summaries and optional analytical evidence. Module tabs
use the shared bottom navigation; embedded summaries use its inline placement. This contract governs their appearance rather than
fixing a particular set of pages or permissions.

Verification includes stylesheet identity guards, architecture checks, browser
comparisons between Meeting preparation and detail, responsive overflow, actual
module navigation and manually inspected screenshots. The opt-in
legacy fixture preview is outside this identity baseline.

### Personal operational presentation — IOP-198

Start places Profile above Your assignment. Day/Week controls and the date field
share one toolbar; day/week switching reuses the loaded week and keeps the
department summary visible. Assigned maintenance is embedded below shifts,
using two desktop columns and one narrow column. Titles and repair/location
context stack above wrapping status/priority/date metadata; badges and dates
remain whole. The selected date-only due period retains overdue and undated work.
Technicians open assigned work through Start or notifications; their sidebar
does not include Maintenance. Other delivered profile navigation remains scoped.

The owner's IOP-222 refinement keeps Profile as the first content card in both
operational and Administrator Start. Active Information follows it in a shared
Panel with a count, refresh action and at most three expanded summary cards.
Use the shared card presentation with original notice text, publication and
display-through dates; omit issue-state metadata for these notices. A labelled
collection action opens all active notices in the shared dialog, retaining detail
navigation and pagination. Keep site-wide scope independent of department filters.

Meeting category headings group label/count with an 8px gap and retain the add
action at the right. Under the owner's IOP-224 refinement, category panels match
their row peers in three desktop columns and two medium-screen columns. Empty
messages center in the available body while headings/actions remain at the top.
The single-column mobile layout uses natural panel heights around the bounded
collection bodies introduced by IOP-228. Activity notifications
group title/unread count and read/refresh actions above a separately scrollable
feed of bordered cards. The anchored panel remains viewport-bounded and preserves
Escape/focus return and native keyboard controls. Reuse existing tokens and
shared components throughout. See [IOP-198](../planning/items/IOP-198-start-assignment-layout.md)
for scope and desktop/narrow evidence.


## Reusable component contract

`MonthMultiPicker` uses the shared viewport-bounded, start-aligned Popover, a native
year select and a horizontally bounded year timeline with selection counts. Under
the owner's [IOP-285](../planning/items/IOP-285-date-timeline.md) request, native
button modes offer individual months in a three-column, twelve-month checkbox
grid, a whole available year, or an inclusive month range across years. Unavailable
months are disabled or skipped; no-import periods do not become measured zero.
Selected months and modes reuse active surface/ink. Keep selections across years,
per-year mixed/all state and bulk/clear/latest-month actions. Summaries use localized
month names, bounded counts and range/year coverage. Dates stay above the analytical
breakdown; one final Apply submits the draft. The executive `MonthPicker` retains
its deliberate single-month native select. Popovers reposition when mode content
changes size; preserve Escape/focus return and desktop/narrow light/dark behavior.

New frontend presentation must reuse the public
[component library](../../apps/web/src/design/components/README.md), now consumed
by both the active import screen and analytical reports. Controls, surfaces, metrics,
disclosures, tables and navigation own their appearance in that library; they must
not depend on analysis CSS classes or customer fields. Extend an existing semantic
variant before introducing a second style for the same UI purpose.

The library is a React presentation adapter within ADR-0032, not a domain or API
package. Feature adapters compose its slots and pass values/events; data fetching,
report policy, permission decisions and ECharts remain outside the shared library.
The analysis stylesheet now holds only feature arrangements and chart dimensions.

Executive Overview composes ranking/matrix above daily trend/comparison cards.
`ComparisonCard` uses the existing metric surface with semantic better/worse variants;
neutral and unavailable states keep the baseline. Always pair color with comparison
text. `MonthPicker` reuses labelled native select styling; KPI settings use the shared
collapsible panel and controls. These are stable additions to identity v1.

`SideNavigation` keeps the existing active surface/ink for the selected page.
`SortableHeader` uses a single text button in each table heading, with direction
and priority beside the label. Native month/message/file selects open from the full
field and support keyboard arrows and scrolling; do not replace them with manual
text entry. Source-row tables belong to administration, outside report templates.

### Operational control refinement — IOP-215

The owner's 2026-10-20 request keeps table filter indicators muted until hover,
keyboard focus or an applied filter. Keep the icon visible, its accessible name,
pressed state and keyboard target; active filters retain the shared blue tint.
Improvement Tracking's Status and Owner filters use the same inline caption,
divider and value treatment as Department / Halle, through `iop-context-field`.
Area overview entry titles align with their supporting text at the left edge.
Maintenance board cards show a grab cursor only when editable; eligible destination
columns receive the shared active tint during a drag. Opening the card retains the
keyboard-accessible status actions and required transition evidence.

Start's weekly assignment uses seven minimal weekday/date columns with shift and
zone, contained in a horizontal viewport on narrow screens. My day leader cards
pair subtle shared success/info accents with explicit availability/shift labels;
color never supplies availability alone. Primary-group rosters expand in place,
and configuration reuses shared controls for leader membership and technical levels.

## Operational hierarchy — IOP-180

The owner requested a more readable Start and Journal on 2026-09-29. Preserve the
palette and flat surfaces; use emphasis purposefully:

| Information | Reusable treatment |
| --- | --- |
| Selectable operational totals | `ViewNavigation placement="tabs"` combines labels and small count badges in an equal-width row with a blue active underline |
| Summary explanation | `iop-metric-description`: short muted caption under the figure |
| Department/location | Semibold muted caption, subordinate to the blue entry title |
| State and count | `Badge`: neutral, info, attention or success with explicit text; color never supplies the meaning alone |
| Equipment reference and due date | Semibold ink; dates retain labelled date-only values, with no browser-inferred overdue state |
| Supporting preview | Muted excerpt, at most two lines; full text remains available in Details |
| Embedded view selection | `ViewNavigation placement="inline"` for compact selectors; `summary` for descriptive selection cards, with an explicit selected outline and underlined label |
| Collection/history action | `CollectionAction` with visible label, count badge and directional cue |
| Manual reload | `RefreshButton` with icon, visible text, disabled/busy state and reduced-motion support |

Start uses the feature-owned `EntrySummaryCards` expanded variant. Journal and
Meeting keep the compact title/department variant. Both share title, location,
border, hover and keyboard-focus treatment. Do not create parallel preview-card
styles. Keep arbitrary report text intact rather than attempting to bold matching
customer words inside prose. Attention is a report-based signal, not equipment
health. Existing semantic error tokens provide restrained attention emphasis.

Show one Start collection at a time with at most three entries and an explicit
shown/total count. Open reports excludes attention entries under IOP-196; highlights
follow the assigned or explicitly browsed department. Empty collections show an explanatory state. Ordinary
buttons preserve Tab/Enter/Space navigation without claiming ARIA tab semantics.

## Bounded card collections — IOP-228

Growing card collections use the shared `iop-card-collection` body and
`cardCollectionMaxHeight` token: at most 26rem or 60% of the viewport height,
whichever is smaller. Short and empty collections retain natural height. Keep
panel headings, totals, filters and pagination outside the scrollable body. Apply
this to Maintenance, Shift Handover, Area Overview, Workforce card grids and
Digital Asset Record timeline cards. Existing bounded tables, Locator lists and
dialogs retain their dedicated viewports.

Collection bodies accept keyboard focus (`tabIndex={0}`), reserve scrollbar space
and include padding for the shared focus outline. Preserve responsive columns,
full record access and aligned category panels. Related reports scroll once at
their outer collection rather than nesting independent scrolling card bodies.

## Operational collections — IOP-181

Start combines counts and navigation in three compact, equal-width tabs, without a
second row of duplicate metrics. Native department selection sits in a compact,
labelled filter surface. Tabs remain in one row on narrow screens, allowing their
contents to wrap while keeping all three choices visible. Neutral highlights do
not imply successful equipment health.

Department matrix uses a white bordered viewport, sticky muted column headings,
shared state/category badges, labelled date columns and bounded detail excerpts;
full prose remains available through the entry title. Keyboard users can focus and
scroll the viewport. My entries reuses expanded summary cards in a responsive grid,
with entry date, responsibility and due dates. Shared tokens supply all
colors and typography; no urgency is inferred from the browser clock.


## Entry detail and neutral selection — IOP-182

Start uses white surfaces and neutral counters; semantic urgency colors remain
on entry status badges. IOP-183 supersedes the original outlined selection cards
with compact tabs as specified below.

Entry details preserve the summary hierarchy through location, state/condition
badges and emphasized equipment codes with an explicit unverified label. Full
prose and challenge/cause/measure appear beside a neutral facts panel for ownership,
references and labelled dates; both stack on narrow screens. Recorded metadata is
muted, actions remain separated, and historical revisions use bordered disclosures
with the same complete content layout. Reuse shared tokens and components.

## Compact Start tabs — IOP-183

Use shared `ViewNavigation placement="tabs"` for the Start categories: one row
filling the available width, equal-width controls, standard body labels and small
count badges. Mark the active category with the shared blue bottom border and navy
text. Remove card descriptions and large figures. On narrow screens, wrap label
and count content within the row; preserve native button keyboard behavior and
visible focus. Counts continue to show the full existing collection totals.

## Platform mark and localization

IOP-229 replaces the earlier IOP-184/201/216 mark with the owner-supplied
[gear/pulse logo](../../apps/web/public/iop-logo.png), reused by `PlatformMark`,
the introduction and the browser favicon. Preserve the supplied navy lettering,
turquoise pulse line, transparent negative spaces and 3:1 proportions. All branding consumers
use the same `gear-pulse-transparent-v1` URL revision; the Docker web server revalidates the
logo and entry HTML after rebuilds. German and English interface text share the presentation
dictionary; localized text must use the same component hierarchy and tokens.

## Shared navigation and compact account controls — M6 refinement

All page titles start with the section name. Do not place platform/module labels
such as IOP or Operations above them. `PageHeading` deliberately has no eyebrow
property. Operational sections use shared `SectionHeading`: the section returns
home, the subsection returns to its collection and Details marks the current page.
Clicking the active sidebar section also leaves its detail view. Do not add a Close
button as the only navigation out of an operational detail page.

Use the shared icon-only `RefreshButton` for reload actions, with an accessible
name, hover title, disabled busy state and reduced-motion support. Keep date and
reload controls aligned. Account name and role occupy two readable lines inside the
opened menu. IOP-193 uses an initials-only trigger and compact DE/EN language/profile
selectors, with logout last in the anchored panel described below.

The generic `CompactSelect` supplies the inline caption, divider and native-select
surface. `DepartmentScope` wraps it with the existing department defaults; Actions
Status/Owner use the same surface and SearchControl can opt into a compact caption.
The wrapping toolbar uses plain FilterForm composition without a second full-width
panel; other forms retain their default surface. Photoelectric Locator geometry
uses the existing `chartTeal` accent with a text legend, separate from reported
problem and selection emphasis. This identifies component kind, never live health.

`DepartmentScope` is the common department/Halle selector for Start and Shift
Handover. Use its compact white bordered surface, muted inline label and semibold
value as specified in the IOP-191 control contract below; feature adapters supply
choices and filtering behavior. Use shared labelled facts
for Workforce details instead of concatenating all fields into a prose line.

## Administration and Workforce consistency — IOP-185

Action variants share spacing, radius, height and focus behavior; color expresses
priority or destructive intent. `DeleteButton` supplies a labelled trash icon.
Form footers use `iop-form-actions` to separate Cancel/Save from editing controls.
Use the common bordered, keyboard-scrollable `TableViewport`, muted sticky headers
and row hover/focus treatment across modules. Every column/group header, including
the first, originally centered horizontally and vertically. IOP-214 refines this:
text columns align left, comparable numbers align right with tabular numerals, and
states/dates/action groups retain centered metadata alignment. Set matching
`data-align="text|number|status"` roles on headers and cells; unannotated matrices
retain their centered context headings. Body cells remain vertically centered.
Use stable left-aligned `TableText` for prose at every width. Features may set
column widths but should not recreate the table
theme. More than three tabs use a
horizontal viewport on narrow screens to prevent label collisions.

Keep logout last inside the account menu, after identity and language. Administration summarizes
persisted account activity and the latest source file; management belongs in its
own sections. Account details contain the editable fields; list rows keep compact
access actions. Workforce uses date groups with shift subcolumns and daily shift
headings above leader cards. Configuration Add actions sit beside section headings,
with Save in a separated footer. These refinements preserve identity v1 tokens.

IOP-186 corrects summary-card alignment: compact and expanded handover cards use
one full-width content column, aligned to the left padding, with bounded wrapping.
Daily leader shift headings center in both axes; personal schedule names use the
shared blue, semibold body role, with muted state badges and caption-sized data.

IOP-187 makes Weekly plan and the Other zones zone-by-shift matrix compact: each
assignment shows the person name and a small accessible phone icon only when a
phone is assigned. Hours, zone labels and phone details remain available through
the person action; matrix headings supply shared context. Users keeps bounded
name/profile column widths instead of stretching the gap across the screen.
Shared badges use 1px vertical and 3px horizontal padding, and operational summary
cards use a uniform light border without a darker top stripe.

The owner's IOP-187 refinement centers matrix headers, including Date and Zone;
IOP-214 adds semantic alignment for ordinary record and analytical columns.
Department matrix title buttons start at the left while their supporting metadata
stays centered; long details follow the shared prose rule, and status badges stack
vertically. Daily shift leaders show names only beneath their shift heading;
floating support/maintenance cards show name and shift, with full information in
Details. My entries emphasizes entry date and responsible name with semibold navy
text. Handover category badges use green for Successes, red for Problems, amber
for Safety and blue for Information/other configured categories. Stable IDs select
presentation tone in the Handover adapter; configured labels remain unchanged.


IOP-188 removes duplicate visible table captions where a section title already
identifies Department matrix, Users or Weekly plan; each table keeps an accessible
name. Standalone captions use section-title size, navy ink and section spacing.
Department matrix centers date values as an explicit first-column exception and
reserves compact widths for short metadata, giving narrative columns more room.
Users places name and username on adjacent lines, provides name/username search
and shared three-state sortable headings, and edits only through a labelled pencil
button next to Delete. Account-name self-editing in the shell remains separate.

IOP-190 places Meeting preparation first, followed by Journal, Department matrix
and My entries. Journal and meeting share the selected calendar day; carry-forward
Problems/Performance live in a separate Department status disclosure. Matrix headings
pair their centered label with a compact shared `FilterButton`, except What? and
Details. Active criteria remain visually marked and their controls stay available
when a selection returns no rows. Filter dialogs reuse the shared modal and form
controls, with each Clear filter action limited to that column.

User search uses the shared `SearchControl` beside the Users heading. The icon
reveals an aligned input with immediate keyboard focus; closing it or pressing Escape
clears the search and returns focus to the icon. It wraps below the heading when
needed on narrow screens. Sorting remains independent of search visibility.


## Mandatory compact controls — IOP-191

The owner refined the compact control style on 2026-10-02 using the supplied compact
interface image as inspiration. These rules supersede IOP-191's initial stacked date
caption and full-width department surface. The existing Inter/system font, navy ink,
white surfaces and blue navigation accents remain canonical; the reference does not
change the platform name, module structure or permissions.

- All calendar-day selection uses `DateField`, including filters and editing forms.
  The visible label sits to the left of the native date input, vertically centered.
  Keep calendar-day strings, native picker/keyboard editing, labels and constraints.
- `DateField` and `DepartmentScope` share `iop-context-field`: a content-sized white
  surface, light border, 8px corners, 44px minimum height, muted semibold caption and
  navy semibold value separated by a subtle divider. Department values are bounded
  to 16rem; date values to 10rem. Both may shrink within their container.
- Department selection must not stretch across the page, including when used alone
  on Start, My entries or Department matrix. Group department then date in
  `iop-scope-toolbar` with a 10px gap, without a second enclosing card. On narrow
  screens wrap whole fields to the next row while keeping each label beside its value.
- Add and refresh use the same neutral `IconButton` treatment: 44px square target,
  20px line icon, 1.7-unit rounded stroke, navy ink, white surface, light border and
  8px corners. `AddButton` shows a plus; `RefreshButton` shows a single circular
  arrow. Shared search uses the same treatment. Preserve accessible names, titles,
  disabled/busy state, keyboard focus and reduced-motion behavior. Blue filled
  buttons remain for explicit form submission and other primary text actions.
- Workforce's heading groups Date, refresh and the Assign plus with equal gaps and
  aligned centers. Do not add a stacked caption or a separate colored Assign button.
- Feature styles must not override compact-control selectors or recreate native date
  inputs. Reuse shared tokens and components. Change this contract only through an
  explicit owner-requested update with desktop/mobile evidence.

`npm run check:design --workspace @iop/web` enforces token use, shared dependency
boundaries, calendar-field reuse and ownership of compact-control styles. It is a
required part of `npm run build --workspace @iop/web`, including the Docker build.
Browser checks enforce bounded width, inline labels, adjacent department/date
controls, matching toolbar actions, overflow and keyboard behavior. Static checks
alone do not replace visual review.

Available profiles use four compact cards with navy role titles and muted capability
summaries. The labelled plus beside user search opens the shared modal with creation
guidance and inline failure feedback. Keep initial credentials visible after success
until dismissed. My day prioritizes assigned shift, duty and hours, with person,
zone and phone as supporting labelled facts. Retain separately labelled availability
when its hours differ or no assignment exists. Journal category collections keep
clickable section/view/category breadcrumbs through entry details, preserving day
and department on return. Forms use the common separated action footer.


## Operational cards and account menu — IOP-192

The owner's 2026-10-02 refinement uses one expanded entry-card design for Start and
My entries: three columns on wide desktops, two on medium screens and one on narrow
screens. Preserve bounded previews, full entry access and explicit totals. Category
and a directional cue lead the card, followed by the blue title, location, state,
equipment, excerpt, labelled date/responsibility and due/feedback footer. Use compact
spacing and semantic tokens; do not infer urgency from dates. Meeting category cards
retain the title/location variant within their own category columns.

All New entry launchers use `AddButton`; Search history uses `IconButton` with the
shared search glyph. Keep accessible labels/titles even though visible text is
removed. Form submission actions remain labelled. Do not recreate these actions
with filled text buttons in another view.

IOP-193 refines the account trigger to a circular initials-only avatar with a labelled
44px target. The name and actual role appear only inside the opened panel. `Popover`
provides a compact anchored white panel, light border,
8px corners and the shared `popoverShadow`; it never blurs or blocks the workspace.
Profile, language and authorized View as controls stay together, with logout last
and semantically red. Do not add a Settings item without an implemented destination.
Use ordinary button/select Tab navigation, initial focus, Escape restoration and
outside-click dismissal. The notification bell sits immediately before the account
trigger; its count has a textual accessible equivalent. Notification and account
panels use the same surface and typography. The logo/favicon uses the
owner-supplied gear/pulse artwork under IOP-229; IOP remains the name.

Department matrix uses shared `Table variant="records"`: quiet alternating surfaces,
a stronger sticky header, comfortable cell padding and hover/focus highlighting.
Preserve centered headings and date values, left-aligned title buttons, centered
supporting metadata and vertical state badges. Prose uses the IOP-214 stable
left-aligned `TableText` rule. Keep native semantic tables and keyboard-scrollable viewports.


## Compact account rows and operational matrix — IOP-193

The account panel is bounded to 19rem with 4px outer padding, a compact identity
header and 44px minimum interactive rows. Profile, language, authorized View as and
logout retain their order. Language shows only DE/EN; View as pairs a left label with
its current profile in a right-aligned native select. Opening the select offers all
existing authorized preview choices directly. Avoid a second disclosure button,
duplicate identity beside the avatar or full language names. Keep keyboard focus,
Escape/outside dismissal and visible sign-out semantics.

The matrix caption distinguishes pending work/today's updates from explicitly
searched history. Ordinary column filters keep the operational scope; Clear search
restores it after historical search. Table alignment and shared controls are unchanged.

## Personal Start and daily controls — IOP-196

Profile uses a token-based initials avatar, role badge, labelled department/team,
compact personal figures and accessible shift-share progress bars. Assignment uses
shared DateField/inline Day–Week navigation and dated duty surfaces. Administrative
Start retains its role-specific account/data summary alongside personal cards.

Assigned-department content has a separate Explore other departments disclosure.
Attention and Open reports are disjoint; highlights follow the same department.
Place the meeting/daily date beside its section heading, with Today's reset action.
Current pending topics remain in their separate disclosure. Category add icons and
Maintenance completion dialogs use shared controls, visible focus and narrow layouts.
Image previews preserve their aspect ratio and never widen their card/page.

## Handover category workflow presentation — IOP-199

Meeting preparation and the personal Journal share the Handover workspace; the
Journal replaces My entries and uses its expanded personal summary cards. Meeting
preparation retains compact cards. Populated category panels may span two desktop
columns and return to one on narrow screens. Information and People headings use
accessible shared buttons to expand full content or the existing dated Workforce
view in the shared Dialog. Information also appears above personal Start content
for every profile, independently of department selection. Forms reuse shared fields,
date controls, existing image previews and completion confirmation controls.
This supersedes earlier navigation/density statements for the affected views.

## Desktop consistency — IOP-214

The owner authorized the review remedies on 2026-10-15. Preserve the palette,
type scale, shared compact controls and mobile baseline. Use `PageStack` for a
consistent section gap and `DetailFacts` for labelled, wrapping detail metadata;
bound narrative text with `iop-prose`. Forms retain the separated shared action
footer. Operational collections use `Table variant="records"`; evidence tables
may remain compact. Text and numeric alignment follow the semantic roles above,
superseding prior global centering and conditional justification for those cells.

The desktop rail scrolls navigation independently on short screens; IOP-216 moves
its brand into the shared header as described below. Native date/select controls inherit selected appearance. Weekly
Workforce defaults to seven day columns with labelled shifts stacked within each
day; Shift columns retains the expanded matrix. Sorting a partial page must never
imply ordering the complete server collection. Applied filters, clear/reset actions,
loading/empty/error states and loaded/total counts remain explicit.

The host defers the analytical workspace and its chart rendering until entered;
its loading fallback is announced. This changes delivery timing only, not analytical
selection, totals or permissions. See [IOP-214](../planning/items/IOP-214-desktop-consistency.md)
for rendering and regression evidence.

## Record title alignment — IOP-220

In Operational Overview source results, formal Shift Handover record cards and
Improvement Tracking action rows, blue record titles start at the existing padded
content edge. Inset their supporting descriptions and metadata by 8px to make the
title/content relationship clear. Title buttons have no additional inline padding
or inline border width; retain their minimum target height, visible keyboard focus,
left alignment and wrapping. Other Handover card variants retain their layout.
See [IOP-220](../planning/items/IOP-220-record-title-alignment.md) for evidence.

## Workspace header and platform mark — IOP-216

The owner's 2026-10-20 request refines the brand placement, icon and navigation
alignment. The shared desktop header has a 72px minimum height and spans the workspace: the platform mark
and supporting platform name align at the left, while search, notifications and
account controls share a centered row at the right with the standard toolbar gap.
Keep the supporting platform name on wide screens; hide it when space is limited.
The owner's IOP-229 follow-up centers that name below the logo with a compact
2px gap in both the workspace and public introduction. Retain the shared caption
typography and existing English/German translations; the measured workspace
header grows to contain the stacked brand without overlapping navigation.
The brand remains a labelled action back to Start. IOP-229 replaces the previous
Unified Record SVG with the owner's navy IOP gear and turquoise pulse-line PNG at
`apps/web/public/iop-logo.png`, shared by introduction, workspace and favicon via
the `gear-pulse-transparent-v1` URL revision. Display the full 3:1 artwork without
stretching or repeating the IOP wordmark. The owner explicitly requested a new
image without the white background: preserve actual alpha in the canvas, gear
center and letter counters. On the navy introduction and dark workspace, the
shared invert/hue-rotation filter lifts the lettering and retains a cyan pulse;
never restore a white tile. The shared logo is 144×48px on desktop, 96×32px on mobile and
84×28px at 360px and below; the decorative hub uses 120×40px.

The desktop rail begins below the header, uses 220px width (200px on compact
desktops), compact 44px minimum targets and consistently left-aligned labels.
Active navigation retains the existing blue surface and ink; hover is restrained.
At narrow widths, keep the brand and actions in the top header and place all module
destinations in one keyboard-accessible horizontal scrolling row beneath it.
Expanded search and native demo selectors may occupy another header row; the rail
follows the measured header height. Search results stay inside the viewport at
intermediate and narrow widths. Preserve the shared typography,
palette, focus treatments and anchored account/notification surfaces in both modes.
See [IOP-216](../planning/items/IOP-216-shell-branding.md) and
[IOP-229](../planning/items/IOP-229-platform-logo.md) for validation evidence.

IOP-230 keeps collapse and expand controls in the same position with identical
44px targets and shared text-button styling. The owner selected double right
chevrons for opening, paired with the existing double left chevrons for closing.
Use a 12px desktop/8px compact left inset in both states, compensating margins to
preserve the brand's position; do not add collapsed-only offsets or tab borders.
The panel slides from the left on opening and back to the left on closing, both
over 220ms with ease-out timing. Keep its full physical width during closing even
as workspace space is released. Closing navigation becomes inert and aria-hidden
immediately, then fully hidden when its own closing animation ends. Retain the
final offscreen keyframe until hidden is applied so the panel cannot flash back
onscreen at completion. Reopening cancels closing. Reduced motion completes either
action immediately, including when the preference changes during closing. Closed
destinations cannot take focus.
See [IOP-230](../planning/items/IOP-230-collapsed-navigation.md).
