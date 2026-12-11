# Shared IOP presentation components

Use this public barrel for new React presentation adapters. Wrap a page in
`AppShell`, or wrap an embedded composition once in `IdentityRoot`. Both apply the
canonical [identity tokens](../identity.ts). Meeting preparation is the owner-selected
visual reference across the platform: use its shared typography and surfaces with
blue action accents in every module and detail view. `AppShell` accepts an optional
`brandAction` with an accessible label and caller-owned click handler; without it,
the brand remains static. The brand occupies the left side of the shared header;
caller-supplied actions align at the right. `PlatformMark` displays the owner-supplied
3:1 IOP logo; use `iop-brand-copy` for the supporting platform name centered below
the logo on wide screens, since the artwork already contains IOP. Preserve its alpha transparency;
shared dark styling lifts the lettering and retains the cyan pulse without a tile.
Desktop navigation starts below the header,
with compact left-aligned rows and independent scrolling. Narrow navigation uses
one horizontally scrollable row with the same keyboard-accessible destinations.
Pass `navigationCollapsed` and `onToggleNavigation` to enable the header toggle.
The caller owns the expanded state; the workspace opens it on each new session.
The collapse and expand controls retain the same position and styling, with a
12px desktop/8px compact left inset. Double right chevrons open the navigation;
double left chevrons close it. Keep the 44px target and visible keyboard focus;
compensating margins retain the brand position. The sidebar slides in from the
left on opening and back out on closing, using matching 220ms timing. Closing
navigation becomes inert and aria-hidden immediately. Hold the final offscreen
keyframe until the completion handler fully hides it, preventing a flash between
CSS completion and React's visibility update. Reopening cancels closing; reduced
motion completes either action immediately, including when that preference changes
during closing.
Hiding the rail also frees the main content
and bottom navigation width, and removes hidden destinations from keyboard focus.
Components contain no feature models,
HTTP requests, permissions, report calculations or chart-library dependencies.
`IdentityRoot` follows the shared appearance subscription; all descendants inherit
its semantic variables. The account's `design/AppearanceControl` composes native
controls outside the library to keep browser storage/device handling in its adapter.
Use `onPrimary` for filled action text and `onAttention` for notification counters;
surface tokens represent backgrounds. Keep charts on the same selected identity.

| Components | Responsibility |
| --- | --- |
| `IdentityRoot`, `AppShell` | Selected light/dark identity, typography, header, rail, centered bounded content and skip link |
| `PageHeading`, `Actions` | Consistent title, context, description and action layout |
| `PageStack`, `DetailFacts` | Canonical section spacing and responsive labelled metadata; facts accept `items` with `label` and `value` |
| `RefreshButton`, `CollectionAction` | Labelled reload with busy/reduced-motion behavior; collection link with count and direction |
| `Badge` | Neutral/info/attention/success/warning semantic metadata; caller supplies meaningful text |
| `AddButton`, `EditButton` | Compact add/edit icon actions with required accessible label and title |
| `DateField` | Compact native calendar-day control with inline label, emphasized value and browser picker; forwards input props and refs |
| `DeleteButton` | Shared trash icon with required accessible label/title and danger styling |
| `Button` | `primary`, `secondary`, `text`, `danger`; common sizing, radius, spacing and native disabled/focus behavior |
| `ActionIcon` | Shared semantic toolbar glyphs, including save/discard/close/copy and image/upload/apply; pair with a labelled IconButton |
| `Field`, `Input`, `Textarea`, `Select`, `FieldRow` | Labelled native controls; stacked/inline fields and wrapping rows |
| `CompactSelect`, `DepartmentScope` | Inline caption/divider/native value selection; caller-owned choices and filtering, with a compatible department/location wrapper |
| `ValueFilter` | Editable column value with native suggestions, unique accessible hint IDs and caller-owned matching semantics |
| `SearchControl` | Labelled search icon that reveals/focuses a controlled input; optional compact caption; closing or Escape clears it and restores focus; caller owns matching |
| `FilterForm`, `Disclosure` | Form surface with opt-in plain toolbar treatment; native collapsible content with plain/panel/divided variants |
| `Panel` | Content, chart, empty and metric surface treatments |
| `MonthMultiPicker`, `monthSelectionSummary` | Date popover with bounded year timeline, individual-month grid, whole-year and inclusive cross-year range modes, latest/all/clear actions and localized summaries; only available/retained months are selected and values remain caller-owned |
| `MonthPicker` | Controlled calendar-month dropdown using shared native select styling |
| `ComparisonCard` | Shared metric surface with caller-supplied state, value and textual comparison; `compact` reduces spacing; `layout="row"` aligns labels and figures in two columns; optional `action` reserves room for a details control |
| `MetricGrid`, `MetricCard` | Responsive centered labels/figures/captions; `layout="paired"` centers two cards; `tone` adds neutral/info/attention emphasis; use `iop-metric-description` for supporting text |
| `Table`, `TableViewport` | Common bordered viewport, muted sticky headers, row hover/focus and keyboard-accessible bounded scrolling |
| `TableText` | Stable left-aligned prose that wraps without changing alignment on resize |
| `Alert` | Error announcement and consistent error surface |
| `SideNavigation` | Controlled page navigation with current-page semantics |
| `SortableHeader` | Clickable column heading with caller-owned direction/priority, aria-sort and accessible priority description; accepts semantic alignment |
| `ViewNavigation` | Typed controlled view selector with labelled navigation, pressed buttons, optional counts and bottom/inline/summary/tabs placement; tabs share the full width with compact counts, while summary cards accept descriptions and neutral/info/attention tones |

