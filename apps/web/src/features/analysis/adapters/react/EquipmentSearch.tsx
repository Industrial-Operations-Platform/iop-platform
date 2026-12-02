import { useEffect, useId, useRef, useState } from "react";
import { Actions, Alert, Button, Dialog, Field, Input, monthSelectionSummary } from "../../../../design/components";
import { t } from "../../../../localization/i18n";
import type { AnalysisWorkspace } from "../../application/workspace";
import type { EquipmentChoice, EquipmentSearchResult } from "../../domain/models";
import { canSelectEquipment, equipmentPrefixSelection, sameEquipment, toggleEquipment } from "../../domain/equipment-selection";

/** Draft lookup changes the current report only after the explicit open action. */
export function EquipmentSearch({ application, months, onSelect, onClose }: {
  application: AnalysisWorkspace;
  months: string[];
  onSelect: (equipment: EquipmentChoice[]) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const search = query.trim();
  const [selected, setSelected] = useState<EquipmentChoice[]>([]);
  const [response, setResponse] = useState<{ search: string; result: EquipmentSearchResult }>();
  const [failed, setFailed] = useState<string>();
  const [retry, setRetry] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const current = response?.search === search ? response.result : undefined;
  const loading = !!search && !current && failed !== search;
  const choices = current?.values ?? [];
  const prefixSelection = current && equipmentPrefixSelection(selected, choices, search, current.more);
  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    if (!search) return;
    let live = true;
    const timer = setTimeout(() => {
      void application.findEquipment(search).then(
        result => { if (live) setResponse({ search, result }); },
        () => { if (live) setFailed(search); },
      );
    }, 250);
    return () => { live = false; clearTimeout(timer); };
  }, [application, search, retry]);
  return (
    <Dialog title={t("Find equipment")} onClose={onClose}>
      <p>{t("Mark equipment manually or select a code prefix, then open the combined Daily / monthly analysis.")}</p>
      <p className="analysis-footnote" id={`${id}-context`}>
        {t("Months: {0}. Other dimension filters will be replaced by the selected equipment.", [monthSelectionSummary(months)])}
      </p>
      <Field>
        {t("Equipment code")}
        <Input ref={input} type="text" role="searchbox" autoComplete="off"
          maxLength={200} placeholder={t("Start typing an equipment code")}
          aria-controls={`${id}-list`} aria-describedby={`${id}-context`}
          value={query} onChange={event => {
            const next = event.target.value;
            setQuery(next);
            if (next.trim() !== search) {
              setResponse(undefined);
              setFailed(undefined);
            }
          }} />
      </Field>
      <div role="status" aria-live="polite">
        {!search ? <p>{t("Search covers all imported months. Analysis uses the months selected above.")}</p> :
          loading ? <p>{t("Searching equipment…")}</p> :
          current && <p>{choices.length ? t("{0} matches. Mark the equipment to analyse.", [choices.length]) : t("No equipment matches this code.")}</p>}
      </div>
      {failed === search && !current && <Alert>
        {t("Equipment search could not be loaded. Try again.")}{" "}
        <Button variant="secondary" onClick={() => { setFailed(undefined); setRetry(value => value + 1); }}>{t("Retry")}</Button>
      </Alert>}
      <Button variant="secondary" className="analysis-equipment-prefix" disabled={!prefixSelection}
        onClick={() => { if (prefixSelection) setSelected(prefixSelection); }}>
        {t("Select prefix: {0}", [search || "…"])}
      </Button>
      <p className="analysis-footnote">{t("The first marked item sets the Halle / Bereich. Mark one item first if the prefix occurs in several locations. Clear the selection to change location.")}</p>
      <ul className="analysis-equipment-results" id={`${id}-list`} aria-label={t("Matching equipment")}>
        {choices.map(equipment => {
          const checked = selected.some(value => sameEquipment(value, equipment));
          return <li key={JSON.stringify(equipment)} data-selected={checked}>
            <Field layout="inline">
              <Input type="checkbox" checked={checked} disabled={!canSelectEquipment(selected, equipment)}
                onChange={() => setSelected(values => toggleEquipment(values, equipment))} />
              <span><strong>{equipment.code}</strong><small>{equipment.sector || t("Unclassified")} · {equipment.area || t("Unclassified")}</small></span>
            </Field>
          </li>;
        })}
      </ul>
      {current?.more && <p>{t("Showing the first 100 matches. Narrow the code before selecting a prefix.")}</p>}
      {!!selected.length && <details>
        <summary>{t("{0} selected in {1} · {2}", [selected.length, selected[0].sector || t("Unclassified"), selected[0].area || t("Unclassified")])}</summary>
        <ul className="analysis-equipment-results" aria-label={t("Selected equipment")}>
          {selected.map(equipment => <li key={equipment.code}>
            <Field layout="inline"><Input type="checkbox" checked
              onChange={() => setSelected(values => toggleEquipment(values, equipment))} />{equipment.code}</Field>
          </li>)}
        </ul>
      </details>}
      <p className="analysis-footnote">{t("Select up to 100 equipment items in one location. Selections stay marked when you change the search.")}</p>
      <Actions>
        <Button disabled={!selected.length} onClick={() => onSelect(selected)}>{t("Open analysis ({0})", [selected.length])}</Button>
        <Button variant="secondary" disabled={!selected.length} onClick={() => setSelected([])}>{t("Clear equipment selection")}</Button>
      </Actions>
    </Dialog>
  );
}
