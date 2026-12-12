# Asset Locator

[IOP-206](../planning/items/IOP-206-3d-asset-locator.md) delivers editable 3D schematic
scenes under [ADR-0037](../architecture/adr/ADR-0037-operational-completion.md).
Locator owns scene/placement revisions; Assets owns canonical identities and aliases.
Administrator, Team Leader and Task Force require current scoped `locator.read`
and a permitted current profile for navigation. Only Administrator can edit and
must additionally hold `locator.manage`. Current-profile checks deny stale writer
grants. Technician access remains denied even if an obsolete Locator assignment
survives. Standalone Assets and Asset management are Administrator-only; compact
operational identity ports independently authorize reader navigation.

In the component editor, type part of an equipment code to search registered
identities and reported source codes. Suggestions exclude identities linked to
another 3D component, including unsaved links in the current draft. Registered
identities without a placement remain available. The current component's link is
retained; unlink it before placing that identity elsewhere.

Choose a reported code with its exact source Halle/area and confirm the selection.
The draft retains the selected analytical alias and configured location, preparing
an unverified identity when needed or reusing the existing unplaced identity. This
does not establish physical verification. Source mapping decisions that require
review cannot be bypassed with a new registration. Refine broad searches to see
other candidates; displayed suggestions are bounded.

If neither registered nor reported equipment matches, **Register and link asset**
still supports a confirmed manual code using the scene location and component
type. A manual registration has no analytical alias. An empty lookup caused by a
request failure never offers registration. Confirmation changes only the draft;
**Save scene revision** commits registration, source aliases and component placement
together. A rejected scene save rolls back all of these writes and keeps the draft
and retry key. Cancelling, unlinking or discarding an unsaved registration never
reserves the equipment. An already registered identity without a saved placement
remains available for reuse, including identities from earlier abandoned attempts.

**Refresh** is disabled while the scene has unsaved changes; save or explicitly
discard them first. The browser also requests confirmation before reloading or
leaving a dirty scene. Browser confirmation cannot recover an already discarded
draft and does not provide durable draft storage.

In Data Analysis, refresh equipment locations after adding or repairing source
links. Colored arcs and surfaces require an exact resolved source identity, a saved
placement and measures for the selected reporting filters. Uniquely registered
components retain neutral dual-ring tracks even without admitted source data;
their tooltip still reports unavailable selected data. Geometry and empty tracks
do not establish analytical coverage. Physical placement remains provisional until verified.

Each registered asset may occupy only one current component in the site, across
all scenes. Saving a second link returns `locator_asset_already_placed` (HTTP 409)
and keeps the editor draft. Moving the existing component remains valid. To move
an asset to another component or scene, remove its old link and save that scene
before saving the new link. Concurrent claims use the existing site management
transaction lock; rejected writes leave scenes, revisions, placements and Audit unchanged.
Initialization and model preparation enforce the same rule. Earlier placement
revisions remain intact. Existing duplicates require Administrator review: remove
the incorrect links and save the affected scenes. Analytical rings/surfaces omit
equipment with multiple current placements to avoid duplicated spatial measures;
original report totals and explicit location choices remain available. No existing
private scene is automatically rewritten or assigned a preferred point.

## Private reference import

Use Python's standard library; no drawing decoder or dependency installation is needed:

```sh
python3 scripts/local/locator-import.py /path/to/private-reference.zip \
  --organization example-org --site example-site \
  --root .local-platform/locator
```

The importer admits at most 250 PNGs, 4 MiB per image, 64 MiB uncompressed in total
and 16,777,216 pixels per image. Content-addressed filenames prevent archive path
traversal. It preserves original source filenames, image dimensions, hashes and
import time in a scope-specific private manifest. Images and traced customer
geometry remain under ignored `.local-platform/locator/<organization>/<site>/`;
never put them in `apps/web/public`, fixtures or Git.

Native composition sets `referenceRoot` to that private root. Container composition
uses `IOP_LOCATOR_REFERENCE_ROOT` and a private read-only runtime volume, retaining
private host permissions. PNG routes require a current Administrator with the
scoped `locator.manage` grant and return
`private, no-store`; hash/dimension checks reject tampered files and symbolic links.
The manifest's organization/site must exactly match the configured receiving scope.

Open Asset Locator as Administrator and use **Initialize reference and example
scenes**. Synchronization
creates durable scene metadata for each schematic plus a synthetic component example.
It is idempotent and never overwrites edited scenes. Legend references stay in the
private catalog and are not presented as physical area scenes.

An optional private `traces.json` file uses this structure:

```json
{"version":1,"organizationId":"example-org","siteId":"example-site","scenes":[
  {"referenceId":"<PNG SHA-256>","components":["<validated component objects>"]}
]}
```

Each actual component object follows the Locator API component schema. Imported
traces must have empty `assetId`, `verification: "provisional"` and
`elevation: null`; the adapter rejects automatic identity assignment or claimed
surveyed heights. Missing traces are valid and produce empty editable reference
scenes. The owner-supplied reference installation has 72 PNGs (71 equipment views
and a legend). The original bootstrap supplied 80 hand-traced provisional components
across three views; IOP-219 prepares 81 components by correcting ten bends and
representing one square corner with two straight pieces. [IOP-211 model preparation](locator-schematic-modelling.md)
advances the safely interpretable area views while preserving that original baseline.
Source-specific trace data is private and not reproducible from repository fixtures.

