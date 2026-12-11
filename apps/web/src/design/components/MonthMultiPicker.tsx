import { t, locale } from "../../localization/i18n";
import { useEffect, useRef, useState } from "react";
import { Button, Field, Input, Select } from "./Controls";
import { Popover } from "./Popover";

const monthLabel = (month: string, short = false) => new Intl.DateTimeFormat(locale(), {
  month: short ? "short" : "long", year: "numeric", timeZone: "UTC",
}).format(new Date(month + "-01T00:00:00Z"));

/** Small selections stay explicit; large histories remain bounded in filter headings. */
export function monthSelectionSummary(months: readonly string[]): string {
  const selected = [...new Set(months)].sort();
  if (!selected.length) return t("No months selected");
  if (selected.length <= 3) return selected.map(month => monthLabel(month, true)).join(", ");
  const first = selected[0], last = selected.at(-1)!;
  const distance = (Number(last.slice(0, 4)) - Number(first.slice(0, 4))) * 12 + Number(last.slice(5)) - Number(first.slice(5)) + 1;
  if (distance === selected.length) return t("{0} months · {1} – {2}", [selected.length, monthLabel(first, true), monthLabel(last, true)]);
  const years = [...new Set(selected.map(month => month.slice(0, 4)))];
  const coverage = years.length <= 3 ? years.join(", ") : `${years[0]}–${years.at(-1)}`;
  return t("{0} months selected · {1}", [selected.length, coverage]);
}

