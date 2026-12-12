import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { EquipmentAnalysisScene } from '../src/features/asset-locator/adapters/react/EquipmentAnalysisScene';
import { SceneViewport } from '../src/features/asset-locator/adapters/react/SceneViewport';
import { LocatorApplication, type Gateway } from '../src/features/asset-locator/application/locator';
import { equipmentLocations } from './fixtures/equipment-location';
import type { EquipmentLocations } from '../src/features/asset-locator/domain/models';

jest.mock('../src/features/asset-locator/adapters/react/SceneViewport', () => ({ SceneViewport: jest.fn(({ selectedId, onSelect }) =>
  <div data-testid="viewport" data-selected={selectedId}><button onClick={() => onSelect('Motor M1')}>Pick model motor</button></div>) }));
const measures = [{ code: '=ZONE-S1', frequency: 6, seconds: 0 }, { code: '=ZONE-M1', frequency: 4, seconds: 1200 }, { code: '=ZONE-IDLE', frequency: 0, seconds: 0 }];
const input = { sector: 'Hall A', area: 'Area A', codes: measures.map(value => value.code), measures };
function harness() {
  const gateway = { locateEquipment: jest.fn(async () => equipmentLocations()) };
  return { gateway, app: new LocatorApplication(gateway as unknown as Gateway, () => 'unused') };
}
function View({ app }: { app: LocatorApplication }) {
  const [focused, setFocused] = useState({ code: '', visit: 0 });
  return <EquipmentAnalysisScene application={app} {...input} focusedCode={focused.code} focusVisit={focused.visit}
    onFocus={code => setFocused(current => ({ code, visit: current.visit + 1 }))} />;
}
test('one placement focuses directly, multiple placements require a choice, and picking the model retains the chosen placement', async () => {
  const { app, gateway } = harness(); render(<View app={app} />);
  fireEvent.click(await screen.findByText('Equipment location details'));
  const table = await screen.findByRole('table', { name: 'Selected equipment · physical coverage and measures' });
  expect(table).toHaveTextContent('Not linked');
  fireEvent.click(within(table).getByRole('button', { name: '=ZONE-S1' }));
  await waitFor(() => expect(screen.getByTestId('viewport')).toHaveAttribute('data-selected', 'Sensor S1'));
  const latest = () => jest.mocked(SceneViewport).mock.calls.at(-1)![0];
  expect(latest().heat!.metric).toBe('both');
  expect(latest().heat!.maximum).toEqual({ frequency: 6, seconds: 0 });
  expect(table).toHaveTextContent('Multiple placements require review');
  expect(screen.getByText('Equipment with multiple placements has no analytical markers. Review its links in Asset Locator.')).toBeInTheDocument();
  expect(latest().heat!.values.get('Sensor S1')).toEqual({ frequency: 6, seconds: 0, codes: ['=ZONE-S1'] });
  expect(latest().componentCodes?.get('Sensor S1')).toEqual(['=ZONE-S1']);
  expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual(expect.arrayContaining(['Dual rings', 'Frequency surface', 'Alarm-time surface', 'Frequency spheres', 'Alarm-time spheres']));
  fireEvent.change(screen.getByRole('combobox', { name: 'Visualization' }), { target: { value: 'frequency' } });
  expect(latest().heat!.metric).toBe('frequency');
  expect(latest().selectedId).toBe('Sensor S1');
  expect(screen.getByRole('note', { name: 'Analytical heat scale' })).toHaveTextContent('interpolated');
  fireEvent.change(screen.getByRole('combobox', { name: 'Visualization' }), { target: { value: 'seconds' } });
  expect(latest().heat!.values.has('Motor M1')).toBe(false);
  expect(latest().heat!.metric).toBe('seconds');
  expect(latest().heat!.values.has('Idle sensor')).toBe(false);
  fireEvent.click(within(table).getByRole('button', { name: '=ZONE-M1' }));
  expect(screen.getByRole('combobox', { name: 'Equipment placement' })).toHaveValue('');
  expect(screen.getByTestId('viewport')).toHaveAttribute('data-selected', '');
  fireEvent.change(screen.getByRole('combobox', { name: 'Equipment placement' }), { target: { value: JSON.stringify(['second-model', 'Motor M1']) } });
  expect(latest().scene.id).toBe('second-model'); expect(latest().focusRequest?.componentId).toBe('Motor M1');
  expect(latest().heat!.metric).toBe('seconds');
  expect(latest().heat!.maximum).toEqual({ frequency: 6, seconds: 0 });
  fireEvent.click(screen.getByRole('button', { name: 'Pick model motor' }));
  await waitFor(() => expect(screen.getByTestId('viewport')).toHaveAttribute('data-selected', 'Motor M1'));
  expect(latest().scene.id).toBe('second-model');
  fireEvent.click(within(table).getByRole('button', { name: '=ZONE-IDLE' }));
  expect(screen.getByTestId('viewport')).toHaveAttribute('data-selected', '');
  expect(gateway.locateEquipment).toHaveBeenCalledTimes(1);
});
test('refresh discovers new registrations; failed/replaced late requests cannot repaint another scope', async () => {
  const { app, gateway } = harness();
  const view = render(<View app={app} />);
  await screen.findByText('2 of 3 selected equipment items have a saved placement.');
  gateway.locateEquipment.mockResolvedValue(equipmentLocations(true));
  fireEvent.click(screen.getByRole('button', { name: 'Refresh equipment locations' }));
  await screen.findByText('3 of 3 selected equipment items have a saved placement.');
  let finish!: (value: EquipmentLocations) => void;
  gateway.locateEquipment.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  fireEvent.click(screen.getByRole('button', { name: 'Refresh equipment locations' }));
  view.rerender(<EquipmentAnalysisScene application={app} {...input} area="Other area" focusedCode="" onFocus={() => {}} />);
  await screen.findByText('3 of 3 selected equipment items have a saved placement.');
  await act(async () => finish(equipmentLocations()));
  expect(screen.queryByText('2 of 3 selected equipment items have a saved placement.')).toBeNull();
  gateway.locateEquipment.mockRejectedValueOnce(new Error('Current access denied'));
  fireEvent.click(screen.getByRole('button', { name: 'Refresh equipment locations' }));
  await screen.findByRole('alert'); expect(screen.queryByRole('table')).toBeNull();
});

