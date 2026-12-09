import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { automaticLengthUnit, dimensionFactor, estimateMetricContent, formatLength, fromMeters, metricScale, sceneUnits, toMeters, widthFromComponent, widthFromConveyorWidth, withMetricWidth } from '../src/features/asset-locator/domain/measurements';
import type { Component, Content } from '../src/features/asset-locator/domain/models';
import { MetricLengthField } from '../src/features/asset-locator/adapters/react/MetricLengthField';
import { SelectionEditor } from '../src/features/asset-locator/adapters/react/SelectionEditor';

const component: Component = { id: 'conveyor', kind: 'conveyor', label: 'Known belt', width: .2, depth: .04, height: .02, elevation: null, x: .5, y: .5, rotation: 90, assetId: 'asset', verification: 'surveyed', note: 'Existing evidence' };
const content: Content = { name: 'Area', group: '', referenceId: '', locationId: '', description: '', calibration: 'pending', surveyNote: '', components: [{ ...component, verification: 'provisional' }] };
afterEach(cleanup);

test('switching measurement units preserves a valid rounded boundary', () => {
  const validity = jest.fn();
  render(<MetricLengthField label="Boundary height" value={.6} min={.4000004} max={1.0999999} change={jest.fn()} onValidityChange={validity}/>);
  const input = screen.getByRole('spinbutton', { name: 'Boundary height' });
  const unit = screen.getByRole('combobox', { name: 'Boundary height Unit' });
  fireEvent.change(input, { target: { value: '.4' } });
  fireEvent.change(unit, { target: { value: 'cm' } });
  expect(input).toHaveValue(40.00004);
  expect(validity).toHaveBeenLastCalledWith(true);
  fireEvent.change(unit, { target: { value: 'm' } });
  expect(input).toHaveValue(.4);
  expect(validity).not.toHaveBeenCalledWith(false);
});

test.each([
  { min: .15000000000000002, max: .8499999999999999, value: .3, lower: '15', upper: '85', outside: ['14', '86'] },
  { min: .4000004, max: 1.0999999, value: .6, lower: '.4', upper: '1.1', outside: ['.39', '1.2'] },
])('display-rounded measurement boundaries retain exact domain bounds ($min to $max)', ({ min, max, value, lower, upper, outside }) => {
  const change = jest.fn(), validity = jest.fn();
  render(<MetricLengthField label="Boundary height" value={value} min={min} max={max} change={change} onValidityChange={validity}/>);
  const input = screen.getByRole('spinbutton', { name: 'Boundary height' });
  fireEvent.change(input, { target: { value: lower } });
  expect(validity).toHaveBeenLastCalledWith(true);
  expect(change).toHaveBeenLastCalledWith(min);
  fireEvent.change(input, { target: { value: upper } });
  expect(validity).toHaveBeenLastCalledWith(true);
  expect(change).toHaveBeenLastCalledWith(max);
  change.mockClear();
  for (const entry of outside) {
    fireEvent.change(input, { target: { value: entry } });
    expect(validity).toHaveBeenLastCalledWith(false);
    expect(change).not.toHaveBeenCalled();
  }
});

test.each([0, 90, 180, 270])('an assumed 52 cm transverse belt width estimates all dimensions at rotation %s', rotation => {
  const original = { ...content, components: [{ ...content.components[0], rotation }] };
  const estimated = estimateMetricContent(original, 2, .52), scale = metricScale(estimated.widthMeters, 2)!;
  expect(estimated.widthMeters).toBe(26);
  expect(estimated.scaleEstimate).toEqual({ referenceWidthMeters: .52, referenceComponentId: component.id });
  expect(toMeters(component.depth, 'depth', scale)).toBe(.52);
  expect(toMeters(component.width, 'width', scale)).toBe(5.2);
  expect(toMeters(component.height, 'height', scale)).toBeCloseTo(.156);
  expect(estimated.components).toEqual(original.components);
  expect(original).not.toHaveProperty('widthMeters');
  expect(widthFromConveyorWidth(.52, component, 2)).toBe(26);
});

test('automatic estimates use a median straight belt and preserve explicit scales, clearing and surveyed placements', () => {
  const mixed = { ...content, components: [{ ...content.components[0], id: 'wide', depth: .4 }, { ...content.components[0], id: 'typical', depth: .04 }, { ...content.components[0], id: 'thin', depth: .02 }, { ...content.components[0], id: 'bend', kind: 'curve' as const, depth: .8 }] };
  expect(estimateMetricContent(mixed, 2, .52).scaleEstimate?.referenceComponentId).toBe('typical');
  for (const protectedContent of [{ ...content, widthMeters: 10 }, { ...content, widthMeters: null }, { ...content, calibration: 'surveyed' as const }, { ...content, components: [component] }, { ...content, components: [] }]) {
    expect(estimateMetricContent(protectedContent, 2, .52)).toBe(protectedContent);
  }
  for (const invalid of [undefined, 0, -.1, Infinity, NaN, 11]) expect(estimateMetricContent(content, 2, invalid)).toBe(content);
});

