import { useEffect, useState } from "react";
import { t } from "../../../../localization/i18n";
import { Alert, Button, CompactSelect, DateField, DetailFacts, Disclosure, FieldRow, MetricCard, MetricGrid,
  Panel, Table, TableText, TableViewport } from "../../../../design/components";
import type { AnalysisWorkspace } from "../../application/workspace";
import type { Report, ReportRequest } from "../../domain/models";
import { equipmentFamilyAnalysis, familyPeriodSelection, type FamilyFocus } from "../../domain/equipment-family";
import { eligibleImportedDates } from "../../domain/report-days";
import { number } from "../echarts/charts";
import { Plot } from "./Plot";
import { EquipmentGroupSummary } from "./EquipmentGroupSummary";
import type { EquipmentGrouping } from "../../domain/equipment-designation";
import { SpatialEquipmentAnalysis, type EquipmentAnalysisMode, type EquipmentLocationRenderer, type EquipmentLocateRequest } from './SpatialEquipmentAnalysis';

const measure = (value: number | null) => value === null ? t("Unavailable") : number(value);
const share = (value: number | null) => value === null ? t("Unavailable") : `${number(value)}%`;
const noSelection = () => {};

export function EquipmentFamilyAnalysis({ report, application, onEquipment, mode = 'data', renderLocation, initialFocus = { kind: 'all' }, locateRequest }: {
  report: Report;
  application: AnalysisWorkspace;
  onEquipment: (code: string, selection: ReportRequest, focus: FamilyFocus) => void;
  mode?: EquipmentAnalysisMode;
  renderLocation?: EquipmentLocationRenderer;
  initialFocus?: FamilyFocus;
  locateRequest?: EquipmentLocateRequest;
}) {
  const [focus, setFocus] = useState<FamilyFocus>(initialFocus);
  const [focused, setFocused] = useState<{ key: string; report: Report }>();
  const [failed, setFailed] = useState<{ key: string; message: string }>();
  const [retry, setRetry] = useState(0);
  const [equipmentGrouping, setEquipmentGrouping] = useState<EquipmentGrouping>("place");
  const [groupSummaryOpen, setGroupSummaryOpen] = useState(false);
  const [contributionsOpen, setContributionsOpen] = useState(false);
  const key = JSON.stringify(focus);
  const dates = eligibleImportedDates(report);
  const months = report.selection.months ?? [...new Set(dates.map(date => date.slice(0, 7)))];
  const snapshot = focus.kind === "all" ? report : focused?.key === key ? focused.report : undefined;
  const error = failed?.key === key ? failed.message : undefined;
  const summary = snapshot && equipmentFamilyAnalysis(snapshot);
  useEffect(() => {
    if (focus.kind === "all") return;
    let live = true;
    setFailed(undefined);
    try {
      const selection = familyPeriodSelection(report, focus);
      const cached = application.cachedReport(selection);
      if (cached && cached.revision === report.revision) setFocused({ key, report: cached });
      else void application.report(selection).then(result => {
        if (!live) return;
        if (result.revision !== report.revision) throw new Error("Family data changed. Refresh the analysis before inspecting this period.");
        setFocused({ key, report: result });
      }).catch(() => {
        if (live) setFailed({ key, message: "Family period could not be loaded. Refresh the analysis or try again." });
      });
    } catch (error) {
      setFailed({ key, message: error instanceof Error ? error.message : "Family period could not be loaded. Refresh the analysis or try again." });
    }
    return () => { live = false; };
  }, [application, report, key, retry]);
  return <div className="analysis-equipment-detail analysis-family-detail">
    <Panel className="analysis-family-context">
      <div className="analysis-family-context-heading">
      <div><h2>{t("Equipment family detail")}</h2>
        <p className="analysis-footnote">{report.selection.filters?.sector?.[0]} · {report.selection.filters?.area?.[0]} · {t('{0} selected equipment items', [report.selection.filters?.equipment?.length ?? 0])}</p>
      </div>
      <FieldRow>
        <CompactSelect caption="Inspect period" value={focus.kind}
          choices={[{ id: "all", label: t("All selected months") },
            ...(months.length ? [{ id: "month", label: t("One month") }] : []),
            ...(dates.length ? [{ id: "day", label: t("One reporting day") }] : [])]}
          onChange={value => {
            const kind = value as FamilyFocus["kind"];
            setFocus(kind === "all" ? { kind } : { kind, value: kind === "month" ? months.at(-1)! : dates.at(-1)! });
          }} />
        {focus.kind === "month" && <CompactSelect caption="Month" label="Family month" value={focus.value}
          choices={months.map(month => ({ id: month, label: month }))}
          onChange={value => setFocus({ kind: "month", value })} />}
        {focus.kind === "day" && <DateField label={t("Family reporting day")} value={focus.value}
          min={report.selection.from} max={new Date(Date.parse(report.selection.toExclusive) - 86400000).toISOString().slice(0, 10)}
          onChange={event => setFocus({ kind: "day", value: event.target.value })} />}
      </FieldRow>
      </div>
      <Disclosure summary={t('Analysis context')}>
      <DetailFacts items={[
        { label: t("Location"), value: `${report.selection.filters?.sector?.[0]} · ${report.selection.filters?.area?.[0]}` },
        { label: t("Selected equipment"), value: number(report.selection.filters?.equipment?.length ?? 0) },
        { label: t("Selected months"), value: months.join(", ") },
      ]} />
      <p>{t("Inspect the selected equipment together and compare each component's contribution to the location's recorded alarms.")}</p>
      <p className="analysis-footnote">{t("Alarm minutes are added across equipment and may overlap. They do not measure elapsed disruption or downtime for the zone.")}</p>
      </Disclosure>
    </Panel>
    {error && <Alert>{t(error)} <Button variant="secondary" onClick={() => { setFailed(undefined); setRetry(value => value + 1); }}>{t("Retry")}</Button></Alert>}
    {!snapshot && !error && <p role="status">{t("Loading family period…")}</p>}
    <SpatialEquipmentAnalysis report={snapshot ?? { ...report, dates: [], equipmentBreakdown: undefined }} mode={mode} renderLocation={renderLocation}
      locateRequest={locateRequest} onEquipment={code => { if (snapshot) onEquipment(code, snapshot.selection, focus); }}
      summary={summary && snapshot && <>
      <h2>{focus.kind === "all" ? t("Combined family totals") : t("Combined family totals · {0}", [focus.value])}</h2>
      <MetricGrid aria-label={t("Family totals")}>
        <MetricCard label="Total frequency" value={number(summary.frequency)}>
          <small>{t("occurrences")}</small><p>{measure(summary.frequencyPerDay)} {t("occurrences/day")}</p>
        </MetricCard>
        <MetricCard label="Accumulated alarm minutes" value={number(summary.minutes)}>
          <small>{t("alarm minutes")}</small><p>{measure(summary.minutesPerDay)} {t("alarm minutes/day")}</p>
        </MetricCard>
        <MetricCard label="Alarm minutes per occurrence" value={measure(summary.minutesPerOccurrence)} />
        <MetricCard label="Equipment with activity" value={summary.activeEquipment === null ? t("Unavailable") : `${number(summary.activeEquipment)} / ${number(summary.codes.length)}`} />
        <MetricCard label="Days with activity" value={summary.activeDays === null ? t("Unavailable") : `${number(summary.activeDays)} / ${number(summary.importedDays)}`} />
      </MetricGrid>
      <p className="analysis-footnote">{t("Daily averages include imported days without matching alarms. Missing dates are excluded.")}</p>
      </>}>
    {summary && snapshot && <>
      <div className="analysis-equipment-insights">
        <Plot kind="trend" title={t("Combined family activity over time")} report={snapshot} onSelect={noSelection} />
        <Panel><h2>{t("Activity highlights")}</h2><DetailFacts items={[
          { label: t("Largest alarm-time contributor"), value: !summary.members ? t("Unavailable") : summary.leadingMinutes ? `${summary.leadingMinutes.code} · ${number(summary.leadingMinutes.minutes)} ${t("alarm minutes")} · ${share(summary.leadingMinutes.minutesShare)}` : t("No activity recorded") },
          { label: t("Most frequent equipment"), value: !summary.members ? t("Unavailable") : summary.leadingFrequency ? `${summary.leadingFrequency.code} · ${number(summary.leadingFrequency.frequency)} ${t("occurrences")}` : t("No activity recorded") },
          { label: t("Peak daily frequency"), value: !summary.days ? t("Unavailable") : summary.peakFrequency ? `${number(summary.peakFrequency.value)} · ${summary.peakFrequency.dates[0]}` : t("No activity recorded") },
          { label: t("Peak daily alarm time"), value: !summary.days ? t("Unavailable") : summary.peakMinutes ? `${number(summary.peakMinutes.value)} ${t("alarm minutes")} · ${summary.peakMinutes.dates[0]}` : t("No activity recorded") },
          { label: t("Last reported activity"), value: !summary.days ? t("Unavailable") : summary.lastActivity ?? t("No activity recorded") },
        ]} /></Panel>
      </div>
      {!summary.importedDays && <Panel variant="empty"><h2>{t("No eligible imported days in this period")}</h2></Panel>}
      {snapshot.totals.records === 0 && <Panel variant="empty"><h2>{t("No matching records")}</h2><p>{t("Adjust the dates or dimension filters.")}</p></Panel>}
      {application.canInterpretEquipment && summary.members && <EquipmentGroupSummary members={summary.members} application={application}
        grouping={equipmentGrouping} onGrouping={setEquipmentGrouping} open={groupSummaryOpen} onToggle={setGroupSummaryOpen} />}
      <Disclosure variant="panel" className="analysis-family-contributions" summary={t("Individual equipment contributions")}
        open={contributionsOpen} onToggle={event => setContributionsOpen(event.currentTarget.open)}>
        {!summary.members ? <Alert>{t("Complete equipment totals are unavailable for this snapshot. Refresh the analysis.")}</Alert> :
          <TableViewport><Table className={`analysis-family-members${application.canInterpretEquipment ? " analysis-family-designations" : ""}`}>
            <caption>{t("All selected equipment · current period")}</caption>
            <thead><tr>
              <th scope="col" data-align="text">{t("Equipment code")}</th>
              {application.canInterpretEquipment && <><th scope="col" data-align="text">{t("Component class")}</th><th scope="col" data-align="text">{t("Place code")}</th></>}
              <th scope="col" data-align="number">{t("Frequency")}</th>
              <th scope="col" data-align="number">{t("Alarm minutes")}</th>
              <th scope="col" data-align="number">{t("Share of frequency")}</th>
              <th scope="col" data-align="number">{t("Share of alarm time")}</th>
              <th scope="col" data-align="number">{t("Alarm minutes per occurrence")}</th>
            </tr></thead>
            <tbody>{summary.members.map(member => <tr key={member.code}>
              <th scope="row" data-align="text"><Button variant="text" onClick={() => onEquipment(member.code, snapshot.selection, focus)}><TableText>{member.code}</TableText></Button></th>
              {application.canInterpretEquipment && <>
                <td data-align="text">{t(application.describeEquipment(member.code)?.classLabel ?? "Unclassified")}</td>
                <td data-align="text">{application.describeEquipment(member.code)?.placeKey ?? t("Unclassified")}</td>
              </>}
              <td data-align="number">{number(member.frequency)}</td><td data-align="number">{number(member.minutes)}</td>
              <td data-align="number">{share(member.frequencyShare)}</td><td data-align="number">{share(member.minutesShare)}</td>
              <td data-align="number">{measure(member.minutesPerOccurrence)}</td>
            </tr>)}</tbody>
            <tfoot><tr><th scope="row" data-align="text">{t("Combined family totals")}</th>
              {application.canInterpretEquipment && <td colSpan={2} />}
              <td data-align="number">{number(summary.frequency)}</td><td data-align="number">{number(summary.minutes)}</td>
              <td data-align="number">{share(summary.frequency > 0 ? 100 : null)}</td><td data-align="number">{share(summary.minutes > 0 ? 100 : null)}</td>
              <td data-align="number">{measure(summary.minutesPerOccurrence)}</td>
            </tr></tfoot>
          </Table></TableViewport>}
      </Disclosure>
      <Disclosure className="analysis-family-data" variant="panel" summary={t("Explore data · combined monthly and daily activity")}>
        <TableViewport><Table><caption>{t("Monthly family totals")}</caption>
          <thead><tr><th scope="col" data-align="text">{t("Month")}</th><th scope="col" data-align="number">{t("Frequency")}</th><th scope="col" data-align="number">{t("Alarm minutes")}</th><th scope="col" data-align="number">{t("Days with activity")}</th></tr></thead>
          <tbody>{summary.months.map(month => <tr key={month.month}>
            <th scope="row" data-align="text"><Button variant="text" onClick={() => setFocus({ kind: "month", value: month.month })}>{month.month}</Button></th>
            <td data-align="number">{number(month.frequency)}</td><td data-align="number">{number(month.minutes)}</td><td data-align="number">{month.activeDays} / {month.importedDays}</td>
          </tr>)}</tbody>
        </Table></TableViewport>
        <TableViewport><Table><caption>{t("Daily family totals")}</caption>
          <thead><tr><th scope="col" data-align="text">{t("Date")}</th><th scope="col" data-align="number">{t("Frequency")}</th><th scope="col" data-align="number">{t("Alarm minutes")}</th></tr></thead>
          <tbody>{summary.days?.map(day => <tr key={day.date}>
            <th scope="row" data-align="text"><Button variant="text" onClick={() => setFocus({ kind: "day", value: day.date })}>{day.date}</Button></th>
            <td data-align="number">{number(day.frequency)}</td><td data-align="number">{number(day.minutes)}</td>
          </tr>)}</tbody>
        </Table></TableViewport>
      </Disclosure>
    </>}
    </SpatialEquipmentAnalysis>
  </div>;
}