## Component type catalog

Administrator can open **Component type catalog** from the overview or the Add
tools. The table stores up to 500 site-scoped type definitions, independently of
installed asset identities: exact abbreviation, English/optional German name,
default schematic geometry and source/page. Codes are case-sensitive; source
spelling remains data. Create/edit saves immediately make a type selectable.
Reload before editing a definition changed by another Administrator.

**Find component type** searches the abbreviation and both names. Select a type
before adding at the center or placing it on the reference. Existing components
can receive a type in Modify tools. A type sets an initial label and geometry;
dimensions and asset links remain separately editable. Unsupported physical shapes
use **Other equipment / Schematic block** until a suitable representation is chosen.
Changing a catalog default does not rewrite existing scene geometry or labels.
**Geometry template only** leaves classification unset. Type changes are scene
draft changes until the normal revision save; catalog edits are separate saves.

**Import component catalog** accepts private JSON up to 500 kB:

```json
{"types":[{"code":"FX","name":"Example equipment","nameDe":"","kind":"equipment","source":"Example catalog","sourcePage":3}]}
```

Review the count and choose **Import component types**. One authorized transaction
adds all definitions, reuses identical entries and rejects conflicting definitions
without partially importing. Source catalogs stay in ignored private storage, not
generic code, migrations, public assets or fixtures. A catalog is a vocabulary of
possible equipment; it does not establish which units are installed or surveyed.

Persistence uses `asset_locator.component_types` with the existing management lock,
current profile/grants, explicit site predicates and forced RLS. The optional
`componentTypeId` belongs to scene snapshots. Legacy omission preserves an existing
link; an explicit empty string clears it. Unknown/foreign type IDs are rejected.
Existing untyped scenes remain valid. Catalog records have stable IDs and optimistic
revisions; Audit retains safe identity/revision metadata without source labels.
Apply the component-type migration before starting a compatible API; opening the
catalog does not perform schema migration or import vendor data automatically.

### Multi-belt equipment

Choose **Belt conveyors / Multiple belts** to add parallel belts on one shared
frame. A scoped equipment definition can use the same **Multi-belt conveyor**
geometry. Select **Modify components** to set **Belt count** (1-32) and **Individual
belt width**. The normal body **Width** controls the full module footprint;
**Length**, **Height**, elevation and rotation remain independently editable.

With a scene scale, individual width uses the same m/cm controls and transverse
conversion as module width. Without one, the input uses schematic units. The
unconfigured template starts with six schematic belts; this is an editable drawing
default, not a claim about installed equipment. All belts share the chosen width,
with remaining transverse space distributed evenly. Geometry uses separate
continuous loops, a common frame and schematic supports.

Count and width can be edited in either order. A temporary oversized combination
remains visible in the draft but blocks saving until `count × individual width`
fits the full module width. Shrinking the module does not silently change a chosen
belt width. Invalid count input disables width entry until the count is corrected.
Normal revision saves retain the layout; duplicating retains it while clearing
the asset link and survey evidence. Switching to another geometry removes belt
metadata. Older clients omitting it preserve the same multi-belt identity's layout.

## Contiguous belt junction

Choose **Belt conveyors → Contiguous belts with oblique tip** for a belt junction
(external names BJ / Gurtanschlussförderer or BJm). Unlike the separated multi-belt
template, its adjacent strips fill the full width and form an oblique discharge tip.
Set **Belt count** (1–32), **Junction angle** (0°–90°, including decimal values)
and **Junction side** (left/right).
Both endpoints are supported: 90° produces equal belt lengths; 0° uses the bounded
schematic limiting tip, since a finite-width section cannot represent a physically
parallel connection exactly within a finite footprint.
Individual belt width follows total module width divided by count. Dimensions,
elevation, rotation, selection and asset linking use the normal transport controls.

Angle is measured between belt travel and the joining main line. Short schematic
footprints cap the oblique run at 90% of length to retain positive strip lengths;
use adequate physical length/width for an accurate connection angle. Defaults are
eight belts, 45° and left: provisional drawing settings, not installed evidence.
Revision saves and duplication retain settings; geometry changes clear them.
Administrators can assign the geometry to scoped catalog definitions. Existing
catalog types and placed equipment retain their saved classification.

## Editing and evidence

Viewer context exposes only reference dimensions for model proportions, without
source filenames, paths or separate provenance fields.

Normal navigation renders geometry only: overview tiles, area cards, scene view,
read-only details and no-WebGL fallback do not request or display guide images.
Administrator chooses **Edit model** to reveal authoring controls; **Show guide
image** then controls the original private reference plane. The separate
**Reference image** tool previews a private image only while that section is open.
**Finish editing** returns to geometry-only navigation. Save or discard changes
before finishing. Reader profiles have no authoring/guide controls.

