import { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { IdentityRoot } from '../src/design/components';
import { german } from '../src/localization/de';
import { setLanguage } from '../src/localization/i18n';
import { componentKinds, type Component, type ComponentKind } from '../src/features/asset-locator/domain/models';
import { categoryPath, componentFamilies, componentTaxonomy, templateDefinition, templatesInFamily, type ComponentTaxonomy } from '../src/features/asset-locator/domain/component-catalog';
import { familySelection, kindForFamily, toggleFamily } from '../src/features/asset-locator/application/component-categories';
import { changeComponentKind } from '../src/features/asset-locator/application/roller-groups';
import { ComponentTemplatePicker } from '../src/features/asset-locator/adapters/react/ComponentTemplatePicker';
import { ComponentFilters } from '../src/features/asset-locator/adapters/react/ComponentFilters';

beforeEach(() => setLanguage('en'));

test('every existing kind belongs to one valid hierarchy path with localized family and variant labels', () => {
  expect(componentTaxonomy.templates.map(template => template.kind).sort()).toEqual([...componentKinds].sort());
  expect(new Set(componentTaxonomy.categories.map(category => category.id)).size).toBe(componentTaxonomy.categories.length);
  for (const template of componentTaxonomy.templates) {
    const path = categoryPath(template.familyId);
    expect(path.length).toBeGreaterThan(1);
    for (const category of path) expect(Object.hasOwn(german, category.label)).toBe(true);
    for (const label of [template.label, template.variant]) expect(Object.hasOwn(german, label)).toBe(true);
  }
  for (const family of componentFamilies()) expect(templatesInFamily(family.id).some(template => template.kind === family.defaultKind)).toBe(true);
});

test('additional nested metadata categories flow through the same family and variant queries', () => {
  const extended: ComponentTaxonomy = {
    categories: [...componentTaxonomy.categories, { id: 'inspection', parentId: 'devices', label: 'Inspection' }, { id: 'optical', parentId: 'inspection', label: 'Optical inspection' }],
    templates: componentTaxonomy.templates.map(template => template.kind === 'scanner' ? { ...template, familyId: 'optical' } : template),
  };
  expect(categoryPath('optical', extended).map(category => category.id)).toEqual(['devices', 'inspection', 'optical']);
  expect(componentFamilies(extended).some(family => family.id === 'optical')).toBe(true);
  expect(templatesInFamily('optical', extended).map(template => template.kind)).toEqual(['scanner']);
  expect(kindForFamily('sensor', 'optical', componentKinds, extended)).toBe('scanner');
  expect(() => categoryPath('missing', extended)).toThrow(RangeError);
  const cyclic: ComponentTaxonomy = { ...extended, categories: [{ id: 'a', parentId: 'b', label: 'A' }, { id: 'b', parentId: 'a', label: 'B' }] };
  expect(() => categoryPath('a', cyclic)).toThrow(RangeError);
});

test('family changes retain compatible shapes and identity while clearing incompatible roller metadata', () => {
  const original: Component = { id: 'curve', kind: 'roller-curve', rollerGroups: [{ rollerCount: 6, motorRoller: 2 }], label: 'Reviewed bend', x: .5, y: .5, elevation: .1, rotation: 90, width: .2, depth: .2, height: .03, assetId: 'asset', verification: 'surveyed', note: 'Existing evidence' };
  const belt = changeComponentKind(original, kindForFamily(original.kind, 'belts'));
  const { rollerGroups, ...rest } = original;
  expect(belt).toEqual({ ...rest, kind: 'curve', verification: 'provisional' });
  expect(belt).not.toHaveProperty('rollerGroups');
  expect(kindForFamily(belt.kind, 'rollers')).toBe('roller-curve');
  expect(kindForFamily('s-curve', 'rollers')).toBe('roller-s-curve');
  expect(kindForFamily('motor', 'sensors')).toBe('sensor');
  expect(() => kindForFamily('conveyor', 'rollers', ['sensor'])).toThrow(RangeError);
  expect(rollerGroups).toEqual([{ rollerCount: 6, motorRoller: 2 }]);
});

test('family visibility toggles preserve other families, remove duplicates and report partial selection', () => {
  const rollers = templatesInFamily('rollers').map(template => template.kind);
  expect(familySelection(['motor', 'roller-curve'], rollers)).toEqual({ checked: false, mixed: true });
  const enabled = toggleFamily(['motor', 'roller-curve'], rollers, true);
  expect(enabled).toEqual(['motor', 'roller-curve', 'tapered-roller-curve', 'roller-conveyor', 'roller-s-curve']);
  expect(familySelection(enabled, rollers)).toEqual({ checked: true, mixed: false });
  expect(toggleFamily(enabled, rollers, false)).toEqual(['motor']);
  expect(familySelection([], rollers)).toEqual({ checked: false, mixed: false });
});

test('family and variant controls retain a curve while selecting rollers', () => {
  function Picker() { const [kind, setKind] = useState<ComponentKind>('curve'); return <ComponentTemplatePicker editing kind={kind} change={setKind}/>; }
  render(<IdentityRoot><Picker/></IdentityRoot>);
  expect(screen.getByLabelText('Component family')).toHaveValue('belts');
  fireEvent.change(screen.getByLabelText('Component family'), { target: { value: 'rollers' } });
  expect(screen.getByLabelText('Reusable component')).toHaveValue('roller-curve');
  expect(screen.getByRole('option', { name: 'S-curve' })).toHaveValue('roller-s-curve');
});

test('family filters expose partial checkboxes and can isolate all roller variants together', () => {
  const base: Component = { id: 'belt', kind: 'conveyor', label: 'Belt', x: .5, y: .5, elevation: null, rotation: 0, width: .2, depth: .1, height: .03, assetId: '', verification: 'provisional', note: '' };
  const components = [base, { ...base, id: 'rollers', kind: 'roller-conveyor' as const }, { ...base, id: 'bend', kind: 'roller-curve' as const }];
  function Filters() {
    const [kinds, setKinds] = useState<ComponentKind[]>([...componentKinds]);
    return <ComponentFilters components={components} kinds={kinds} change={setKinds} visibleCount={components.filter(component => kinds.includes(component.kind)).length} selectedCount={0} selectAll={() => {}} clear={() => {}} pending={false}/>;
  }
  render(<IdentityRoot><Filters/></IdentityRoot>);
  expect(screen.getByRole('checkbox', { name: 'Motorized roller curve (1)' })).not.toBeVisible();
  fireEvent.click(within(screen.getByRole('group', { name: 'Transport equipment / Motorized rollers' })).getByText('Variants'));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Motorized roller curve (1)' }));
  expect(screen.getByRole('checkbox', { name: 'Motorized rollers (2)' })).toBePartiallyChecked();
  fireEvent.click(screen.getByRole('button', { name: 'Show only family: Motorized rollers' }));
  expect(screen.getByRole('checkbox', { name: 'Motorized rollers (2)' })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'conveyor (1)' })).not.toBeChecked();
  expect(screen.getByRole('status')).toHaveTextContent('Visible components: 2 / 3');
  expect(templateDefinition('roller-curve').familyId).toBe('rollers');
});
