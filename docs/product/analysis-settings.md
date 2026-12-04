# Analysis settings and monthly KPI references

Administrators manage these settings under **Data administration → Data preparation**
and **Data administration → KPI settings & goals**. In German, the first path is
**Datenverwaltung → Datenaufbereitung → Analyse-Ausschlüsse**.

## Monthly comparisons

Investigation filters use **Months to compare → Choose months**. Choose a year
and mark its imported months, then switch years to add nonconsecutive months
without losing earlier choices. **Whole year** selects or clears only the displayed
year; **Select all months** and **Clear month selection** affect the whole month
selection. Unavailable months are disabled, while retained selections remain
inspectable. **Done** closes the selector; **Apply filters** applies the draft.
An empty selection cannot be applied. Other analytical filters stay selected.

Large selections show counts and year coverage instead of listing every month.
Selections remain active through analytical details; **Clear filters** restores
all available months and clears other criteria. The Executive Overview keeps its
single-month scope. Existing reporting-range/query budgets still apply.

The selected month's KPI is its total divided by eligible imported days in that
month. Without an explicit goal, its reference is the same KPI's total over all
eligible imported days **across the entire available history**, divided by that
historical day count. This is a day-weighted average, not an unweighted average of
monthly averages. The reference includes the selected month and any later months
already imported. Every selected month uses the same historical average until
imports or reporting settings change.

For an installation with imports from May through September:

- May, June, July, August, and September all compare against the May–September
  historical average.
- If May is the only imported month, its average equals the historical reference.
- Importing another month updates the reference for every selected month.
- An explicit daily-average goal takes priority in every month, including May.

Eligible imported days with no matching alarms count as zero; missing dates and
excluded weekdays do not count. Details show the historical coverage and date range.

## Find equipment by code or shared prefix

**Find equipment** searches imported identifiers across the authorized source
history. Mark several checkboxes manually, or enter the shared start of their
codes and use **Select prefix**. Prefix matching is literal and case insensitive;
it includes only codes starting with that text. You can unmark individual results.

When an exact equipment analysis is already open, search starts with its complete
selection marked. **Add to current selection** continues it, retaining applied
months, message/type/numeric filters, search text and reporting period. **Start a
new selection** clears the dialog draft so another location can be chosen; opening
that fresh analysis replaces unrelated filters while retaining the selected months.
Neither choice changes the report until **Open analysis**. Closing cancels the
dialog draft. The continuation button can also restore the original selection
after starting a fresh draft.

The first marked item fixes its exact Halle / Bereich. If the same prefix occurs
in several locations, mark one item in the intended location before selecting
the prefix. Other locations are disabled until the selection is cleared. Codes
stay selected while searching for additional sensors or motors; expand the
selection summary to inspect or remove them.

Select up to 100 equipment items. Search returns at most 100 tuples; when more
exist, narrow the code before using prefix selection so the family is complete.
**Open analysis** applies the selected exact codes to **Daily / monthly**, using
the chosen continuation/fresh-selection behavior. Multiple codes in the
same location use the focused family view below; one code uses the single-equipment
view. Closing the dialog discards the draft. Prefix selection does not register a physical location
or create asset relationships.

