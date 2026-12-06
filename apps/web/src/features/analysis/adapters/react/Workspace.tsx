import { t } from "../../../../localization/i18n";
import { AnalysisCalendarNotice } from "./AnalysisCalendarNotice";
import { SourceFiles } from "./SourceFiles";
import { ExecutiveMonthControls, MonthlyOverview } from "./MonthlyOverview";
import { ImportWorkspace } from "./ImportWorkspace";
import { ReportFilters } from "./ReportFilters";
import { Plot } from "./Plot";
import { SingleEquipmentAnalysis } from "./SingleEquipmentAnalysis";
import { EquipmentFamilyAnalysis } from "./EquipmentFamilyAnalysis";
import { selectedEquipmentFamily } from "../../domain/equipment-family";
import { FocusedErrorAnalysis } from "./FocusedErrorAnalysis";
import { EquipmentSearch } from "./EquipmentSearch";
import type { EquipmentAnalysisMode, EquipmentLocationRenderer, EquipmentLocateRequest } from './SpatialEquipmentAnalysis';
import { inspectFamilyEquipment, type EquipmentInspection } from '../../application/equipment-inspection';
import type { FamilyFocus } from '../../domain/equipment-family';
import { selectedEquipment } from "../../domain/single-equipment";
import { hasFewErrors } from "../../domain/error-analysis";
import { labels } from "./labels";
import {
  Actions,
  RefreshButton,
  Alert,
  Button,
  Disclosure,
  Dialog,
  Field,
  PageHeading,
  Panel,
  Select,
  Table,
  TableText,
  TableViewport,
  ViewNavigation,
} from "../../../../design/components";
import { useCallback, useEffect, useState } from "react";
import {
  AnalysisWorkspace,
  executiveSelection,
  drillInto,
  selectView,
  equipmentAnalysisSelection,
  equipmentChoicesFromSelection,
  reportViews,
} from "../../application/workspace";
import {
  type DemoContext,
  type Dimension,
  type ImportSummary,
  type Report,
  type ReportRequest,
} from "../../domain/models";
import { number } from "../echarts/charts";
import "./workspace.css";

type FamilyEquipmentAction = EquipmentInspection & { focus: FamilyFocus; mode: EquipmentAnalysisMode };

