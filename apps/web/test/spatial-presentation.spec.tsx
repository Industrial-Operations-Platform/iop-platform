import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { SpatialEquipmentAnalysis, type EquipmentAnalysisMode, type EquipmentLocationRenderer, type EquipmentLocateRequest } from '../src/features/analysis/adapters/react/SpatialEquipmentAnalysis';
import { AnalysisWorkspace, type AnalysisGateway } from '../src/features/analysis/application/workspace';
import { familyReport, familySelection } from './fixtures/equipment-family';

jest.mock('../src/features/analysis/adapters/react/Plot', () => ({ Plot: ({ title, onSelect, onHover }: { title: string; onSelect: (code: string) => void; onHover?: (code: string) => void }) =>
  <button onClick={() => onSelect('=ZONE-S1')} onMouseEnter={() => onHover?.('=ZONE-M1')} onMouseLeave={() => onHover?.('')}>{title}</button> }));
function Model({ code }: { code: string }) {
  const [camera, setCamera] = useState(0);
  return <div><output aria-label="Focused equipment">{code}</output><button onClick={() => setCamera(value => value + 1)}>Camera {camera}</button></div>;
}
async function fixture() {
  const app = new AnalysisWorkspace({ report: async selection => familyReport(selection) } as AnalysisGateway);
  const report = await app.report(familySelection);
  const locate = jest.fn<ReturnType<EquipmentLocationRenderer>, Parameters<EquipmentLocationRenderer>>(input => <Model code={input.focusedCode} />);
  const onEquipment = jest.fn();
  const content = (mode?: EquipmentAnalysisMode, available = true, locateRequest?: EquipmentLocateRequest) => <SpatialEquipmentAnalysis report={report} mode={mode} locateRequest={locateRequest}
    renderLocation={available ? locate : undefined} onEquipment={onEquipment} summary={<h2>Statistical totals</h2>}>
    <p>Supporting statistical detail</p>
  </SpatialEquipmentAnalysis>;
  return { locate, onEquipment, content };
}
test('data is the default, keeps equipment charts and never mounts the optional model', async () => {
  const { locate, onEquipment, content } = await fixture(); render(content());
  expect(screen.getByRole('heading', { name: 'Statistical totals' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Equipment frequency' }));
  expect(onEquipment).toHaveBeenCalledWith('=ZONE-S1'); expect(locate).not.toHaveBeenCalled();
});
test('combined chart selection immediately focuses the model and retains action choices and camera across modes', async () => {
  const { onEquipment, content } = await fixture(); const view = render(content('combined'));
  fireEvent.click(screen.getByRole('button', { name: 'Equipment frequency' }));
  expect(screen.getByLabelText('Focused equipment')).toHaveTextContent('=ZONE-S1');
  expect(onEquipment).toHaveBeenCalledWith('=ZONE-S1');
  const request = { code: '=ZONE-S1', visit: 1 };
  view.rerender(content('combined', true, request));
  expect(screen.getByLabelText('Focused equipment')).toHaveTextContent('=ZONE-S1');
  fireEvent.click(screen.getByRole('button', { name: 'Camera 0' }));
  view.rerender(content('model', true, request));
  expect(screen.queryByRole('region', { name: 'Analysis data' })).toBeNull();
  expect(screen.queryByText('Statistical totals')).toBeNull();
  expect(screen.queryByText('Supporting statistical detail')).toBeNull();
  expect(screen.getByRole('button', { name: 'Camera 1' })).toBeVisible();
  view.rerender(content('combined', true, request));
  expect(screen.getByLabelText('Focused equipment')).toHaveTextContent('=ZONE-S1');
  expect(screen.getByRole('button', { name: 'Camera 1' })).toBeVisible();
});
test('without a model contribution, statistical content remains available in every requested mode', async () => {
  const { content, onEquipment } = await fixture(); render(content('model', false));
  expect(screen.getByRole('region', { name: 'Analysis data' })).toBeVisible();
  expect(screen.getByText('Supporting statistical detail')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Equipment frequency' }));
  expect(onEquipment).toHaveBeenCalledWith('=ZONE-S1');
});

test('chart hover previews independently, restores persistent focus and cannot survive a hidden chart or changed report', async () => {
  const { locate, onEquipment, content } = await fixture(); const view = render(content('combined'));
  const chart = screen.getByRole('button', { name: 'Equipment frequency' });
  fireEvent.click(chart);
  const selected = locate.mock.calls.at(-1)![0];
  fireEvent.mouseEnter(chart);
  expect(locate.mock.calls.at(-1)![0]).toMatchObject({ focusedCode: '=ZONE-S1', previewCode: '=ZONE-M1', focusVisit: selected.focusVisit });
  expect(locate.mock.calls.at(-1)![0].measures).toBe(selected.measures);
  expect(onEquipment).toHaveBeenCalledTimes(1);
  fireEvent.mouseLeave(chart);
  expect(locate.mock.calls.at(-1)![0]).toMatchObject({ focusedCode: '=ZONE-S1', previewCode: '' });
  fireEvent.mouseEnter(chart);
  view.rerender(content('model'));
  expect(locate.mock.calls.at(-1)![0].previewCode).toBe('');
  view.rerender(content('combined'));
  expect(locate.mock.calls.at(-1)![0].previewCode).toBe('');
  const report = familyReport({ ...familySelection, filters: { ...familySelection.filters, equipment: ['=ZONE-M1'] } });
  view.rerender(<SpatialEquipmentAnalysis report={report} mode="combined" renderLocation={locate} />);
  expect(locate.mock.calls.at(-1)![0].previewCode).toBe('');
});

test('single equipment keeps its own statistics without redundant comparisons and directly identifies the model target', async () => {
  const app = new AnalysisWorkspace({ report: async selection => familyReport(selection) } as AnalysisGateway);
  const report = await app.report({ ...familySelection, filters: { ...familySelection.filters, equipment: ['=ZONE-S1'] } });
  const locate = jest.fn<ReturnType<EquipmentLocationRenderer>, Parameters<EquipmentLocationRenderer>>(input => <>
    <Model code={input.focusedCode} /><button onClick={() => input.onFocus('')}>Browse unlinked model component</button>
  </>);
  const view = render(<SpatialEquipmentAnalysis report={report} mode="combined" renderLocation={locate} summary={<h2>Single equipment totals</h2>}>
    <p>Individual activity trend</p>
  </SpatialEquipmentAnalysis>);
  expect(screen.queryByRole('button', { name: /Equipment frequency/ })).toBeNull();
  expect(screen.getByRole('heading', { name: 'Single equipment totals' })).toBeVisible();
  expect(screen.getByText('Individual activity trend')).toBeVisible();
  expect(screen.getByLabelText('Focused equipment')).toHaveTextContent('=ZONE-S1');
  fireEvent.click(screen.getByRole('button', { name: 'Browse unlinked model component' }));
  expect(screen.getByLabelText('Focused equipment')).toBeEmptyDOMElement();
  const other = await app.report({ ...familySelection, filters: { ...familySelection.filters, equipment: ['=ZONE-M1'] } });
  view.rerender(<SpatialEquipmentAnalysis report={other} mode="model" renderLocation={locate} />);
  expect(screen.getByLabelText('Focused equipment')).toHaveTextContent('=ZONE-M1');
});