Use reusable Conveyor,
Curve, S-curve, Junction, Lift, Motor, Photoelectric sensor, generic Sensor, Scanner, Scale
and Cabinet templates; add at the center
or choose **Place on reference**. **Trace conveyor** takes two image-local endpoints.
In model editing, select a component in 3D or the accessible list, edit its fields, duplicate it or move
it through labelled controls. Duplication deliberately clears the canonical asset
link and survey evidence. Save requires a revision note; stale edits conflict rather
than overwriting another user's revision. Revisions and former placements remain
immutable. **Reference image** offers an explicit choice to keep provisional
components for manual alignment or start empty. Choose the replacement, review its
preview and use the Apply icon; save the scene revision to persist the change.
Keeping components retains their normalized coordinates, dimensions, links and
roller groups; review alignment and scale against the new drawing. Calibration and
placement verification return to provisional, and the prior scale is cleared.
Older clients cannot silently change the reference of an occupied scene.

Administrator can choose a PNG file with the image icon, review its preview/name
and upload it with the upload icon. Admission allows static PNGs up to 4 MiB and
16 megapixels, within the existing 250-reference/64 MiB private catalog budget.
Upload preserves the original bytes and content hash; duplicate content reuses its
registered reference. Canceling a preview or discarding a scene draft does not
delete images from the private library or old revisions. The scene and image
library are separate saves. The existing authenticated raw-upload concurrency and
deadline budgets also cover `POST /api/v1/locator/upload-reference`.

**Filter components** isolates one type with **Show only**; check additional types
to combine motors, conveyors, photoelectric sensors or other templates. The 3D
view and accessible list show the same matches. Use list checkboxes, Shift/Ctrl-click
in 3D, or **Select all visible** for a group. Hiding a type removes its components
from the selection. **Clear selection** leaves the visibility filter intact.
Without a metric scale, position controls move the group in 0.01 schematic-unit steps, preserving
relative offsets, or apply one explicit elevation. A move beyond any coordinate
limit is rejected for the entire group. Group edits retain labels, identities,
asset links and notes, and mark changed placements provisional. Saving always
includes the full draft, including hidden components; filters themselves are not saved.

Search registered assets by code/name or source aliases. Multiple results are shown
explicitly, with placement navigation and an unplaced filter. No source label or
colored screenshot symbol creates a canonical asset automatically. Searches return
at most 200 assets; refine the query rather than interpreting the limit as a complete
site inventory. Each linked source independently enforces its permission. Problem
badges are dated Handover/Maintenance evidence with source navigation and coverage;
absence of a badge does not establish equipment health.

Coordinates are normalized to a specific reference: origin top-left, x right and
image y down. Rendering maps image y to depth and optional elevation to the vertical
axis. Without a metric reference, sizes remain schematic. A surveyed placement needs an explicit
registered asset, elevation and evidence; scene calibration needs its own evidence.
Elevation accepts -1 to 1 relative to the schematic base plane; negative values
allow motors below belts and below zero. An empty elevation remains unknown.
Vertical group movement starts an unknown elevation at the displayed zero base.
Exact heights, scale, sensor positions and whole-plant alignment remain plant input.

**Metric scale** in model editing accepts the full scene/reference width in metres
or the known length of one selected component. For example, select a conveyor,
enter its real **Known component length** of 3 m, and choose **Apply metric scale**.
The scale covers that scene only; a drawing with distorted proportions may still
need geometry corrections. Without a scoped assumption or explicit scale, old
scenes remain unscaled.

The operator can provide a scoped private `measurements.json` beside the reference
manifest, containing `version: 1`, the receiving `organizationId` and `siteId`, and
`assumedConveyorWidthMeters` (0.01–10 m). The owner's current assumption is 0.52 m.
The private adapter validates scope, keys, size and symlinks; no width is hard-coded
in generic code. With this reference configured, an unscaled, unsurveyed scene
automatically shows approximate m/cm dimensions. A straight conveyor at the median
transverse width supplies the scene reference; bends and extreme-width symbols do
not determine the median. A scene without a straight conveyor remains unscaled.

**Assumed belt width** also lets the Administrator explicitly use the selected
straight conveyor. Width means the transverse local depth, with reference aspect
ratio accounted for, independent of component rotation. All other sizes follow
the same proportional scale; geometry is preserved. Existing explicit scales,
explicitly cleared scales and surveyed placements are not replaced automatically.
The viewer labels these values **Estimated dimensions**. The estimate stays a
preview until the next normal scene revision save, which records its assumed width
and reference component in `scaleEstimate`. Estimated scale never establishes
surveyed calibration or placement. Selecting a known length or full scene width
clears the estimate provenance; **Clear metric scale** also opts out of automatic
estimation for that scene.

With a scale, component **Length**, **Width**, **Height**, position and elevation
use metric inputs. Values with absolute magnitude below 0.4 m display in cm;
0.4 m and larger display in m, including negative elevations. Choose m or cm
explicitly when entering a value; the unit stays fixed while typing and returns
to automatic display when leaving the field. Empty elevation means unknown.
Dimensions describe the body/footprint; template rails, supports and lenses remain
schematic details. Invalid component measurements disable saving until corrected.

Group movement defaults to 1 cm on every axis, with an editable **Movement step**.
The blue scale bar spans one tenth of the scene width, and the labelled grid spacing
is one twentieth. Scene width and depth are shown beside the viewer, and readers
can inspect metric dimensions without editing controls. Scale, dimensions and
positions save through the usual revision note and optimistic conflict check.