function Notice({ error }: { error: unknown }) {
  return error ? (
    <Alert>
      {error instanceof Error
        ? error.message
        : t("The operation could not be completed.")}
    </Alert>
  ) : null;
}
export function ReportWorkspace({
  application,
  context,
  administration,
  initialAdministrationTool = "imports",
  renderLocation,
}: {
  application: AnalysisWorkspace;
  context: DemoContext;
  administration: boolean;
  initialAdministrationTool?: "imports" | "files" | "preparation" | "kpis";
  renderLocation?: EquipmentLocationRenderer;
}) {
  const remembered = administration ? undefined : application.lastView;
  const [selection, setSelection] = useState<ReportRequest | null>(remembered?.selection ?? null),
    [report, setReport] = useState<Report | null>(() =>
      remembered ? application.cachedReport(remembered.selection) ?? null : null),
    [history, setHistory] = useState<ImportSummary[]>([]),
    [months, setMonths] = useState<string[]>([]);
  const [error, setError] = useState<unknown>(),
    [loading, setLoading] = useState(!report),
    [refresh, setRefresh] = useState(0),
    [template, setTemplate] = useState(remembered?.template ?? 0),
    [fileView, setFileView] = useState(initialAdministrationTool === "files");
  const [equipmentSearch, setEquipmentSearch] = useState(false);
  const [analysisMode, setAnalysisMode] = useState<EquipmentAnalysisMode>('data');
  const [equipmentAction, setEquipmentAction] = useState<FamilyEquipmentAction>();
  const [generalReturn, setGeneralReturn] = useState<FamilyEquipmentAction>();
  const [familyFocus, setFamilyFocus] = useState<FamilyFocus>({ kind: 'all' });
  const [locateRequest, setLocateRequest] = useState<EquipmentLocateRequest>();
  const returnToGeneral = () => {
    if (!generalReturn) return;
    setReport(null); setLoading(true);
    setTemplate(5); setSelection(generalReturn.general); setFamilyFocus(generalReturn.focus);
    setAnalysisMode(generalReturn.mode); setLocateRequest(undefined); setGeneralReturn(undefined);
  };
  const refreshHistory = () => {
    application.invalidateReports();
    setReport(null);
    setRefresh((value) => value + 1);
  };
  useEffect(() => {
    if (selection && !administration) application.lastView = { selection, template };
  }, [application, selection, template, administration]);
  useEffect(() => {
    if (!administration) setFileView(false);
  }, [administration]);
  useEffect(() => {
    let active = true;
    setLoading(!selection || !application.cachedReport(selection));
    setError(undefined);
    void application
      .loadHistory(administration)
      .then((x) => {
        if (active) {
          setHistory(x.history);
          setMonths(x.months);
          setSelection((current) =>
            current
              ? { ...current, revision: undefined, page: 1 }
              : x.selection
                ? template === 0
                  ? executiveSelection(
                      new Date(Date.parse(x.selection!.toExclusive) - 86400000)
                        .toISOString()
                        .slice(0, 7),
                    )
                  : selectView(x.selection, template)
                : null,
          );
          if (!x.selection || administration) setLoading(false);
        }
      })
      .catch((e) => {
        if (active) {
          setReport(null);
          setError(e);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [application, refresh, administration]);
  useEffect(() => {
    let active = true;
    if (!selection || administration) return;
    const cached = application.cachedReport(selection);
    if (cached) {
      setReport(cached);
      setLoading(false);
      setError(undefined);
      return;
    }
    setReport(null);
    setLoading(true);
    setError(undefined);
    void application
      .report(selection)
      .then((r) => {
        if (active) setReport(r);
      })
      .catch((e) => {
        if (active) setError(e);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [application, selection, administration, refresh]);
  const drill = (dimension: Dimension, key: string) => {
    if (!selection) return;
    const next = drillInto(selection, template, dimension, key);
    setTemplate(next.view);
    setSelection(next.selection);
  };
  const select = (key: string) => {
    if (selection) drill(selection.dimension, key);
  };
  const loadFilterOptions = useCallback(
    (request: ReportRequest) => application.previewReportFilters(request),
    [application],
  );
  const singleEquipment = template === 5 && report !== null &&
    selectedEquipment(report.selection) !== undefined;
  const equipmentFamily = template === 5 && report !== null && !!selectedEquipmentFamily(report.selection);
  const focusedErrors = template === 4 && report !== null && hasFewErrors(report);
  const canShowModel = template === 5 && !!renderLocation && !!selection && equipmentChoicesFromSelection(selection).length > 0;
  const equipmentMode = canShowModel ? analysisMode : 'data';
  return (
    <>
      <PageHeading
        title={
          administration && fileView
            ? t("Files & source rows")
            : administration
              ? t("Import & prepare")
              : t("Data analysis")
        }
        description={
          administration
            ? t("Manage daily files, import quality and reporting settings.")
            : t("Daily files. One persistent reporting history.")
        }
        actions={
          <Actions>
            {" "}
            {!administration && <Button variant="secondary" disabled={!selection}
              aria-haspopup="dialog" aria-expanded={equipmentSearch}
              onClick={() => setEquipmentSearch(true)}>{t("Find equipment")}</Button>}
            {!administration && generalReturn && <Button variant="secondary" onClick={returnToGeneral}>{t('Back to general analysis')}</Button>}
            {administration && (
              <Button
                aria-pressed={!fileView}
                onClick={() => setFileView(false)}
              >
                {t("Import & prepare ")}
              </Button>
            )}
            {administration && (
              <Button
                variant="secondary"
                aria-pressed={fileView}
                onClick={() => setFileView(true)}
              >
                {t("Files & source rows ")}
              </Button>
            )}
            <RefreshButton
              label="Refresh history"
              busy={loading}
              onClick={refreshHistory}
            />
          </Actions>
        }
      />
      {equipmentSearch && selection && !administration && <EquipmentSearch
        application={application} months={selection.months ?? [selection.from.slice(0, 7)]}
        currentEquipment={equipmentChoicesFromSelection(selection)}
        onClose={() => setEquipmentSearch(false)}
        onSelect={(equipment, mode) => {
          setEquipmentSearch(false);
          setAnalysisMode('data');
          setGeneralReturn(undefined); setFamilyFocus({ kind: 'all' }); setLocateRequest(undefined);
          setTemplate(5);
          setSelection(equipmentAnalysisSelection(selection, equipment, months, mode));
        }} />}
      {equipmentAction && <Dialog title={t('Equipment action')} onClose={() => setEquipmentAction(undefined)}>
        <p><strong>{equipmentAction.code}</strong></p>
        <p>{t('Choose whether to analyze this equipment individually or locate it in the 3D model.')}</p>
        <Actions>
          <Button onClick={() => {
            setReport(null); setLoading(true);
            setGeneralReturn(equipmentAction); setSelection(equipmentAction.detail); setTemplate(5);
            setAnalysisMode('data'); setLocateRequest(undefined); setEquipmentAction(undefined);
          }}>{t('Analyze this equipment')}</Button>
          <Button variant="secondary" disabled={!renderLocation} onClick={() => {
            setAnalysisMode(equipmentAction.mode === 'model' ? 'model' : 'combined');
            setLocateRequest(current => ({ code: equipmentAction.code, visit: (current?.visit ?? 0) + 1 }));
            setEquipmentAction(undefined);
          }}>{t('Locate in 3D model')}</Button>
          <Button variant="text" onClick={() => setEquipmentAction(undefined)}>{t('Cancel')}</Button>
        </Actions>
      </Dialog>}
      <Notice error={error} />
      {administration && fileView ? (
        <SourceFiles
          key={refresh + history.map((x) => x.importId).join(",")}
          application={application}
          history={history}
        />
      ) : administration ? (
        <ImportWorkspace
          initialSection={
            initialAdministrationTool === "files"
              ? "imports"
              : initialAdministrationTool
          }
          application={application}
          history={history}
          onImported={refreshHistory}
        />
      ) : (
        <>
          {selection && template === 0 && (
            <ExecutiveMonthControls
              months={months}
              month={selection.from.slice(0, 7)}
              onChange={(month) => setSelection(executiveSelection(month))}
            />
          )}
          {selection && template !== 0 && (
            <ReportFilters
              key={JSON.stringify(selection)}
              selection={selection}
              months={months}
              view={template}
              report={report}
              loadOptions={loadFilterOptions}
              onApply={(s) => { setFamilyFocus({ kind: 'all' }); setLocateRequest(undefined); setSelection(s); }}
            />
          )}
          {canShowModel && <ViewNavigation label="Analysis view" placement="inline" selected={analysisMode} onSelect={setAnalysisMode}
            items={[{ id: 'data', label: 'Data only' }, { id: 'combined', label: 'Data and model' }, { id: 'model', label: 'Model only' }]} />}
          {loading ? (
            <p role="status">{t("Loading historical analysis…")}</p>
          ) : !selection ? (
            <Panel variant="empty">
              <h2>{t("Your history starts with a CSV")}</h2>
              <p>
                {administration
                  ? t("Open Import & prepare to add a daily file.")
                  : t("An administrator can import daily files for analysis.")}
              </p>
            </Panel>
          ) : (
            report && (
              <>
                <AnalysisCalendarNotice
                  excludedWeekdays={report.excludedWeekdays}
                />
                {!!report.excludedValues?.length && (
                  <Disclosure summary={t("Analysis exclusions · {0} active", [report.excludedValues.length])}>
                    <ul>{report.excludedValues.map(rule => (
                      <li key={JSON.stringify(rule)}>{labels[rule.field]}: {rule.value}</li>
                    ))}</ul>
                  </Disclosure>
                )}
                {template === 0 && (
                  <MonthlyOverview
                    report={report}
                    onArea={(area) => drill("area", area)}
                  />
                )}
                {singleEquipment && <SingleEquipmentAnalysis report={report} application={application}
                  mode={equipmentMode} renderLocation={renderLocation} />}
                {equipmentFamily && <EquipmentFamilyAnalysis key={JSON.stringify(report.selection)} report={report} application={application}
                  mode={equipmentMode} renderLocation={renderLocation}
                  initialFocus={familyFocus} locateRequest={locateRequest}
                  onEquipment={(code, period, focus) => setEquipmentAction({ ...inspectFamilyEquipment(report.selection, period, code), focus, mode: equipmentMode })} />}
                {focusedErrors && <FocusedErrorAnalysis report={report} onSelect={select} />}
                {template !== 0 && !singleEquipment && !equipmentFamily && !focusedErrors && (
                  <p className="analysis-footnote">
                    {t(
                      "All eligible matching historical rows contribute to totals. Rankings show up to 100 of ",
                    )}
                    {number(report.groupCount)}{" "}
                    {t(
                      "groups; charts show the top 10 unless stated. Duration is accumulated alarm time, not plant downtime. ",
                    )}
                  </p>
                )}
                {template !== 0 && !singleEquipment && !equipmentFamily && !focusedErrors &&
                  (report.totals.records === 0 ? (
                    <Panel variant="empty">
                      <h2>{t("No matching records")}</h2>
                      <p>{t("Adjust the dates or dimension filters.")}</p>
                    </Panel>
                  ) : (
                    <div className="analysis-charts">
                      {template === 5 ? (
                        <>
                          <Plot
                            kind="trend"
                            title={t("Frequency and duration over time")}
                            report={report}
                            onSelect={select}
                          />
                          <Plot
                            kind="heatmap"
                            title={t("Group behavior by reporting period")}
                            report={report}
                            onSelect={select}
                          />
                        </>
                      ) : (
                        <>
                          <Plot
                            kind={template === 4 ? "messages" : "monthly"}
                            title={t("Comparison between months")}
                            report={report}
                            onSelect={select}
                          />
                          <Plot
                            kind="scatter"
                            title={t(
                              "Duration versus frequency · up to 100 groups",
                            )}
                            report={report}
                            onSelect={select}
                          />
                          <Plot
                            kind="frequency"
                            title={t("Top 10 by frequency · Pareto")}
                            report={report}
                            onSelect={select}
                          />
                          <Plot
                            kind="duration"
                            title={t("Top 10 by duration · Pareto")}
                            report={report}
                            onSelect={select}
                          />
                          {(template === 2 || template === 3) && (
                            <>
                              <Plot
                                kind="trend"
                                title={t("Frequency and duration over time")}
                                report={report}
                                onSelect={select}
                              />
                              <Plot
                                kind="heatmap"
                                title={t("Group behavior by reporting period")}
                                report={report}
                                onSelect={select}
                              />
                            </>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                {!singleEquipment && !equipmentFamily && <DataTables report={report} onSelect={select} />}
                <p className="analysis-footnote">
                  {t(
                    "Reporting dates come from file names; reporting windows are unknown. Missing dates are not zero activity. Monthly comparisons use only imported dates. ",
                  )}
                </p>
              </>
            )
          )}
          <ViewNavigation
            label={t("Analysis templates")}
            selected={template}
            items={reportViews.map(({ title }, id) => ({ id, label: title }))}
            onSelect={(i) => {
              setGeneralReturn(undefined); setFamilyFocus({ kind: 'all' }); setLocateRequest(undefined);
              setTemplate(i);
              if (selection) setSelection(selectView(selection, i, months));
            }}
          />
        </>
      )}
    </>
  );
}
function DataTables({
  report,
  onSelect,
}: {
  report: Report;
  onSelect: (key: string) => void;
}) {
  return (
    <Disclosure
      className="analysis-data"
      variant="panel"
      summary={<>{t(" Explore data · rankings and trends ")}</>}
    >
      <TableViewport>
        <Table>
          <caption>
            {t("Group totals · ")}
            {labels[report.selection.dimension]}
          </caption>
          <thead>
            <tr>
              <th scope="col" data-align="text">{t("Group")}</th>
              <th scope="col" data-align="number">{t("Frequency")}</th>
              <th scope="col" data-align="number">{t("Minutes")}</th>
              <th scope="col" data-align="number">{t("Rows")}</th>
            </tr>
          </thead>
          <tbody>
            {report.groups.map((g) => (
              <tr key={g.key}>
                <th scope="row" data-align="text">
                  <Button variant="text" onClick={() => onSelect(g.key)}>
                    <TableText>
                      {report.selection.dimension === "duration"
                        ? number(Number(g.key) / 60)
                        : g.key}
                    </TableText>
                  </Button>
                </th>
                <td data-align="number">{number(g.frequency)}</td>
                <td data-align="number">{number(g.minutes)}</td>
                <td data-align="number">{g.records}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </TableViewport>
      <TableViewport>
        <Table>
          <caption>{t("Historical trend")}</caption>
          <thead>
            <tr>
              <th scope="col" data-align="text">{t("Period")}</th>
              <th scope="col" data-align="number">{t("Frequency")}</th>
              <th scope="col" data-align="number">{t("Minutes")}</th>
            </tr>
          </thead>
          <tbody>
            {report.timeline.map((p) => (
              <tr key={p.period}>
                <th scope="row" data-align="text">{p.period}</th>
                <td data-align="number">{number(p.frequency)}</td>
                <td data-align="number">{number(p.minutes)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </TableViewport>
    </Disclosure>
  );
}