test('sphere choices share the complete selected denominator and retain focus without additional location reads', async () => {
  const { app, gateway } = harness();
  render(<EquipmentAnalysisScene application={app} {...input} focusedCode="=ZONE-S1" onFocus={() => {}} />);
  await screen.findByRole('combobox', { name: 'Visualization' });
  const latest = () => jest.mocked(SceneViewport).mock.calls.at(-1)![0];
  const selector = screen.getByRole('combobox', { name: 'Visualization' });
  for (const [mode, share] of [['frequency-spheres', '60%'], ['seconds-spheres', '0%']]) {
    fireEvent.change(selector, { target: { value: mode } });
    expect(latest().heat!.metric).toBe(mode);
    expect(latest().heat!.total).toEqual({ frequency: 10, seconds: 1200 });
    expect(latest().selectedId).toBe('Sensor S1');
    const scale = screen.getByRole('note', { name: 'Analytical heat scale' });
    expect(scale).toHaveTextContent('Relative intensity');
    expect(scale).toHaveTextContent('highest mapped value across the selected scenes');
    expect(scale).toHaveTextContent('Green: measured zero');
    expect(scale).toHaveTextContent('intense red: selected maximum');
    expect(scale.querySelector('.locator-sphere-gradient')).not.toBeNull();
    expect(scale).not.toHaveTextContent('100%');
    expect(screen.getByText(share, { selector: 'dd' })).toBeInTheDocument();
  }
  expect(gateway.locateEquipment).toHaveBeenCalledTimes(1);
});