Metric scale is optional scene metadata (`widthMeters`, 0.1–10,000 m). Existing
normalized fields retain their meaning: horizontal width uses 100 rendering units,
depth uses 100/aspect and the vertical axis uses 30. One metre conversion applies
uniformly to rendered space. Changing scale keeps geometry/links/notes but resets
scene calibration and component verification to provisional. Clearing scale uses
explicit null; an older client's omitted field preserves a scale on the same
reference. Replacing the reference clears it. Prepared models preserve scaled
scenes. A known length alone does not establish a surveyed placement.

Curves use centered, independently sized footprints and smooth continuous surfaces;
the S-curve template represents opposing bends. Width/depth describe the unrotated
footprint, and rotation uses the same center as straight components. Private traces
may need center/rotation corrections after source comparison. Bootstrap preserves
saved scene edits; reviewed corrections use new optimistic scene revisions.

The overview arranges 3D area tiles for navigation, not physical adjacency. It uses
simplified instanced solids without source textures; opening an area shows the
full reusable component geometry. Motor cylinders and photoelectric
emitter/receiver templates have separate stable selectable identities. Their display
colors follow the application identity and never infer live health. Photoelectric
components use the shared teal accent in scenes and overview tiles, with a labelled
legend. Selected/reported-problem emphasis retains its separate meaning. Conveyor
rails and supports stay proportional to the belt footprint, including narrow traces.

Choose **Template family** first when adding a component, then **Component
template** for its variant. **Component family** and **Reusable component** provide
the same organization when editing an existing component. Transport equipment
separates **Belt conveyors**, **Motorized rollers**, and **Transfers and lifts**;
Devices groups motors, sensors, weighing and electrical cabinets. Straight, curve
and S-curve variants stay available within the relevant family. Changing between
belts and rollers retains a compatible curve shape and the component's footprint,
identity and asset link; leaving the roller family clears roller-only drive groups.

Component filters use the same family hierarchy. A family checkbox shows/hides all
its variants; a partial check means some visible variants are hidden. **Show only**
beside a family isolates that family, while individual type controls remain
available for combinations. Filtering affects visibility/selection, never saved
geometry. The central [template taxonomy](../../apps/web/src/features/asset-locator/domain/component-catalog.ts)
owns categories, parent paths, variant labels and defaults so additional metadata
categories flow through the same controls. This baseline organizes supported
templates; shared create/rename category management remains pending owner scope.

Use **Motorized roller conveyor**, **Motorized roller curve** or **Motorized roller
S-curve** for straight, quarter-turn or opposing curved sections with motor rollers
and Poly-V drives. Curved templates orient each roller across its path. They have
open transverse rollers and ribbed couplings,
without a solid belt deck or external motor block. Add it through
**Component template**, or select an existing segment and change **Reusable
component**, then save a scene revision. Type changes retain component identity,
dimensions and registered links; other belt sections keep their existing type.
Filters can isolate roller conveyors independently from belts and external motors.

Under **Roller drive groups**, **Group layout in this section** sets a repeated
layout in one operation. Enter **Number of groups** = 5 and **Rollers per group**
= 8, then choose **Apply group layout**: the section contains 40 rollers in five
independent drive groups under one component identity. Compatible existing motor
choices are retained by group order; new groups have no assigned motor. Individual
groups remain editable afterward, including exceptions to the common size. Mixed
sizes appear explicitly until a new common layout is chosen. Use **Length** to set
the physical extent independently of the group counts.

Choose **Rollers in group 1** to create the first
group and immediately update the preview. Selecting 6 then 8 changes that same
group; no extra plus action is needed. All integer counts from 1 to 64 remain
available. **Rollers in group** adjusts an existing count. **Add another drive
group** contains a separate **Additional group size** draft and the plus action;
typing there prepares an additional group rather than resizing the current one.
A section allows up to 32 groups
and 256 rollers overall. Groups follow the section's local length and rotation,
sharing its footprint and elevation. Poly-V belts connect adjacent rollers only
within each group; no belt spans a boundary. All groups use the section's uniform
schematic pitch until metric curve spacing is explicitly configured.

Choose **Motor roller** separately for every group. Numbers start at 1 within
that group, from the section's local start. Assigned motor rollers use a distinct
accent; idlers remain metallic. No motor position is assigned automatically.
Clearing a motor keeps the group's internal belts; reducing its count below the
chosen motor number clears that assignment. Removing a group removes only its
rollers/drive configuration. An unconfigured section shows an uncoupled neutral
preview. Changing the component to a non-roller type removes its roller groups.
Assignments persist with normal scene revisions; older clients that omit the
optional field retain the saved configuration for the same roller component.
Changing between straight and curved roller templates keeps the configuration.

Installation-owned `template-defaults.json` may sit beside `measurements.json` in
the private organization/site reference directory. Its version-1 envelope contains
`organizationId`, `siteId` and `defaults`: `conveyorLengthMeters`,
`conveyorWidthMeters`, `conveyorBodyHeightMeters`, `conveyorSurfaceHeightMeters`,
`rollerDiameterMeters` and `rollerLengthMeters`. Missing configuration retains
legacy behavior; malformed, foreign, oversized or linked files fail closed.
Old runtimes ignore this separate file safely.

