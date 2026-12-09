import { useEffect, useRef, useState } from "react";
import { Actions, Alert, Button, DeleteButton, Field, Input, RefreshButton } from "../../../../design/components";
import { t } from "../../../../localization/i18n";
import type { SavedEquipmentSearches, SavedEquipmentSearch } from "../../application/saved-equipment-searches";
import type { EquipmentChoice } from "../../domain/models";

export function SavedEquipmentSearchPanel({ application, selected, disabled, onRestore }: {
  application: SavedEquipmentSearches;
  selected: EquipmentChoice[];
  disabled: boolean;
  onRestore: (equipment: EquipmentChoice[]) => void;
}) {
  const [open, setOpen] = useState(false), [saving, setSaving] = useState(false);
  const [name, setName] = useState(""), [filter, setFilter] = useState("");
  const [searches, setSearches] = useState<SavedEquipmentSearch[]>();
  const [busy, setBusy] = useState(false), [error, setError] = useState<string>();
  const [message, setMessage] = useState<string>(), [removing, setRemoving] = useState<string>();
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, []);
  const load = async () => {
    const request = ++generation.current;
    setBusy(true); setError(undefined);
    try {
      const values = await application.list();
      if (request === generation.current) setSearches(values);
    } catch {
      if (request === generation.current) setError("Saved searches could not be loaded. Try again.");
    } finally { if (request === generation.current) setBusy(false); }
  };
  const save = async () => {
    const request = ++generation.current;
    setBusy(true); setError(undefined); setMessage(undefined);
    try {
      await application.save(name, selected);
      if (request !== generation.current) return;
      setName(""); setSaving(false); setOpen(true); setFilter("");
      setMessage("Search saved.");
      // Refresh also recovers a concurrent save made from another browser tab.
      await load();
    } catch (failure) {
      if (request === generation.current) setError(failure instanceof Error ? failure.message : "Search could not be saved. Try again.");
    } finally { if (request === generation.current) setBusy(false); }
  };
  const remove = async (id: string) => {
    const request = ++generation.current;
    setBusy(true); setError(undefined); setMessage(undefined);
    try {
      await application.remove(id);
      if (request !== generation.current) return;
      setSearches(current => current?.filter(search => search.id !== id)); setRemoving(undefined);
      setMessage("Saved search removed.");
    } catch {
      if (request === generation.current) setError("Saved search could not be removed. Try again.");
    } finally { if (request === generation.current) setBusy(false); }
  };
  const blocked = busy || disabled;
  const matching = searches?.filter(search => search.name.toLocaleLowerCase().includes(filter.trim().toLocaleLowerCase()));
  return <section className="analysis-saved-searches" aria-label={t("Saved searches")}>
    <div className="analysis-save-search">
      {!saving ? <Button variant="secondary" disabled={blocked || !selected.length} onClick={() => { setSaving(true); setMessage(undefined); }}>{t("Save this selection")}</Button> :
        <form onSubmit={event => { event.preventDefault(); if (!blocked && selected.length && name.trim()) void save(); }}>
          <Field>{t("Search name")}<Input autoFocus required maxLength={80} value={name} disabled={blocked}
            onChange={event => setName(event.target.value)} /></Field>
          <Actions>
            <Button type="submit" disabled={blocked || !selected.length || !name.trim()}>{t("Save search ({0})", [selected.length])}</Button>
            <Button variant="secondary" disabled={blocked} onClick={() => setSaving(false)}>{t("Cancel")}</Button>
          </Actions>
        </form>}
      {!selected.length && <p className="analysis-footnote">{t("Select at least one equipment item to save a search.")}</p>}
    </div>
    <details open={open} onToggle={event => {
      const expanded = event.currentTarget.open; setOpen(expanded);
      if (expanded && searches === undefined && !busy && !error) void load();
    }}>
      <summary>{t("Saved searches")}{searches !== undefined && ` (${searches.length})`}</summary>
      <p className="analysis-footnote">{t("Personal searches keep exact equipment codes. The analysis uses your currently selected months.")}</p>
      <Actions className="analysis-saved-search-tools">
        <Field>{t("Filter saved searches")}<Input type="search" value={filter} maxLength={80}
          onChange={event => setFilter(event.target.value)} /></Field>
        <RefreshButton label="Reload saved searches" busy={busy} disabled={disabled} onClick={() => void load()} />
      </Actions>
      {searches !== undefined && <ul className="analysis-saved-search-list" aria-label={t("Saved equipment searches")}>
        {matching?.map(search => <li key={search.id}>
          <Button variant="secondary" disabled={blocked} aria-label={t("Load {0}", [search.name])} onClick={() => {
            onRestore(application.choices(search)); setRemoving(undefined); setError(undefined);
            setMessage(t("Loaded {0} equipment items. Open analysis to apply.", [search.codes.length]));
          }}><strong>{search.name}</strong><small>{t("{0} equipment items", [search.codes.length])} · {search.sector || t("Unclassified")} · {search.area || t("Unclassified")}</small></Button>
          <DeleteButton label={t("Remove saved search {0}", [search.name])} disabled={blocked} onClick={() => setRemoving(search.id)} />
          {removing === search.id && <div className="analysis-saved-search-confirm">
            <p>{t("Remove this saved search?")}</p><Actions>
              <Button variant="danger" disabled={blocked} onClick={() => void remove(search.id)}>{t("Remove")}</Button>
              <Button variant="secondary" disabled={blocked} onClick={() => setRemoving(undefined)}>{t("Cancel")}</Button>
            </Actions>
          </div>}
        </li>)}
      </ul>}
      {searches !== undefined && !matching?.length && <p>{t(searches.length ? "No saved searches match this name." : "No saved searches yet.")}</p>}
    </details>
    {busy && <p role="status">{t("Updating saved searches…")}</p>}
    {error && <Alert>{t(error)} <Button variant="secondary" disabled={blocked} onClick={() => { setOpen(true); void load(); }}>{t("Reload saved searches")}</Button></Alert>}
    {message && <p role="status">{t(message)}</p>}
  </section>;
}