```tsx
import { useState } from "react";
import {
  Button, DateField, Disclosure, FieldRow, FilterForm, IdentityRoot,
  MetricCard, MetricGrid,
} from "../../design/components";

export function ExampleSummary() {
  const [date, setDate] = useState("");
  return (
    <IdentityRoot>
      <FilterForm onSubmit={(event) => event.preventDefault()}>
        <Disclosure summary="Date range">
          <FieldRow>
            <DateField label="From" value={date}
              onChange={(event) => setDate(event.target.value)} />
            <Button type="submit">Apply</Button>
          </FieldRow>
        </Disclosure>
      </FilterForm>
      <MetricGrid>
        <MetricCard label="Open items" value="12">
          <small>Example feature content</small>
        </MetricCard>
      </MetricGrid>
    </IdentityRoot>
  );
}
```

Buttons default to `type="button"`; submit controls must explicitly use
`type="submit"`. Native props, events and refs are preserved by controls. Give each
control a visible `Field` label, or an explicit accessible name for compact controls.
Keep column/row headers in the caller's semantic markup. Tables without an
adjacent section title use a readable section-sized caption; avoid duplicate
visible titles and retain an accessible name with `aria-label` or `aria-labelledby`.
Use labelled `EditButton` and `DeleteButton` for explicit compact row actions.
Use matching `data-align="text"`, `"number"` or `"status"` on headers and cells:
text aligns left, numbers right with tabular numerals, and states/dates/actions
center. Unannotated matrix context headings retain their centered alignment.
Body cells remain vertically centered. Use `TableText` for stable left-aligned prose
that wraps at every width without conditional justification.
Give narrative title buttons an explicit left alignment where requested, without
changing their column heading or supporting metadata.
Badges use compact 1px vertical and 3px horizontal padding. Clickable summary
cards own their grid alignment and must keep content against the left padding
rather than inheriting button centering. Summary cards use a uniform border without
a heavier top stripe.
`Disclosure` uses native `details/summary` keyboard behavior. View navigation uses
ordinary buttons; it does not claim the keyboard model of ARIA tabs.

Reuse variants before writing additional CSS. Collection limits come from shared
identity tokens. Use `iop-card-collection`
with `tabIndex={0}` on growing card-list bodies: its maximum is 26rem or 60dvh,
whichever is smaller, with native scrolling and focus padding. Keep headings and
pagination outside it; use only one scroll owner for related report collections.

Font sizes, weights, line heights
and families in stylesheets must inherit or use `identity.ts` tokens. Use
`PageHeading` for page/detail titles and keep module navigation in the same visual
hierarchy. Feature CSS may arrange content but must not define a competing theme.
The stylesheet identity guard checks token use and undefined references. Keep colors, typefaces and surface
rules in the shared identity/component layer; feature CSS should arrange feature
content. Intentional identity changes require the owner's request and a documented
revision to the [visual identity](../../../../../docs/design/visual-identity.md).
Extend a shared component when several features need the same presentation pattern;
keep business-specific composites in their feature's React adapter. `ReportFilters`
and `Plot` illustrate this boundary: report policy and ECharts stay outside this
library. The existing optional fixture preview is a separate historical surface.

Validate changes with `npm test --workspace @iop/web`, the actual browser analytical
journey, and desktop/narrow layout inspection. The dependency check prevents this
library from importing features or transport adapters.

