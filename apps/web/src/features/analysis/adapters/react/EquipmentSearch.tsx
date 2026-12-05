import { useEffect, useId, useRef, useState } from "react";
import { Actions, Alert, Button, Dialog, Field, Input, monthSelectionSummary } from "../../../../design/components";
import { t } from "../../../../localization/i18n";
import type { AnalysisWorkspace, EquipmentSearchMode } from "../../application/workspace";
import type { EquipmentChoice, EquipmentSearchResult } from "../../domain/models";
import { canSelectEquipment, equipmentPrefixSelection, mergeEquipmentSelection, sameEquipment, toggleEquipment } from "../../domain/equipment-selection";
import { EquipmentCodeCaption } from "./EquipmentDesignation";
import { SavedEquipmentSearchPanel } from "./SavedEquipmentSearches";

/** Draft lookup changes the current report only after the explicit open action. */
export function EquipmentSearch({ application, months, currentEquipment = [], onSelect, onSelectModel, onClose }: {
  application: AnalysisWorkspace;
  months: string[];
  currentEquipment?: EquipmentChoice[];
  onSelect: (equipment: EquipmentChoice[], mode?: EquipmentSearchMode) => void;
  onSelectModel?: (equipment: EquipmentChoice[], mode: EquipmentSearchMode) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const search = query.trim();
  const [selected, setSelected] = useState<EquipmentChoice[]>(() => [...currentEquipment]);
  const [mode, setMode] = useState<EquipmentSearchMode>(currentEquipment.length ? 'add' : 'new');
  const [response, setResponse] = useState<{ search: string; result: EquipmentSearchResult }>();
  const [failed, setFailed] = useState<string>();
  const [retry, setRetry] = useState(0);
  const [placePending, setPlacePending] = useState(false);
  const [placeError, setPlaceError] = useState<string>();
  const [inspectSelected, setInspectSelected] = useState(false);
  const placeRequest = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const current = response?.search === search ? response.result : undefined;
  const loading = !!search && !current && failed !== search;
  const choices = current?.values ?? [];
  const prefixSelection = current && equipmentPrefixSelection(selected, choices, search, current.more);
  const mark = (equipment: EquipmentChoice) => {
    const next = toggleEquipment(selected, equipment); setSelected(next);
    if (!next.length) setMode('new');
  };
  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => () => { placeRequest.current++; }, []);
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
      {!!currentEquipment.length && <div className="analysis-equipment-mode" role="group" aria-label={t('Existing analysis')}>
        <Actions>
          <Button variant={mode === 'add' ? 'primary' : 'secondary'} aria-pressed={mode === 'add'} disabled={placePending} onClick={() => {
            if (mode === 'add') return;
            setMode('add'); setSelected([...currentEquipment]); setInspectSelected(true); setPlaceError(undefined); input.current?.focus();
          }}>{t('Add to current selection ({0})', [currentEquipment.length])}</Button>
          <Button variant={mode === 'new' ? 'primary' : 'secondary'} aria-pressed={mode === 'new'} disabled={placePending} onClick={() => {
            if (mode === 'new') return;
            setMode('new'); setSelected([]); setQuery(''); setResponse(undefined); setFailed(undefined); setPlaceError(undefined); input.current?.focus();
          }}>{t('Start a new selection')}</Button>
        </Actions>
      </div>}
      <p className="analysis-footnote" id={`${id}-context`}>
        {mode === 'add' ? t('Months: {0}. Current filters stay applied when adding equipment.', [monthSelectionSummary(months)]) : t("Months: {0}. Other dimension filters will be replaced by the selected equipment.", [monthSelectionSummary(months)])}
      </p>
      {application.savedSearches && <SavedEquipmentSearchPanel application={application.savedSearches}
        selected={selected} disabled={placePending} onRestore={equipment => {
          setSelected(equipment); setMode('new'); setQuery(''); setResponse(undefined);
          setFailed(undefined); setPlaceError(undefined); setInspectSelected(true);
        }} />}
      <Field>
        {t("Equipment code")}
        <Input ref={input} type="text" role="searchbox" autoComplete="off" disabled={placePending}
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
      <Actions>
      <Button variant="secondary" className="analysis-equipment-prefix" disabled={!prefixSelection || placePending}
        onClick={() => { if (prefixSelection) setSelected(prefixSelection); }}>
        {t("Select prefix: {0}", [search || "…"])}
      </Button>
      {application.canInterpretEquipment &&
        <Button variant="secondary" disabled={placePending || !selected[0] || !application.describeEquipment(selected[0].code)}
          onClick={() => {
            const request = ++placeRequest.current;
            setPlacePending(true); setPlaceError(undefined);
            void application.equipmentAtSamePlace(selected[0]).then(values => {
              if (request === placeRequest.current) {
                const combined = mergeEquipmentSelection(selected, values);
                if (!combined) throw new Error('The combined selection exceeds the 100-equipment limit or changes location.');
                setSelected(combined); setInspectSelected(true);
              }
            }).catch(error => {
              if (request === placeRequest.current) setPlaceError(error instanceof Error ? error.message : "Place selection could not be loaded. Try again.");
            }).finally(() => { if (request === placeRequest.current) setPlacePending(false); });
          }}>{t("Select same place")}</Button>}
      </Actions>
      {application.canInterpretEquipment && <p className="analysis-footnote">{t("Mark one equipment item, then select all imported components at its exact installation and place. Dot and underscore notation are compared together.")}</p>}
      {placePending && <p role="status">{t("Loading the complete place family…")}</p>}
      {placeError && <Alert>{t(placeError)}</Alert>}
      <p className="analysis-footnote">{t("The first marked item sets the Halle / Bereich. Mark one item first if the prefix occurs in several locations. Clear the selection to change location.")}</p>
      <ul className="analysis-equipment-results" id={`${id}-list`} aria-label={t("Matching equipment")}>
        {choices.map(equipment => {
          const checked = selected.some(value => sameEquipment(value, equipment));
          return <li key={JSON.stringify(equipment)} data-selected={checked}>
            <Field layout="inline">
              <Input type="checkbox" checked={checked} disabled={placePending || !canSelectEquipment(selected, equipment)}
                onChange={() => mark(equipment)} />
              <span><strong>{equipment.code}</strong><small>{equipment.sector || t("Unclassified")} · {equipment.area || t("Unclassified")}</small>
                <EquipmentCodeCaption application={application} code={equipment.code} /></span>
            </Field>
          </li>;
        })}
      </ul>
      {current?.more && <p>{t("Showing the first 100 matches. Narrow the code before selecting a prefix.")}</p>}
      {!!selected.length && <details open={inspectSelected} onToggle={event => setInspectSelected(event.currentTarget.open)}>
        <summary>{t("{0} selected in {1} · {2}", [selected.length, selected[0].sector || t("Unclassified"), selected[0].area || t("Unclassified")])}</summary>
        <ul className="analysis-equipment-results" aria-label={t("Selected equipment")}>
          {selected.map(equipment => <li key={equipment.code}>
            <Field layout="inline"><Input type="checkbox" checked disabled={placePending}
              onChange={() => mark(equipment)} />
              <span>{equipment.code}<EquipmentCodeCaption application={application} code={equipment.code} /></span></Field>
          </li>)}
        </ul>
      </details>}
      <p className="analysis-footnote">{t("Select up to 100 equipment items in one location. Selections stay marked when you change the search.")}</p>
      <Actions>
        <Button disabled={!selected.length || placePending} onClick={() => mode === 'add' ? onSelect(selected, mode) : onSelect(selected)}>{t("Open analysis ({0})", [selected.length])}</Button>
        {onSelectModel && <Button variant="secondary" disabled={!selected.length || placePending}
          onClick={() => onSelectModel(selected, mode)}>{t('Open analysis with 3D model')}</Button>}
        <Button variant="secondary" disabled={!selected.length || placePending} onClick={() => { setSelected([]); setMode('new'); }}>{t("Clear equipment selection")}</Button>
      </Actions>
    </Dialog>
  );
}