/** Year navigation changes presentation only; all selections remain caller-owned. */
export function MonthMultiPicker({
  value,
  months,
  onChange,
}: {
  value: string[];
  months: string[];
  onChange: (months: string[]) => void;
}) {
  const selected = [...new Set(value)].sort();
  const choices = [...new Set([...months, ...selected])].sort().reverse();
  const years = [...new Set(choices.map(month => month.slice(0, 4)))];
  const [year, setYear] = useState(selected.at(-1)?.slice(0, 4) ?? years[0] ?? "");
  const [mode, setMode] = useState<"months" | "year" | "range">("months");
  const timeline = useRef<HTMLDivElement>(null);
  const visibleYear = years.includes(year) ? year : years[0];
  const yearMonths = choices.filter(month => month.startsWith(visibleYear + "-"));
  const selectedInYear = yearMonths.filter(month => selected.includes(month)).length;
  const partialYear = selectedInYear > 0 && selectedInYear < yearMonths.length;
  const label = (month: string, short = false) => short
    ? new Intl.DateTimeFormat(locale(), { month: "short", timeZone: "UTC" }).format(new Date(month + "-01T00:00:00Z"))
    : monthLabel(month);
  const ordered = [...choices].sort();
  const start = selected[0] ?? ordered.at(-1) ?? "";
  const end = selected.at(-1) ?? start;
  const chooseRange = (from: string, to: string) => onChange(ordered.filter(month => month >= from && month <= to));
  useEffect(() => {
    timeline.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [visibleYear]);
  return (
    <fieldset className="iop-month-picker">
      <legend>{t("Date")}</legend>
      {choices.length === 0 ? <p>{t("No available months")}</p> : (
        <Popover label={t("Choose months")} placement="viewport" alignment="start" className="iop-month-popover"
          trigger={<><span>{monthSelectionSummary(selected)}</span><span aria-hidden="true">▾</span></>}>
          {close => <>
            <Field>
              {t("Year")}
              <Select aria-label={t("Year")} value={visibleYear} onChange={event => setYear(event.target.value)}>
                {years.map(item => <option key={item} value={item}>
                  {t("{0} ({1} selected)", [item, selected.filter(month => month.startsWith(item + "-")).length])}
                </option>)}
              </Select>
            </Field>
            <div ref={timeline} className="iop-month-timeline" role="group" aria-label={t("Year timeline")}>
              {years.map(item => <Button key={item} variant="secondary" aria-pressed={item === visibleYear}
                onClick={() => setYear(item)}>{item}<span className="iop-month-year-count" aria-label={t("{0} selected", [selected.filter(month => month.startsWith(item + "-")).length])}>
                  {selected.filter(month => month.startsWith(item + "-")).length}
                </span></Button>)}
            </div>
            <div className="iop-month-modes" role="group" aria-label={t("Date selection mode")}>
              {([['months', 'Individual months'], ['year', 'Whole year'], ['range', 'Month range']] as const).map(([key, title]) =>
                <Button key={key} variant="secondary" aria-pressed={mode === key} onClick={() => {
                  setMode(key);
                  if (key === "range" && selected.length) chooseRange(start, end);
                }}>{t(title)}</Button>)}
            </div>
            <p className="iop-month-summary" aria-live="polite">{monthSelectionSummary(selected)}</p>
            {mode === "range" ? <>
              <div className="iop-month-range">
                <Field>{t("From month")}<Select aria-label={t("From month")} value={start}
                  onChange={event => chooseRange(event.target.value, event.target.value > end ? event.target.value : end)}>
                  {ordered.map(month => <option key={month} value={month}>{monthLabel(month, true)}</option>)}
                </Select></Field>
                <Field>{t("Through month")}<Select aria-label={t("Through month")} value={end}
                  onChange={event => chooseRange(event.target.value < start ? event.target.value : start, event.target.value)}>
                  {ordered.map(month => <option key={month} value={month}>{monthLabel(month, true)}</option>)}
                </Select></Field>
              </div>
              <p className="iop-month-summary">{t("Includes available months from both ends of the range. Months without imports are skipped.")}</p>
            </> : mode === "year" ? <>
              <p className="iop-month-summary">{t("{0} available months in {1}", [yearMonths.length, visibleYear])}</p>
              <Button variant="secondary" onClick={() => onChange([...yearMonths].sort())}>{t("Use year {0}", [visibleYear])}</Button>
            </> : <>
            <label className="iop-month-year-toggle">
              <Input type="checkbox" aria-label={t("Select all months in {0}", [visibleYear])}
                aria-checked={partialYear ? "mixed" : selectedInYear === yearMonths.length}
                ref={input => { if (input) input.indeterminate = partialYear; }}
                checked={selectedInYear === yearMonths.length}
                onChange={event => onChange(event.target.checked
                  ? [...new Set([...selected, ...yearMonths])].sort()
                  : selected.filter(month => !month.startsWith(visibleYear + "-")))} />
              {t("Whole year")} ({selectedInYear}/{yearMonths.length})
            </label>
            <div className="iop-month-choices" role="group" aria-label={t("Months in {0}", [visibleYear])}>
              {Array.from({ length: 12 }, (_, index) => `${visibleYear}-${String(index + 1).padStart(2, "0")}`).map(month => (
                <label key={month} data-selected={selected.includes(month)} title={label(month)}>
                  <Input type="checkbox" aria-label={label(month)} disabled={!choices.includes(month)}
                    checked={selected.includes(month)} onChange={event => onChange(event.target.checked
                      ? [...selected, month].sort() : selected.filter(item => item !== month))} />
                  {label(month, true)}
                </label>
              ))}
            </div>
            </>}
            <div className="iop-month-actions">
              <Button variant="secondary" disabled={!months.length} onClick={() => {
                const latest = [...months].sort().at(-1)!;
                onChange([latest]); setYear(latest.slice(0, 4)); setMode("months");
              }}>
                {t("Latest month")}</Button>
              <Button variant="secondary" disabled={selected.length === choices.length}
                onClick={() => onChange([...choices].sort())}>{t("Select all months")}</Button>
              <Button variant="secondary" disabled={!selected.length}
                onClick={() => onChange([])}>{t("Clear month selection")}</Button>
              <Button onClick={close}>{t("Done")}</Button>
            </div>
          </>}
        </Popover>
      )}
    </fieldset>
  );
}