test('preview uses only an explicit current-scene placement without changing selection, camera requests or reads', async () => {
  const { app, gateway } = harness();
  const props = { application: app, ...input, focusedCode: '=ZONE-S1', onFocus: jest.fn() };
  const view = render(<EquipmentAnalysisScene {...props} />);
  await waitFor(() => expect(screen.getByTestId('viewport')).toHaveAttribute('data-selected', 'Sensor S1'));
  const latest = () => jest.mocked(SceneViewport).mock.calls.at(-1)![0];
  const initial = latest();
  view.rerender(<EquipmentAnalysisScene {...props} previewCode="=ZONE-S1" />);
  expect(latest().previewId).toBe('Sensor S1');
  expect(latest().heat).toBe(initial.heat); expect(latest().focusRequest).toEqual(initial.focusRequest);
  for (const code of ['=ZONE-M1', '=ZONE-IDLE', '=UNKNOWN']) {
    view.rerender(<EquipmentAnalysisScene {...props} previewCode={code} />);
    expect(latest().previewId).toBeUndefined(); // Multiple placements or no explicit mapping.
    expect(latest().selectedId).toBe('Sensor S1'); expect(latest().focusRequest).toEqual(initial.focusRequest);
  }
  expect(gateway.locateEquipment).toHaveBeenCalledTimes(1); expect(props.onFocus).not.toHaveBeenCalled();
});

test('unregistered selections keep their statistics and missing analytical coverage renders neutral instead of zeros', async () => {
  const { app, gateway } = harness();
  gateway.locateEquipment.mockResolvedValue({ scenes: [], referenceDimensions: [], equipment: input.codes.map(code => ({ code, state: 'unmapped', assetId: '', placements: [] })) });
  const view = render(<EquipmentAnalysisScene application={app} {...input} focusedCode="" onFocus={() => {}} />);
  await screen.findByText('No physical placement is available for this selection yet. Statistics remain available in Data Analysis.');
  fireEvent.click(screen.getByText('Equipment location details'));
  expect(screen.getByRole('table')).toHaveTextContent('20');
  gateway.locateEquipment.mockResolvedValue(equipmentLocations());
  fireEvent.click(screen.getByRole('button', { name: 'Refresh equipment locations' }));
  await screen.findByTestId('viewport');
  fireEvent.click(screen.getByText('Equipment location details'));
  view.rerender(<EquipmentAnalysisScene application={app} {...input} measures={[]} focusedCode="" onFocus={() => {}} />);
  expect(jest.mocked(SceneViewport).mock.calls.at(-1)![0].heat?.values.size).toBe(0);
  expect(screen.queryByRole('note', { name: 'Analytical heat scale' })).toBeNull();
  expect(screen.getByRole('table')).toHaveTextContent('Unavailable');
});

test('a registered component without an analytical alias keeps neutral tracks without invented activity', async () => {
  const { app, gateway } = harness();
  const locations: EquipmentLocations = JSON.parse(JSON.stringify(equipmentLocations()));
  locations.scenes = locations.scenes.slice(0, 1);
  gateway.locateEquipment.mockResolvedValue(locations);
  render(<EquipmentAnalysisScene application={app} {...input} focusedCode="" onFocus={() => {}} />);
  await screen.findByTestId('viewport');
  const heat = jest.mocked(SceneViewport).mock.calls.at(-1)![0].heat!;
  expect(heat.registeredTracks?.has('Idle sensor')).toBe(true);
  expect(heat.values.has('Idle sensor')).toBe(false);
  expect(heat.maximum).toEqual({ frequency: 6, seconds: 0 });
  expect(heat.registeredTracks?.has('Motor M1')).toBe(false);
  expect(screen.getByRole('note', { name: 'Analytical heat scale' })).toHaveTextContent('zero or unavailable data; hover for values');
});