test.each([.3, .5, 1, 2, 4])('metric axes match rendered proportions and round trip at aspect %s', aspect => {
  const scale = metricScale(10, aspect)!;
  expect(toMeters(.2, 'width', scale)).toBe(2);
  expect(toMeters(.04, 'depth', scale)).toBeCloseTo(.4 / Math.max(.5, aspect));
  expect(toMeters(.02, 'height', scale)).toBeCloseTo(.06);
  for (const dimension of ['width', 'depth', 'height', 'elevation', 'x', 'y'] as const) {
    expect(fromMeters(toMeters(.231, dimension, scale), dimension, scale)).toBeCloseTo(.231, 12);
  }
  const uniformStep = .01;
  expect(fromMeters(uniformStep, 'x', scale) * sceneUnits.width).toBeCloseTo(fromMeters(uniformStep, 'y', scale) * sceneUnits.width / Math.max(.5, aspect));
  expect(fromMeters(uniformStep, 'height', scale) * sceneUnits.vertical).toBeCloseTo(fromMeters(uniformStep, 'x', scale) * sceneUnits.width);
  expect(dimensionFactor(scale, 'elevation')).toBe(scale.vertical);
});

test('the 0.4 m display threshold uses absolute magnitude without changing physical values', () => {
  expect(formatLength(.399)).toBe('39.9 cm'); expect(formatLength(.4)).toBe('0.4 m');
  expect(formatLength(2)).toBe('2 m'); expect(formatLength(-.25)).toBe('-25 cm');
  expect(formatLength(-.4)).toBe('-0.4 m'); expect(automaticLengthUnit(0)).toBe('cm');
  expect(formatLength(.00000001)).toBe('0.000001 cm');
  expect(metricScale(undefined)).toBeUndefined(); expect(metricScale(null)).toBeUndefined();
  expect(widthFromComponent(3, component)).toBe(15);
});

test('explicit scale changes preserve geometry and links while clearing physical verification claims', () => {
  const content: Content = { name: 'Area', group: '', referenceId: '', locationId: '', description: '', calibration: 'surveyed', surveyNote: 'Existing survey', components: [component] };
  const changed = withMetricWidth(content, 15);
  expect(changed).toMatchObject({ widthMeters: 15, calibration: 'pending', surveyNote: 'Existing survey' });
  expect(changed.components[0]).toEqual({ ...component, verification: 'provisional' });
  expect(content.components[0].verification).toBe('surveyed');
  expect(withMetricWidth(changed, 15)).toBe(changed);
});

test('metric input keeps its unit while typing then automatically changes to centimetres on blur', () => {
  const change = jest.fn(), validity = jest.fn();
  const view = render(<MetricLengthField label="Length" value={2} min={.01} max={10} change={change} onValidityChange={validity}/>);
  const input = screen.getByRole('spinbutton', { name: 'Length' }), unit = screen.getByRole('combobox', { name: 'Length Unit' });
  fireEvent.focus(input); fireEvent.change(input, { target: { value: '.25' } });
  expect(change).toHaveBeenLastCalledWith(.25); expect(unit).toHaveValue('m');
  view.rerender(<MetricLengthField label="Length" value={.25} min={.01} max={10} change={change} onValidityChange={validity}/>);
  expect(input).toHaveValue(.25); expect(unit).toHaveValue('m');
  fireEvent.blur(input);
  expect(input).toHaveValue(25); expect(unit).toHaveValue('cm');
  fireEvent.focus(input); fireEvent.change(input, { target: { value: '40' } }); fireEvent.blur(input);
  expect(change).toHaveBeenLastCalledWith(.4); expect(input).toHaveValue(.4); expect(unit).toHaveValue('m');
  fireEvent.change(input, { target: { value: '-1' } });
  expect(validity).toHaveBeenLastCalledWith(false); expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(change).toHaveBeenLastCalledWith(.4);
});

test('group movement uses one centimetre on all three axes after calibration', () => {
  const change = jest.fn(), scale = metricScale(10, 2)!;
  render(<SelectionEditor count={2} pending={false} change={change} scale={scale}/>);
  for (const name of ['Move right', 'Move down', 'Move higher']) fireEvent.click(screen.getByRole('button', { name }));
  expect(change.mock.calls.map(([value]) => value)).toEqual([{ x: .001 }, { y: .002 }, { elevationDelta: .01 / 3 }]);
});

test('synchronized metric displays hide floating noise without changing saved or focused precision', () => {
  const change = jest.fn();
  const view = render(<MetricLengthField label="Elevation" value={.700000000002} min={-6} max={6} change={change}/>);
  const input = screen.getByRole('spinbutton', { name: 'Elevation' });
  expect(input).toHaveValue(.7);
  expect(change).not.toHaveBeenCalled();
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: '0.7123456789' } });
  expect(input).toHaveValue(.7123456789);
  expect(change).toHaveBeenLastCalledWith(.7123456789);
  view.rerender(<MetricLengthField label="Elevation" value={.7123456789} min={-6} max={6} change={change}/>);
  expect(input).toHaveValue(.7123456789);
  fireEvent.blur(input);
  expect(input).toHaveValue(.712346);
  expect(change).toHaveBeenCalledTimes(1);
});
