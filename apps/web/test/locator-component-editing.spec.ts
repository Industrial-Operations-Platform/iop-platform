import { filterComponents, positionSelection, selectComponent, visibleSelection } from '../src/features/asset-locator/application/component-editing';
import type { Component } from '../src/features/asset-locator/domain/models';

const motor: Component = { id: 'motor-a', kind: 'motor', label: 'Drive A', x: .2, y: .3, elevation: -.1, rotation: 0, width: .03, depth: .03, height: .04, assetId: 'asset-a', verification: 'surveyed', note: 'Existing evidence' };
const components: Component[] = [motor, { ...motor, id: 'motor-b', x: .6, elevation: null }, { ...motor, id: 'belt', kind: 'conveyor' }, { ...motor, id: 'beam', kind: 'photoelectric-sensor' }];

test('type unions filter stable identities and remove hidden selections, including an empty filter', () => {
  expect(filterComponents(components, ['motor']).map(c => c.id)).toEqual(['motor-a', 'motor-b']);
  const combination = filterComponents(components, ['motor', 'conveyor']);
  expect(combination.map(c => c.id)).toEqual(['motor-a', 'motor-b', 'belt']);
  expect(visibleSelection(['motor-a', 'beam', 'missing'], combination)).toEqual(['motor-a']);
  expect(filterComponents(components, [])).toEqual([]);
  expect(selectComponent(['motor-a'], 'motor-b', true)).toEqual(['motor-a', 'motor-b']);
  expect(selectComponent(['motor-a', 'motor-b'], 'motor-a', true)).toEqual(['motor-b']);
  expect(selectComponent(['motor-a', 'motor-b'], 'beam', false)).toEqual(['beam']);
});

test('group translation retains spacing, identity links and unrelated geometry, and clears survey claims', () => {
  const moved = positionSelection(components, ['motor-a', 'motor-b'], { x: .01, y: -.01, elevationDelta: -.02 });
  expect(moved[0]).toMatchObject({ ...motor, x: .21, y: .29, elevation: -.12, verification: 'provisional' });
  expect(moved[1]).toMatchObject({ x: .61, elevation: -.02, verification: 'provisional' });
  expect(moved[1].x - moved[0].x).toBeCloseTo(.4);
  expect(moved[2]).toBe(components[2]); expect(moved[3]).toBe(components[3]);
  expect(components[0]).toBe(motor); expect(motor.elevation).toBe(-.1);
  expect(positionSelection(components, ['motor-a', 'motor-b'], { elevation: -.3 }).slice(0, 2).map(c => c.elevation)).toEqual([-.3, -.3]);
  expect(positionSelection(components, ['motor-b'], { x: .01 })[1].elevation).toBeNull();
});

test('a group reaching any boundary rejects the entire move without clamping its spacing or changing the input', () => {
  const snapshot = JSON.stringify(components);
  for (const change of [{ x: .5 }, { y: -.4 }, { elevationDelta: -1 }, { elevation: -1.001 }, { elevation: 1.001 }, { elevation: NaN }, { x: Infinity }]) {
    expect(() => positionSelection(components, ['motor-a', 'motor-b'], change)).toThrow(RangeError);
    expect(JSON.stringify(components)).toBe(snapshot);
  }
});
