import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { automaticLengthUnit, dimensionFactor, formatLength, fromMeters, metricScale, sceneUnits, toMeters, widthFromComponent, withMetricWidth } from '../src/features/asset-locator/domain/measurements';
import type { Component, Content } from '../src/features/asset-locator/domain/models';
import { MetricLengthField } from '../src/features/asset-locator/adapters/react/MetricLengthField';
import { SelectionEditor } from '../src/features/asset-locator/adapters/react/SelectionEditor';

const component: Component = { id: 'conveyor', kind: 'conveyor', label: 'Known belt', width: .2, depth: .04, height: .02, elevation: null, x: .5, y: .5, rotation: 90, assetId: 'asset', verification: 'surveyed', note: 'Existing evidence' };
afterEach(cleanup);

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