`ViewNavigation` keeps the selected button visible inside its horizontal viewport
on selection and window resize, without moving keyboard focus.
Its optional `buttonVariant="text"` keeps navigation hover on the shared active
surface; Handover uses this for journal and shift-record views. Omitted values
preserve existing consumer defaults.

`Dialog` uses the native modal element for focus containment and an inert background.
It provides a labelled heading, Escape/close handling and focus restoration. Callers
control visibility, pending state and form content; no business rules live here.

Title-first navigation is mandatory for new sections: `PageHeading` has no eyebrow
API. Compose operational views with `SectionHeading`, including section/subsection
callbacks for detail navigation. Sidebar selection must return to the section view,
even when that same section is already active. Use `RefreshButton` for icon-only
reload actions and `DepartmentScope` for the shared white department/Halle context.
Preserve accessible names and keyboard focus when using compact icon controls.
`DepartmentScope` also accepts `caption`, `label` and `emptyLabel` for nested
Area/location selection, preserving the same native compact field treatment.
It wraps `CompactSelect`, which also presents ordinary filter choices with that
caption/divider/value treatment. Option labels remain caller-supplied data; the
component translates only its source caption, accessible label and empty choice.
Use the optional `SearchControl` caption beside these selectors when a disclosed
search belongs to the same toolbar. It preserves the native search input and
caller-owned submit/matching behavior; opening, clearing or closing never submits.
Use `FilterForm variant="plain"` around a compact toolbar without a second enclosing
card. Omitted variants retain the existing bordered/padded form surface and native
form props/events.

`FilterButton` is a compact labelled funnel action. Its pressed state marks active
criteria; callers own the filter dialog and matching policy. Center it with the
column heading, and preserve it when a table has no matching rows.

Use `Actions className="iop-form-actions"` for a separated, right-aligned form
footer. Text actions keep the same control dimensions; semantic title links and
clickable cards retain their context-specific presentation. Tab navigation with
more than three choices scrolls horizontally on narrow screens; shorter category
groups continue to share one row. Sign out is last inside the account menu.

`DateField` is mandatory for calendar-day inputs, including filters and editing
forms. It preserves native `YYYY-MM-DD` values, labels, refs and input constraints;
callers own date/time-zone policy. Labels remain to the left of values. Compose it
beside `DepartmentScope` or `CompactSelect` in `iop-scope-toolbar`: compact content-sized fields, bounded
values, equal gaps and no full-width enclosing panel. Wrap whole controls on narrow
screens; standalone department fields remain bounded too. `DepartmentScope` accepts
optional `caption` and `emptyLabel` for configured area/location context while
preserving the same native selection surface.

`AddButton` and `RefreshButton` use the same shared `IconButton` treatment as search:
neutral navy line icons, white bordered surfaces and equally sized keyboard targets.
Use the Assign label/title on the Workforce plus. Presentation dimensions come from
`toolbarControlSize`, `toolbarIconSize` and `toolbarGap` tokens. Features must not
redefine these controls in local styles or introduce raw `type="date"` inputs.
`check:design` enforces this during every web build, including Docker. See the
[mandatory contract](../../../../../docs/design/visual-identity.md#mandatory-compact-controls--iop-191).

`SectionHeading` accepts an optional `trail` of already-labelled breadcrumb items
with caller-owned return callbacks. The final item names the current page. Preserve
category/date/department context when moving between a collection and its details.


`Popover` is a non-modal anchored disclosure for compact account/activity panels.
Callers supply the trigger content and panel actions; it owns initial focus, native
Tab navigation, Escape restoration and outside dismissal. Never add backdrop blur.
Use `placement="viewport"` for controls within cards: the floating panel stays
inside the viewport and follows scrolling without changing its card's size.
For viewport placement, `alignment="start"` aligns a left-side filter with its
trigger; the default `end` alignment remains appropriate for account/KPI controls.
`triggerTitle` can provide a short tooltip while `label` identifies the specific
record for assistive technology. Use `iop-popover-toggle--minimal` for an inline
information icon.
`ActionIcon` supplies the shared account/search/bell glyphs. Reuse `AddButton` for
New entry and `IconButton` plus the search glyph for Search history launchers.
`Table variant="records"` refines operational record surfaces without changing
semantic table structure or alignment policy.


IOP-193 account composition uses an initials-only 44px trigger and a compact identity
header inside the popover. Language (DE/EN) and authorized View as use inline labels
with right-aligned native selectors. Preserve keyboard selection and actual-role
identity when previewing another role; the native demonstration header retains its
existing separate preview disclosure.