New transport components use these provisional dimensions only when a scene scale
is available. Straight templates start at the configured length/width; curved
footprints allow room for the configured transport width. Starter length and belt
body height are editable modelling choices, not measured plant dimensions. Existing
components are never resized by changing this configuration. Tracing keeps the
chosen endpoints while using the configured transverse size and transport height.

**Transport surface height** means body-base elevation plus body height. It is
editable separately from **Elevation**, which keeps its existing base meaning.
Metric rendering adds no arbitrary display lift, and belt supports reach the
reference plane. Survey/calibration status stays provisional.

Roller sections may retain optional `rollerDimensions`: `diameter` uses normalized
vertical units and `length` uses normalized scene-depth units. **Roller measurements**
edits both in m/cm for that section, including curved variants; it does not set
motor positions or drive-group boundaries. A legacy section can explicitly derive
an initial profile from its body before editing. Without a profile its original
schematic proportions remain available. Profiles survive revision saves and older
clients, are checked against the edited body, and are removed on conversion to a
non-roller kind. Explicit curved profiles keep their dimensions without footprint
stretching. Use the curve spacing control to set the center pitch or resize the curve by count.

Model editing uses a bounded workspace: the model stays beside an independently
scrolling inspector on desktop and above it on narrow screens. Within a selected
component, paired fields group body and transport dimensions above position,
rotation and movement. The planar arrow pad
moves left/right/up/down in drawing coordinates; its separate elevation pair moves
higher/lower. Buttons retain translated accessible names, hover tooltips and native
Tab/Enter/Space operation. **Movement step** uses the same physical increment on
every axis and survives switching between single and multiple selection. Invalid
steps disable all six movement actions. Metric displays hide floating-point noise
when synchronized, while focused typing and precise saved values are retained.
Asset linking and evidence expand separately; revision note/save stay reachable.

Its six top-level tool sections fold independently: **Modify components** contains dimensions, drive
groups, positioning and selected equipment evidence; **Filters** controls type
visibility, selection and guide images; **Components** lists visible equipment;
**Add components** contains templates and placement/tracing; **Reference image**
contains image preview, upload and replacement; **Scene settings** contains metric
scale, scene details, registration and revision history. Registered-asset lookup
is inside the selected component's link control.
Use **Tools** to focus one task or show **All tools**, or the **Collapse all tool
sections** icon to hide
the contents of every section. Each section heading also opens/closes with the
keyboard. Editing starts with the component list, or properties if a component
is already selected. Selecting another component reveals Modify while retaining
other open sections. Clearing selection through filters keeps the current task.
Folding retains typed draft values, filters, selection and camera pose; invalid
measurements still block saving when folded. Revision note and **Save scene
revision** remain outside the scrolling sections. The fixed icon row saves,
discards all draft changes, duplicates or deletes the selected component(s), and
cancels placement/tracing or closes a clean editor. Saving still requires a note
and valid fields; discard restores the loaded revision and clears invalid inputs.
Icons retain accessible names/tooltips and 44px targets. The tools occupy the left
desktop column; narrow layouts keep the model above the bounded tools pane.
Active placement/tracing and its cancel action remain visible even when Add is
folded. Native scrollbars and
keyboard scrolling remain available.
Camera controls scroll horizontally where space is limited; **Scale and navigation
help** can be expanded without leaving the model. Camera pose survives property
changes. Ordinary viewing retains its accessible list and private-reference rules.

The assumed 52 cm belt-width estimator still uses belt sections only; a roller
section can use its explicitly known length or the existing scene scale.

Each **Photoelectric sensor** retains one paired identity with separate facing
emitter and receiver bodies, inward-facing lenses and a thin dashed optical line.
The line follows component rotation and elevation and shares selection/evidence
emphasis. It illustrates the optical path without reporting a live beam state.

Camera orientation and zoom carry between overview and areas. Each new context
recenters its own origin while retaining the latest viewing offset; ordinary
component selection, edits, filters and appearance redraws retain the complete
current camera, including pan. **Focus selected component** and explicit registered
placement entry deliberately center the target. Camera preferences live only in
the current browser workspace; scene data and calibration are not changed.

Administrator can review **Prepared area models**, inspect per-area counts/status,
and apply ready models. Each scene uses its expected revision and records an
attributed immutable revision. Entire prior components, including labels and notes,
are compared; operator-modified, linked, surveyed or deliberately cleared later
revisions are preserved. Missing candidates and manual-review states remain visible.
The private source candidate file has a separate 32 MiB limit; the old traces budget
and public upload/body limits are unchanged. Oversized individual proposals require
manual review; the authoritative save rejects a projected site total above 16 MiB
before writing scenes, revisions, placements or Audit records.

Reader source links request an exact registered asset ID rather than fuzzy search.
A single explicit placement opens and focuses its component; multiple placements
remain choices and an unplaced asset remains pending. Team Leader and Task Force
see component identity, verification, source evidence and camera controls without
registry/editor/creation controls. In model editing, Administrator can **Register a
new asset** under **Scene settings**, then return and link the selected component.
Under **Modify components → Asset link and evidence**, type a code or name into
**Registered asset link**. Suggestions update after a short pause and show up to
eight authorized registered identities; keep typing to narrow larger results.
Existing source-alias matches remain available through the same search boundary.
Choose a suggestion by pointer or with Arrow Up/Down and Enter; Escape dismisses
the list. The inspector brings the input and suggestions into view without moving
the model. Typing, clearing search text or a failed search preserves the current
link shown below the input. Only selecting an exact registered identity or choosing
**Unlink asset** changes the draft. Add a revision note and save to persist it.

