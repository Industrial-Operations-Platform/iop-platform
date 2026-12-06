import { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { IdentityRoot } from '../src/design/components';
import { setLanguage } from '../src/localization/i18n';
import { ComponentTypeCatalog } from '../src/features/asset-locator/adapters/react/ComponentTypeCatalog';
import { ComponentTypePicker } from '../src/features/asset-locator/adapters/react/ComponentTypePicker';
import { matchingTypes, withComponentType } from '../src/features/asset-locator/application/component-types';
import { duplicateComponent, type Component, type ComponentType } from '../src/features/asset-locator/domain/models';
import { LocatorApplication, type Gateway } from '../src/features/asset-locator/application/locator';

const type: ComponentType = { id: 'fixture-type', revision: 1, code: 'FX', name: 'Fixture machine', nameDe: 'Testmaschine', kind: 'equipment', source: 'Synthetic catalog', sourcePage: 3 };
const component: Component = { id: 'old-component', kind: 'conveyor', label: 'Old label', x: .4, y: .5, elevation: null, width: .2, depth: .1, height: .1, rotation: 0, assetId: 'existing-asset', verification: 'provisional', note: 'Existing evidence' };
beforeEach(() => setLanguage('en'));

test('type selection preserves asset identity, position and dimensions; duplication retains classification', () => {
  const typed = withComponentType(component, type);
  expect(typed).toMatchObject({ componentTypeId: type.id, label: 'FX — Fixture machine', kind: 'equipment', assetId: 'existing-asset', width: .2, x: .4, note: component.note });
  expect(duplicateComponent(typed, 'duplicate')).toMatchObject({ componentTypeId: type.id, assetId: '', verification: 'provisional' });
  expect(withComponentType(typed, undefined)).toMatchObject({ componentTypeId: '', assetId: component.assetId });
});
test('search finds exact code and either source language without losing a selected filtered-out type', () => {
  expect(matchingTypes([type], 'TESTMASCHINE')).toEqual([type]);
  expect(matchingTypes([type], 'fx')).toEqual([type]);
  render(<IdentityRoot><ComponentTypePicker types={[type]} value={type.id} change={() => {}}/></IdentityRoot>);
  fireEvent.change(screen.getByLabelText('Find component type'), { target: { value: 'no match' } });
  expect(screen.getByLabelText('Catalog component type')).toHaveValue(type.id);
  expect(screen.getByText('No component types match this search.')).toBeInTheDocument();
});
test('catalog create/edit updates the table and selector immediately and surfaces write conflicts', async () => {
  const saveComponentType = jest.fn(async input => ({ ...input, id: input.id || 'created-type', revision: input.expectedRevision + 1 }));
  const application = new LocatorApplication({ saveComponentType } as unknown as Gateway, () => 'new');
  function Harness() {
    const [types, changed] = useState<ComponentType[]>([]);
    return <IdentityRoot><ComponentTypeCatalog application={application} types={types} changed={changed}/><ComponentTypePicker types={types} value="" change={() => {}}/></IdentityRoot>;
  }
  render(<Harness/>); fireEvent.click(screen.getByText('Component type catalog (0)'));
  fireEvent.change(screen.getByLabelText('Abbreviation'), { target: { value: 'NEW' } });
  fireEvent.change(screen.getByLabelText('English name'), { target: { value: 'New fixture type' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save component type' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Component type saved');
  expect(within(screen.getByLabelText('Catalog component type')).getByRole('option', { name: 'NEW — New fixture type' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Edit component type: NEW' }));
  expect(screen.getByLabelText('English name')).toHaveValue('New fixture type');
  saveComponentType.mockRejectedValueOnce(new Error('Fixture conflict'));
  fireEvent.click(screen.getByRole('button', { name: 'Save component type' }));
  expect(await screen.findByText('Fixture conflict')).toBeInTheDocument();
  expect(saveComponentType).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'created-type', expectedRevision: 1 }));
});
