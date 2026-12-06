import { t } from '../../../../localization/i18n';
import { Actions, Button, Disclosure } from '../../../../design/components';
import { componentKinds, type Component, type ComponentKind } from '../../domain/models';
import { componentLabel } from './component-label';
import { categoryPath, componentFamilies, templatesInFamily } from '../../domain/component-catalog';
import { familySelection, toggleFamily } from '../../application/component-categories';

export function ComponentFilters({ components, kinds, change, selectedCount, visibleCount, selectAll, clear, pending }: {
  components: Component[]; kinds: readonly ComponentKind[]; change: (kinds: ComponentKind[]) => void;
  selectedCount: number; visibleCount: number; selectAll: () => void; clear: () => void; pending: boolean;
}) {
  return <fieldset className="locator-fields locator-component-filters" disabled={pending}>
    <legend>{t('Filter components')}</legend>
    <Actions><Button variant="secondary" onClick={() => change([...componentKinds])}>{t('Show all types')}</Button>
      <Button variant="secondary" onClick={() => change([])}>{t('Hide all types')}</Button></Actions>
    <div className="locator-family-filters">{componentFamilies().map(family => {
      const familyKinds = templatesInFamily(family.id).map(template => template.kind);
      const presentKinds = familyKinds.filter(kind => components.some(component => component.kind === kind));
      if (!presentKinds.length) return null;
      const state = familySelection(kinds, presentKinds), count = components.filter(component => familyKinds.includes(component.kind)).length;
      return <fieldset key={family.id} className="locator-family-filter" aria-label={categoryPath(family.id).map(category => t(category.label)).join(' / ')}>
      <div className="locator-family-filter-heading"><label><input type="checkbox" checked={state.checked} aria-checked={state.mixed ? 'mixed' : state.checked} ref={element => { if (element) element.indeterminate = state.mixed; }} onChange={event => change(toggleFamily(kinds, familyKinds, event.target.checked))}/>{t(family.label)} ({count})</label>
        <Button variant="text" aria-label={`${t('Show only family')}: ${t(family.label)}`} onClick={() => change(familyKinds)}>{t('Show only')}</Button></div>
      <Disclosure summary={t('Variants')}>
      <div className="locator-type-filters">{presentKinds.map(kind =>
      <div key={kind} className="locator-type-filter"><label><input type="checkbox" checked={kinds.includes(kind)} onChange={event => change(event.target.checked ? [...kinds, kind] : kinds.filter(value => value !== kind))}/>
        {componentLabel(kind)} ({components.filter(component => component.kind === kind).length})</label>
        <Button variant="text" aria-label={`${t('Show only')}: ${componentLabel(kind)}`} onClick={() => change([kind])}>{t('Show only')}</Button></div>)}</div>
      </Disclosure>
      </fieldset>;
    })}</div>
    <Actions><Button variant="secondary" disabled={!visibleCount} onClick={selectAll}>{t('Select all visible')}</Button>
      <Button variant="secondary" disabled={!selectedCount} onClick={clear}>{t('Clear selection')}</Button></Actions>
    <p role="status" className="locator-muted">{t('Visible components:')} {visibleCount} / {components.length} · {t('Selected components:')} {selectedCount}</p>
    <p className="locator-muted">{t('Use checkboxes to select several components. Shift or Ctrl-click also adds or removes a component in 3D.')}</p>
  </fieldset>;
}
