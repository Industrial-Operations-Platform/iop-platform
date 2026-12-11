import { t } from "../../../../localization/i18n";
import { useEffect, useRef, useState } from "react";
import { changeReportFilter, completeReportAncestors } from "../../domain/report-filters";
import { prepareReportFilters } from "../../application/apply-report-filters";
import {
  Button,
  Disclosure,
  Field,
  FieldRow,
  FilterForm,
  MonthMultiPicker,
  monthSelectionSummary,
  Select,
  ValueFilter,
} from "../../../../design/components";
import {
  changeSelection,
  monthSelection,
  reportViews,
} from "../../application/workspace";
import {
  dimensions,
  type Dimension,
  type Report,
  type ReportRequest,
} from "../../domain/models";
import { labels } from "./labels";
export function ReportFilters({
  selection,
  months = [],
  view,
  report,
  loadOptions,
  onApply,
}: {
  selection: ReportRequest;
  months?: string[];
  view: number;
  report: Report | null;
  loadOptions?: (selection: ReportRequest) => Promise<Report>;
  onApply: (s: ReportRequest) => void;
}) {
  const [draft, setDraft] = useState(selection);
  const appliedMonths = selection.months ?? [selection.from.slice(0, 7)];
  const [draftMonths, setDraftMonths] = useState(appliedMonths);
  const draftRequest = monthSelection(draft, draftMonths);
  const [optionRequest, setOptionRequest] = useState<ReportRequest>();
  const optionKey = JSON.stringify({
    months: draftRequest.months,
    filters: draft.filters ?? {},
  });
  const [preview, setPreview] = useState<{ key: string; report: Report }>();
  const [failed, setFailed] = useState(false);
  const [applying, setApplying] = useState(false);
  const submitting = useRef(false);
  const submission = useRef(0);
  const draftKey = JSON.stringify(draftRequest);
  const latestDraftKey = useRef(draftKey);
  latestDraftKey.current = draftKey;
  const changed = draftKey !== JSON.stringify(monthSelection(selection, appliedMonths));
  const latestOptionKey = useRef(optionKey);
  latestOptionKey.current = optionKey;
  useEffect(() => {
    if (!loadOptions || !optionRequest) return;
    let active = true;
    const timer = setTimeout(() => {
      void loadOptions(optionRequest).then(
        (result) => {
          if (!active || latestOptionKey.current !== optionKey) return;
          setPreview({ key: optionKey, report: result });
          setDraft(current => {
            if (submitting.current || latestOptionKey.current !== optionKey) return current;
            const filters = completeReportAncestors(current.filters, result.filterAncestors);
            return JSON.stringify(filters) === JSON.stringify(current.filters ?? {}) ? current : { ...current, filters };
          });
        },
        () => { /* Suggestions are optional; Apply can retry the submitted criteria. */ },
      );
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [optionRequest, loadOptions]);
  useEffect(() => () => { submission.current++; }, []);
  const optionsFor = (field: Dimension) => {
    const prefix = (request: ReportRequest) =>
      JSON.stringify({
        months: [...(request.months ?? [request.from.slice(0, 7)])].sort(),
        filters: dimensions.slice(0, dimensions.indexOf(field))
          .map((key) => request.filters?.[key] ?? []),
      });
    // Ancestors remain usable while a new descendant list is loading.
    const candidate = [preview?.report, report].find(
      (candidate) => candidate && prefix(candidate.selection) === prefix(draftRequest),
    );
    return (candidate ?? report)?.options[field] ?? [];
  };
  const choices = [...new Set([...months, ...appliedMonths])].sort();
  const activeCount =
    Object.values(selection.filters ?? {}).flat().length +
    (selection.search ? 1 : 0) +
    (choices.some((month) => !appliedMonths.includes(month)) ? 1 : 0);
  const clear = () => {
    const cleared = changeSelection(selection, { filters: {}, search: "" });
    const next = monthSelection(cleared, choices);
    setDraft(next);
    setDraftMonths(next.months ?? appliedMonths);
    submission.current++;
    submitting.current = false;
    setApplying(false);
    setFailed(false);
    setOptionRequest(undefined);
    onApply(next);
  };
  return (
    <FilterForm
      className="analysis-filters"
      onSubmit={(e) => {
        e.preventDefault();
        if (!draftMonths.length || submitting.current) return;
        setFailed(false);
        if (!loadOptions) { onApply(draftRequest); return; }
        submitting.current = true;
        setApplying(true);
        const token = ++submission.current;
        void prepareReportFilters(draftRequest, loadOptions).then(next => {
          if (submission.current === token && latestDraftKey.current === draftKey) onApply(next);
        }, () => {
          if (submission.current === token && latestDraftKey.current === draftKey) setFailed(true);
        }).finally(() => {
          if (submission.current === token) { submitting.current = false; setApplying(false); }
        });
      }}
    >
      <div className="analysis-date-filters">
        <MonthMultiPicker
          value={draftMonths}
          months={choices}
          onChange={(value) => {
            setDraftMonths(value);
            setFailed(false);
            setOptionRequest(undefined);
          }}
        />
        <p>
          {t(
            "Choose dates and conditions, then apply filters. Dates stay selected in all detail views.",
          )}
        </p>
        {!draftMonths.length && (
          <p role="alert">{t("Select at least one month.")}</p>
        )}
      </div>
      <Disclosure
        className="analysis-filter-panel"
        variant="plain"
        summary={
          <>
            {t("Breakdown · ")}
            {monthSelectionSummary(appliedMonths)}
            {activeCount > 0 ? t(" · {0} active", [activeCount]) : ""}
          </>
        }
      >
        <FieldRow>
          {view > 1 && (
            <>
              <Field>
                {t("Group by ")}
                <Select
                  aria-label={t("Group by")}
                  value={draft.dimension}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      dimension: e.target.value as Dimension,
                    })
                  }
                >
                  {dimensions.map((d) => (
                    <option key={d} value={d}>
                      {labels[d]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field>
                {t("Measure ")}
                <Select
                  aria-label={t("Measure")}
                  value={draft.metric}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      metric: e.target.value as ReportRequest["metric"],
                    })
                  }
                >
                  <option value="frequency">{t("Frequency")}</option>
                  <option value="duration">{t("Duration · minutes")}</option>
                </Select>
              </Field>
              <Field>
                {t("Period ")}
                <Select
                  aria-label={t("Period")}
                  value={draft.period}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      period: e.target.value as ReportRequest["period"],
                    })
                  }
                >
                  <option value="day">{t("Daily")}</option>
                  <option value="week">{t("Weekly")}</option>
                  <option value="month">{t("Monthly")}</option>
                </Select>
              </Field>
            </>
          )}
        </FieldRow>
        {view > 1 && (
          <>
            <FieldRow className="analysis-dimension-filters">
              {reportViews[view].filters.filter(d => d !== 'frequency' && d !== 'duration').map(d => {
                const selected = draft.filters?.[d] ?? [];
                const choices = [...new Set([...(optionsFor(d) ?? []), ...selected])];
                const multiple = d === 'equipment' && selected.length > 1;
                let summaryValue = '__selected_equipment__';
                while (choices.includes(summaryValue)) summaryValue += '_';
                return (
                  <Field key={d}>
                    {labels[d]}
                    <Select
                      aria-label={labels[d] + t(" filter")}
                      value={multiple ? summaryValue : selected[0] ?? ""}
                      onChange={(event) => {
                        if (multiple && event.target.value === summaryValue) return;
                        setFailed(false);
                        const next = {
                          ...draft,
                          filters: changeReportFilter(draft.filters, d, event.target.value),
                        };
                        setDraft(next);
                        if (draftMonths.length) setOptionRequest(monthSelection(next, draftMonths));
                      }}
                    >
                      {multiple && <option value={summaryValue} disabled>{t('{0} selected', [selected.length])}</option>}
                      <option value="">{t("All")}</option>
                      {choices.map((value) => (
                        <option key={value} value={value}>{value}</option>
                      ))}
                    </Select>
                    {multiple && <small>{t('Use Find equipment to review or change this set.')}</small>}
                  </Field>
                );
              })}
            </FieldRow>
            {!!reportViews[view].filters.some(d => d === 'frequency' || d === 'duration') && <FieldRow className="analysis-number-filters" role="group" aria-label={t('Numeric filters')}>
              {reportViews[view].filters.filter(d => d === 'frequency' || d === 'duration').map(d => (
                <ValueFilter
                  key={d}
                  label={d === 'duration' ? t('Duration (seconds)') : t('Frequency')}
                  value={draft.filters?.[d]?.[0] ?? ""}
                  options={optionsFor(d)}
                  hint={
                    d === "duration"
                      ? t('Exact accumulated alarm seconds.')
                      : t('Exact occurrence count.')
                  }
                  inputMode={d === 'duration' ? 'decimal' : 'numeric'}
                  onChange={(value) =>
                    setDraft({
                      ...draft,
                      filters: changeReportFilter(draft.filters, d, value),
                    })
                  }
                />
              ))}
            </FieldRow>}
            <p>
              {t("Selecting a lower filter fills its unique higher filters. Ambiguous values stay All. Changing a higher filter clears the following filters.")}
            </p>
          </>
        )}
      </Disclosure>
      {changed && <p className="analysis-footnote">{t("Changes ready to apply.")}</p>}
      {applying && <p role="status">{t("Applying filters…")}</p>}
      {failed && <p role="alert">{t("Could not validate these filters. Check the values and try again.")}</p>}
      <FieldRow className="analysis-filter-actions">
        <Button type="submit" disabled={!draftMonths.length || applying}>
          {t("Apply filters ")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="analysis-clear-filters"
          onClick={clear}
        >
          {t("Clear filters ")}
        </Button>
      </FieldRow>
    </FilterForm>
  );
}