Selecting a registered identity or confirming registration initializes **Label**
from the returned registered asset name. Later label edits keep the same component
and canonical asset IDs and do not register the source association again. Cancelled
or failed registration keeps the previous label and link. The new label is persisted
with the normal scene revision save.

New assignments to an asset already placed elsewhere remain rejected. Scenes with
legacy duplicate placements may retain their existing component/asset links while
renaming or editing those components, or remove links to repair the ambiguity.
They cannot add or transfer a conflicting assignment to a new component. Existing
ambiguity remains visible for review and excluded from analytical spatial metrics.

For an explicitly linked asset, Administrator may **Check imported alarm evidence**.
Assets supplies exact source aliases or approved single-candidate mappings and OIP
supplies original messages with import, physical record and reporting-date provenance.
Both require their own current scoped grants; missing source coverage is explicit.
A bounded sample recognizes the owner-provided `Lichtschranke zu lange belegt`
message and proposes Photoelectric sensor. The alarm may concern a child of the
registered equipment. Applying it changes only the selected draft kind and requires
the usual revision save; it creates no registry identity or physical placement and
never overwrites an existing classification automatically.

The renderer uses Three.js behind an adapter, including
[OrbitControls](https://threejs.org/docs/pages/OrbitControls.html). Drag to orbit,
right-drag to pan and scroll to zoom. The focused scene region also supports arrow
keys to pan, Shift plus arrows to orbit, plus/minus to zoom, Home to reset and
T for top view. The shared camera controls have visibly labeled **Move view** and
**Orbit view** cross-shaped pads, **Zoom view** and **View presets**. The compact
**View preset** selector offers an inclined front view, four corner isometric
angles plus top, bottom, front, back, left and right. The selected name remains
visible until the camera moves, when it returns to **Choose a view**. Every
orientation preserves the current center and camera
distance, so an explicitly focused component/group stays close and centered.
**Reset view** explicitly returns to the overall scene; **Reset overview** does
the same for the area overview, which shares the preset selector. To inspect
the model from underneath, use
**Bottom view** (B), or orbit freely below zero. Bottom view unchecks **Show base
plane**; this control also hides the guide surface and grid. The base automatically
stops occluding geometry when the camera is below it. Camera pose is retained
through filters and selection changes. **Focus selected components** explicitly
frames a multiple selection while retaining its viewing direction. Devices without
[WebGL 2](https://threejs.org/docs/pages/WebGLRenderer.html) keep the same accessible
list/editor workflow. Rendering is on demand; resize and controls trigger updates,
and unmounting disposes textures, geometry, materials and the graphics context.
Component selection updates the existing materials without recreating the context.
Reference textures use at most 2048 pixels per side (also limited by the device),
no mipmap copies, and a maximum render pixel ratio of 1.5. Context loss activates
the accessible list; the private-image fallback is available only while editing.
Unavailable camera controls are omitted. In editor fallback, the authorized
reference image retains visible space and the viewer scrolls when necessary, so
the grouped controls cannot collapse the image to zero height on narrow screens.
Original private files retain their
integrity, dimensions and authorized delivery rules.

## Embedded physical context in Data Analysis

[IOP-257](../planning/items/IOP-257-analysis-spatial-view.md) reuses the read-only
Locator inside Data Analysis. In **Find equipment**, select up to 100 equipment
codes in one exact Halle/Bereich and choose **Open analysis**. The default
**Data only** view shows metrics, per-equipment frequency/alarm-time charts and
supporting statistics without loading Locator. Selecting equipment in a chart or
the contribution table opens **Equipment action**: choose **Analyze this equipment**
or **Locate in 3D model**. In Data only, Cancel preserves that view without loading
the model. In the combined view, chart selection immediately highlights its explicit
placement while retaining the action choices. Individual
analysis offers **Back to general analysis**, restoring the original equipment set,
filters, months, view mode and inspected family day/month within this workspace.
Location keeps those general filters and opens/focuses the optional model.
A single equipment item
keeps its focused metrics and activity trend and supplies the initial model target.

The **Analysis view** selector offers **Data only**, **Data and model** and
**Model only**. The combined view gives the data pane priority beside the optional
model; model-only hides the statistical dashboard. Reporting filters and family
month/day controls remain available in each mode. Switching between combined and
model-only retains the camera, selected equipment and visualization. Secondary
mapping coverage and its equipment table live under **Equipment location details**.
Family month/day inspection updates the heat measures without showing old colors
while the next period loads.

After choosing location, the model focuses the equipment's one registered
placement. Location-details rows and model components remain direct selections.
Multiple placements require an explicit choice. Model selection shows matching
equipment measures; orbit/pan/zoom and component browsing remain available.
The selected component uses the gold focus accent and an outline. By default,
an orange outer frequency ring and a violet inner accumulated-alarm-time ring
surround each mapped component. Both are flat annular progress marks. Each colored
arc shows its exact value divided by that measure's maximum across all selected
equipment's available scenes for this period. The two independent zero-to-maximum
scales remain labelled; equal or single positive values fill the corresponding ring.
Neutral full-ring tracks remain neutral during component selection. Exact values
stay in the tooltip and table. **Visualization** offers **Dual rings** (the default),
**Frequency surface**, **Alarm-time surface**, **Frequency spheres** and
**Alarm-time spheres**.
Body materials retain their component colors. Multiple exact source codes
linked to one component contribute additively, once per code. Baseline rings without
colored arcs can mean measured zero or unavailable selected data on a registered
component. Hover over a component or its tracks for exact codes and available values;
missing coverage stays explicitly unavailable and contributes no surface point or
analytical value. Known duplicate/conflicting placements receive no neutral tracks.
The main Asset Locator also shows the registered asset code and component label
on hover, falling back to the component label when unlinked. Zero values require
an eligible imported reporting date. Missing imports,
identity links and placements are never evidence of zero activity or good health.
Accumulated alarm time may overlap and is not plant downtime.

The two surface modes render smooth violet-to-coral-to-yellow peaks above explicit
component positions. Height and color use the selected measure's zero-to-maximum
scale across all scenes, labeled in occurrences or accumulated alarm minutes.
Dots mark the exact component values; a known zero sits at the surface baseline,
and unavailable data has no dot. Hovering/clicking the terrain identifies a nearby
contributing component and retains its exact source measures. Between components,
the surface is a local interpolation that fades into a continuous low-color
background over the entire scene plane, with no white holes or clipped islands.
Background color is illustrative: it establishes neither measured activity nor
a known zero, and it does not identify a source on hover/click. Neighboring values
are never added into a new total. Coincident positions
show the higher peak; the component list retains access to every individual item.
Terrain height is analytical and does not represent physical elevation. Switching
visualizations retains the scene, camera, selected equipment and reporting filters.

The two sphere modes center a soft spherical cloud on each explicitly placed
component. Its opaque core marks the exact origin and shares the surrounding
sphere's intensity color. A continuous radial transition fades to a transparent
edge; stronger values remain more opaque across that transition. Under IOP-288,
display intensity and opacity compare the value with the shared
maximum of mapped components across selected scenes, keeping differences visible
from a distant view. The legend labels that measure/maximum display scale.
Hover and selected-equipment facts retain the actual share of the complete
selected frequency or accumulated alarm-time total, including selected equipment
without a location in the denominator. Multiple source codes on one component contribute
once each. Under IOP-289, the sphere gradient runs green through yellow and orange
to intense red at the selected mapped maximum. A measured zero has a green opaque
core without a cloud; missing or invalid data has no sphere. Green describes the
chosen historical measure and period. The legend, center and cloud share the same
four color stops; existing surface colors remain separate. Selection adds a gold
halo without changing analytical color. Only the
core or physical component is pickable, so a diffuse edge cannot capture a neighbor's
source. Radius is a fixed visual aid, independent of physical dimensions.

Under IOP-291, both sphere modes are cut at the horizontal floor surface: cloud,
core and selection halo are invisible below it. Hiding the base plane or moving
the camera underneath does not remove this cut. Hidden core regions cannot be
selected or hovered; elevated spheres retain their actual component origin.

The highlighted surface dot enlarges and turns gold with a contrasting halo above
the terrain, so the selected sensor remains identifiable even when the surface
covers its physical component. In **Data and model**, hovering an equipment bar
or cumulative point previews its explicit placement in the current scene without
moving the camera or reloading locations. Leaving the chart restores the selected
component. Choosing **Locate in 3D model** keeps the selected dot highlighted.
Equipment with several placements requires an explicit placement choice; hovering
does not guess one or switch scenes. Known-zero dots can also be highlighted.

The combined family activity trend follows the Pareto charts. **Place and component
summaries** and **Individual equipment contributions** start collapsed below the
graphs. Expand them when needed; an opened section remains open across period
inspection. Individual detail returns to the general analysis with the supporting
sections collapsed again.

`POST /api/v1/locator/locate-equipment` accepts one exact source sector/area and
1–100 distinct codes. The host supplies the configured source and independently
requires current `locator.read`, `assets.read`, `analytics.read` and an authorized
current profile. Assets resolves reviewed mappings first, including pending,
ambiguous and rejected states; otherwise it uses exact analytical aliases with
the source/sector/area/code tuple. Normalized display labels that do not match a
registered tuple remain unresolved. Locator returns explicit current placements,
their scenes and reference dimensions, without private image provenance or
editor controls. Statistics still come from complete OIP report totals.

An Administrator must register the actual identities, analytical aliases/reviewed
mappings and scene component links. **Refresh equipment locations** discovers
these links while retaining the analysis. No inferred association, physical survey
or plant data mutation is performed by opening this view.

## Workspace continuity and registered types

Changing workspace sections retains the current Locator scene, camera, selection,
filters and unsaved model edits within the current user/site/profile session.
Hidden viewers release WebGL resources; returning restores their camera without
reloading the scene. Explicit overview/reset and asset navigation remain available.
Reloading the browser still requires saving the scene; unsaved changes trigger the
existing unload confirmation. Shared camera controls center and wrap on narrow views.

Saving a linked component also writes its catalog name, or its English geometry
classification when untyped, through Assets on the same transaction. Changing its
type or link permits a later correction; moving or renaming alone preserves an
existing explicit registry classification. Blank registry types can be filled from
the saved component. Identity, source aliases and verification remain unchanged;
full catalog names up to 160 characters are retained.

The configured Hitliste source adapter interprets the supplied SIT electrical
layout manual's class legend as a provisional default for blank registry types.
`B` remains the broad photoelectric/proximity/PPI class. Unknown codes remain
unclassified; explicit registry classifications take precedence. Source inference
does not register physical survey evidence or move an asset.

The owner's IOP-273 registry completion registered 2,631 missing exact source codes,
filled 4,881 supported blank classifications and added 31 manual definitions in
development. The resulting registry has 8,297 identities and the catalog 155 types;
948 unsupported classifications remain review input. `SIT/SN` disambiguates the
manual's emergency-stop class from the retained vendor `SN` scanner definition.
Private manifests and verification stay outside Git. See the
[execution record](../planning/completed/IOP-273-locator-continuity-plan.md).

## Verification

IOP-278 adds optional transport endpoint heights and individual leg counts. In
**Surface endpoints and legs**, set the surface height at local -X and +X (before
the component's yaw rotation), enable/disable legs and choose 1–64 individual
legs. Equal endpoint heights keep the surface level. Y is vertical above the XZ
reference floor; the saved image-local `y` coordinate continues to map to world Z.
Inclination changes only vertical coordinates and preserves the XZ footprint.
Metric scenes use m/cm; other scenes use normalized schematic vertical units.
Heights must be at least the body thickness so the underside stays above the
floor. These settings override the legacy single elevation for rendering; old
unconfigured scenes retain their appearance. Saves from older clients preserve
the profile for the same transport identity, including compatible kind changes.
Zero legs explicitly removes all supports. Odd counts describe individual legs,
not pairs; vertical legs are distributed along the body and reach the floor.

Focused API tests cover admission, bootstrap preservation, asset/reference validation,
optimistic conflicts, authorization and private files. Web tests cover real solid
geometry, all templates, source navigation, no-WebGL editing and revision saves.
The PostgreSQL suite covers forced RLS, current profiles/grants, concurrent edits,
immutable revisions and retained placements. Root integration additionally checks
the host wiring, generated OpenAPI and actual desktop/narrow rendering.

## Curve roller spacing and length

For **Motorized roller S-curve**, set a scene scale
and use **Curve roller spacing**. **Roller center spacing** measures distance along
the centerline, not total component length. Changing it fits the nearest whole
roller count (1–256) in the current footprint; **Actual roller spacing** shows the
result after rounding. Roller centers have half a pitch of clearance at each end.

Changing **Roller count**, an individual drive-group count or the repeated layout
extends or shortens the curve at the existing center pitch. Its footprint scales
uniformly about the existing position, retaining rotation and bend proportions.
The available count is bounded by the scene's normalized dimension limits. Roller
diameter and axial length remain unchanged; missing roller dimensions initialize
from the current body so metric spacing is not stretched by schematic fitting.
Surviving group/motor choices are retained; removed trailing rollers lose their
assignments. Clearing every group restores the existing automatic preview.
Spacing is derived from dimensions and groups already stored in scene revisions;
no separate conflicting spacing field is persisted. All geometry remains provisional.

## Circular motorized roller curves

**Motorized roller curve** uses **Circular curve** controls at the start of its
editor. New components added with a scene scale use circular geometry immediately.
Existing schematic ellipses remain unchanged until **Configure circular geometry**
is selected; conversion retains identity, position, rotation and asset links.

Set **Curve angle (degrees)** (1–360) and **Outer roller-tip radius**. The radius
runs from the hypothetical circle center to the radially outer end of a roller.
**Roller axial length** sets the inward radial extent; **Roller diameter** sets the
barrel size. A small guide shows the circle, sweep and radius. Independent total
length/width inputs are hidden; the footprint is calculated from this geometry.

**Roller center spacing** is the direct center-to-center distance (the chord),
not distance along the arc or a gap between barrel surfaces. Editing spacing keeps
angle and radius fixed and fits the nearest whole roller count, with actual spacing
and count displayed. Changing angle, radius or roller length retains spacing as
closely as whole counts permit. Drive-group edits retain the circular geometry and
change actual pitch rather than stretching the curve. Groups remain bounded to
256 rollers overall; surviving motor choices are retained when fitting counts.

At **360°**, the final-to-first center spacing equals every other pitch, with no
duplicate endpoint roller. The frame closes its circle; drive couplings still stop
at explicitly configured group boundaries. Full circles require at least three
rollers. Shape lengths must fit the scene, roller length must be less than outer
radius, and diameter cannot exceed body height. Geometry remains provisional.

The optional `circularCurve` scene profile stores angle, outer radius, roller length
and diameter. All profile lengths use normalized scene-width units, so scene aspect
ratio cannot turn a circle into an ellipse. It replaces `rollerDimensions` for
these components. Older-client omission preserves an existing profile; changing
to another component kind removes it. S-curves and tapered-roller templates retain
their own geometry controls.