The equipment filter displays the complete selected count for a multi-code set;
it never presents only its first code as the full selection. Applying another
filter retains every selected code. Use **Find equipment** to review/change the
set, or choose a single code/**All** explicitly in the filter. Frequency and
duration filters have separate aligned fields and concise localized hints.
Frequency accepts an exact count; duration filtering uses exact accumulated alarm
**seconds**, while report totals/charts continue to display minutes.

With at least two equipment items marked, **Save this selection** opens a name
field. **Save search** retains the complete explicit set, including codes from
different sections within the same Halle / Bereich. Expand **Saved searches** to
filter names, load a set into the draft or remove a saved search. Loading does not
change the current report until **Open analysis**; it starts a fresh equipment
selection using the currently selected months. Closing cancels the draft.

Saved searches belong to the signed-in user and current organization/site/source,
and are available in another browser after signing in. Keep up to 50 named searches,
each containing 2–100 distinct codes at one exact location. Names are limited to
80 characters and cannot duplicate an active personal name (case insensitive).
The complete saved-search request is bounded to 20,000 JSON characters. Saved
codes are references, not a live prefix or cached report: newly imported matching
codes are not added automatically, and absent activity remains absent. Removing a
search leaves the current draft, reports and equipment unchanged.

The report endpoint accepts all 100 selected equipment codes; other dimensions
remain limited to 50 values each and the combined filter budget remains 200.

## Equipment family analysis

Selecting several equipment codes in one exact Halle / Bereich opens **Equipment
family detail** within Daily / monthly. It shows combined frequency/alarm minutes,
daily averages, the weighted minutes-per-occurrence ratio, equipment with activity
and active imported days. Every selected member appears in the contribution table
with its frequency, alarm minutes, share of both joint totals and weighted ratio;
members with no matching activity remain visible with zero measures.

Use **Inspect period** to inspect all selected months, one selected month or an
eligible imported reporting day. Joint totals and individual contributions switch
together, keeping all other filters and the same report revision. The monthly and
daily joint tables also open a month/day directly. A member code opens its existing
single-equipment detail for that inspected period. Activity highlights identify
the largest alarm-time contributor, most frequent member, daily peaks and latest
activity. The shared trend plots joint frequency and accumulated alarm minutes.

Individual totals come from a complete server report grouped by the selected codes,
not source-row pages or top-ten chart series. Missing imports and excluded days
remain absent; eligible imported dates with no matching alarms count as zero.
Overlapping component alarms are added, so these sums describe recorded alarm
activity and cannot establish elapsed disruption or downtime for the whole zone.

For the explicitly configured Hitliste sources, the [supplied designation
reference](equipment-designations.md) interprets installation, place, component
class/reference, connection and documented cabinet/terminal categories. Search
results display this evidence. Mark an equipment item and use **Select same place**
to retrieve its complete exact installation/place family in that Halle / Bereich,
including dot/underscore variants. The original identifiers remain unchanged.
Incomplete lookups and families above 100 codes require manual refinement.

The family view can summarise complete member totals by place, component class or
component reference. Connection variants share a descriptive component reference
but remain separate additive source codes. The grouping choice stays selected
while inspecting another day/month. Individual rows show class and place; opening
one row shows the parsed details. A `B` label retains the manual's broad
photoelectric/proximity/PPI meaning. Unknown or unconfigured conventions stay
unclassified; these suggestions do not register or physically verify equipment.

## One equipment identifier

On **Data Analysis → Daily / monthly**, selecting exactly one
**Betriebsmittelkennzeichen** opens a focused equipment view. Its totals cover all
eligible matching source rows in the selected months and filters, independent of
ranking limits and source-row pagination. Clearing the equipment filter restores
the group comparison.

The view shows total frequency, accumulated alarm minutes, daily averages, alarm
minutes per reported occurrence, days with activity, daily frequency/time peaks,
last reported activity and the most frequent matching message. The daily table
includes eligible imported dates without matching alarms as zero; missing imports
remain absent and appear as gaps in the trend. Weekly/monthly display still uses
a daily snapshot pinned to the same report revision for daily observations.

Activity means positive reported frequency or accumulated alarm time. Tied peaks
show the earliest date and the number of tied days. Alarm minutes per occurrence
is total seconds divided by 60 and total frequency, not an average of daily
averages or a measured individual incident duration. A zero frequency denominator
is unavailable. Equipment codes remain source identifiers; accumulated alarm time
does not establish downtime or live sensor health.

## Error analysis with one or two errors

When **Error analysis** is grouped by **Meldetext** and the complete matching set
contains one or two error types, it shows full filtered totals, daily averages,
alarm minutes per occurrence and each error's frequency/time contribution. Only
**Duration versus frequency** is plotted. Three or more errors retain the monthly
comparison and Pareto charts; other grouping dimensions keep their existing views.
The boundary uses the server's complete group count, not the visible ranking size.

Every duration-versus-frequency point exposes its name, frequency and accumulated
alarm minutes on hover, regardless of the selected measure. Selecting an error
still drills into the daily/monthly view with its filters intact. Imported-day,
zero-denominator and source-aggregate limitations are the same as above.

## Persistent analysis exclusions

Under **Analysis exclusions**, add a field and an exact value, then use
**Save historical preparation**. Meldetext suggestions include the retained message
catalog. Other supported fields are Bereich, Betriebsmittelkennzeichen, Typ, and
Meldegruppe. Values follow the configured normalization and explicit corrections;
matching is exact and case-sensitive after preparation. A row matching any rule is
excluded from reporting totals, charts, monthly KPI references, improvement
comparisons, and analytical asset history.

Rules apply to existing history and future imports. They do not delete original
files, admitted source rows, or relational facts. The administration file explorer
and message catalog retain those values for review and for removing exclusions.
Removing a rule and saving includes the rows again without reimporting. Active
rules remain visible in the analysis workspace. These reporting rules do not alter
the legacy pilot query API's caller-supplied filters.

Rules share the versioned reporting profile with corrections, mappings, and KPI
goals. Concurrent edits are rejected rather than overwriting a newer profile.
Saving requires administrator access. No message is excluded automatically.

Application updates preserve the installation's stored settings and data; they do
not copy local settings over Railway or restore an initial snapshot.
