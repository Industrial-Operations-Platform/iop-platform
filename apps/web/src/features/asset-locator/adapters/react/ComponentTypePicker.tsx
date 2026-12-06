import { useState } from 'react';
import { Field, Input, Select } from '../../../../design/components';
import { t, language } from '../../../../localization/i18n';
import { matchingTypes } from '../../application/component-types';
import type { ComponentType } from '../../domain/models';

export function ComponentTypePicker({ types, value, change, pending = false }: {
  types: readonly ComponentType[]; value: string; change: (id: string) => void; pending?: boolean;
}) {
  const [search, setSearch] = useState('');
  const matches = matchingTypes(types, search), selected = types.find(type => type.id === value);
  const options = selected && !matches.some(type => type.id === value) ? [selected, ...matches] : matches;
  return <div className="locator-fields">
    <Field>{t('Find component type')}<Input type="search" value={search} maxLength={160} disabled={pending} onChange={event => setSearch(event.target.value)}/></Field>
    <Field>{t('Catalog component type')}<Select value={value} disabled={pending} onChange={event => change(event.target.value)}>
      <option value="">{t('Geometry template only')}</option>
      {options.map(type => <option key={type.id} value={type.id}>{type.code} — {language() === 'de' && type.nameDe ? type.nameDe : type.name}</option>)}
    </Select></Field>
    {!!search && !matches.length && <p>{t('No component types match this search.')}</p>}
  </div>;
}
