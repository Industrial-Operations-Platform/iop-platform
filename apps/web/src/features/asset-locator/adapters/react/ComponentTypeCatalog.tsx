import { useState, type ChangeEvent } from 'react';
import { Actions, Alert, Button, Disclosure, Field, FieldRow, Input, Panel, RefreshButton, Table, TableText, TableViewport } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { LocatorApplication } from '../../application/locator';
import { matchingTypes } from '../../application/component-types';
import type { ComponentType, ComponentTypeDefinition, SaveComponentType } from '../../domain/models';
import { ComponentTemplatePicker } from './ComponentTemplatePicker';
import { componentLabel } from './component-label';

const emptyType = (): SaveComponentType => ({ id: '', expectedRevision: 0, code: '', name: '', nameDe: '', kind: 'equipment', source: '', sourcePage: null });
export function ComponentTypeCatalog({ application, types, changed, disabled = false }: {
  application: LocatorApplication; types: ComponentType[]; changed: (types: ComponentType[]) => void; disabled?: boolean;
}) {
  const [form, setForm] = useState<SaveComponentType>(emptyType), [search, setSearch] = useState('');
  const [pending, setPending] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState('');
  const [preview, setPreview] = useState<ComponentTypeDefinition[]>();
  const run = async (work: () => Promise<void>) => {
    setPending(true); setError(''); setMessage('');
    try { await work(); } catch (error) { setError(error instanceof Error ? error.message : 'Component catalog is unavailable.'); }
    finally { setPending(false); }
  };
  const save = () => run(async () => {
    const saved = await application.saveComponentType(form);
    changed([...types.filter(type => type.id !== saved.id), saved]); setForm(emptyType()); setMessage('Component type saved and available for selection.');
  });
  const edit = (type: ComponentType) => { const { revision, ...definition } = type; setForm({ ...definition, expectedRevision: revision }); setError(''); };
  const chooseImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; event.target.value = ''; setPreview(undefined); setError('');
    if (!file) return;
    try {
      if (file.size > 512000) throw new Error('Choose a component catalog JSON file up to 500 kB.');
      const value = JSON.parse(await file.text());
      if (!value || Object.keys(value).length !== 1 || !Array.isArray(value.types) || !value.types.length || value.types.length > 500) throw new Error('Choose a JSON object with 1 to 500 component type definitions in types.');
      setPreview(value.types);
    } catch (error) { setError(error instanceof Error ? error.message : 'Component catalog is unavailable.'); }
  };
  return <Disclosure summary={`${t('Component type catalog')} (${types.length})`}>
    <Panel className="locator-fields">
      <p className="locator-muted">{t('Catalog definitions describe equipment types, not installed assets. Geometry is schematic; new types become available when adding components.')}</p>
      {error && <Alert>{t(error)}</Alert>}{message && <p role="status">{t(message)}</p>}
      <Actions><Field>{t('Search catalog')}<Input type="search" value={search} maxLength={160} disabled={pending} onChange={event => setSearch(event.target.value)}/></Field>
        <RefreshButton busy={pending} label={t('Reload component catalog')} disabled={pending || disabled} onClick={() => void run(async () => { changed((await application.componentTypes()).types); setForm(emptyType()); })}/>
      </Actions>
      <TableViewport className="locator-catalog-table" role="region" aria-label={t('Component type definitions')}>
        <Table><caption>{t('Component type definitions')}</caption><thead><tr><th scope="col">{t('Abbreviation')}</th><th scope="col">{t('English name')}</th><th scope="col">{t('German name')}</th><th scope="col">{t('Schematic geometry')}</th><th scope="col">{t('Source')}</th><th scope="col">{t('Actions')}</th></tr></thead>
          <tbody>{matchingTypes(types, search).map(type => <tr key={type.id}><td><TableText>{type.code}</TableText></td><td><TableText>{type.name}</TableText></td><td><TableText>{type.nameDe}</TableText></td><td><TableText>{componentLabel(type.kind)}</TableText></td><td><TableText>{type.source + (type.sourcePage !== null ? ` (${type.sourcePage})` : '')}</TableText></td><td><Button variant="text" disabled={pending || disabled} onClick={() => edit(type)} aria-label={`${t('Edit component type')}: ${type.code}`}>{t('Edit')}</Button></td></tr>)}</tbody>
        </Table>
        {!types.length && <p>{t('No component types yet. Add a definition or import a catalog.')}</p>}
      </TableViewport>
      <form onSubmit={event => { event.preventDefault(); void save(); }}>
        <fieldset className="locator-fields" disabled={pending || disabled}><legend>{t(form.id ? 'Edit component type' : 'New component type')}</legend>
          <FieldRow><Field>{t('Abbreviation')}<Input required maxLength={40} value={form.code} onChange={event => setForm({ ...form, code: event.target.value })}/></Field>
            <Field>{t('English name')}<Input required maxLength={160} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })}/></Field></FieldRow>
          <Field>{t('German name')}<Input maxLength={160} value={form.nameDe} onChange={event => setForm({ ...form, nameDe: event.target.value })}/></Field>
          <ComponentTemplatePicker kind={form.kind} change={kind => setForm({ ...form, kind })}/>
          <FieldRow><Field>{t('Source')}<Input maxLength={160} value={form.source} onChange={event => setForm({ ...form, source: event.target.value })}/></Field>
            <Field>{t('Source page')}<Input type="number" min={1} max={10000} value={form.sourcePage ?? ''} onChange={event => setForm({ ...form, sourcePage: event.target.value ? Number(event.target.value) : null })}/></Field></FieldRow>
          <Actions><Button type="submit" disabled={!form.code.trim() || !form.name.trim()}>{t('Save component type')}</Button><Button variant="secondary" onClick={() => setForm(emptyType())}>{t('Clear form')}</Button></Actions>
        </fieldset>
      </form>
      <Disclosure summary={t('Import component catalog')}><div className="locator-fields">
        <Field>{t('Component catalog JSON')}<Input type="file" accept="application/json,.json" disabled={pending || disabled} onChange={event => void chooseImport(event)}/></Field>
        <p className="locator-muted">{t('Import adds definitions atomically. Identical codes are reused; conflicting definitions require an explicit edit.')}</p>
        {preview && <><p role="status">{preview.length} {t('component type definitions ready to import.')}</p>
          <Actions><Button disabled={pending || disabled} onClick={() => void run(async () => { changed((await application.importComponentTypes(preview)).types); setPreview(undefined); setMessage('Component catalog imported.'); })}>{t('Import component types')}</Button><Button variant="secondary" disabled={pending} onClick={() => setPreview(undefined)}>{t('Cancel')}</Button></Actions></>}
      </div></Disclosure>
    </Panel>
  </Disclosure>;
}
