import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import * as THREE from 'three';
import { IdentityRoot } from '../src/design/components';
import { identity } from '../src/design/identity';
import { setLanguage } from '../src/localization/i18n';
import { CurveSpacingEditor } from '../src/features/asset-locator/adapters/react/CurveSpacingEditor';
import { componentGeometry } from '../src/features/asset-locator/adapters/three/renderer';
import { rollerPath } from '../src/features/asset-locator/adapters/three/roller-path';
import { curveRollerCountBounds, curveRollerMeasurements, withCurveDriveGroups, withCurveRollerCount, withCurveRollerSpacing } from '../src/features/asset-locator/application/curve-spacing';
import { rollerPathLength } from '../src/features/asset-locator/domain/roller-spacing';
import type { Component } from '../src/features/asset-locator/domain/models';

const scale = { width: 20, depth: 12, vertical: 6 };
const base: Component = { id: 'curve', kind: 'roller-curve', label: 'Curve', x: .5, y: .5, elevation: null,
  rotation: 20, width: .1, depth: .15, height: .01, assetId: 'linked', note: 'Evidence', verification: 'provisional',
  rollerGroups: [{ rollerCount: 8, motorRoller: 3 }, { rollerCount: 8, motorRoller: 7 }] };
afterEach(() => setLanguage('en'));

test.each(['roller-curve', 'roller-s-curve'] as const)('%s spacing fits whole rollers and count grows the curve at constant spacing', kind => {
  const initial = { ...base, kind }, before = curveRollerMeasurements(initial, scale);
  const sparse = withCurveRollerSpacing(initial, before.spacing * 2, scale);
  expect(sparse).toMatchObject({ width: base.width, depth: base.depth, rollerGroups: [{ rollerCount: 8, motorRoller: 3 }] });
  expect(curveRollerMeasurements(sparse, scale).spacing).toBeCloseTo(before.spacing * 2);
  const longer = withCurveRollerCount(initial, 32, scale);
  expect(longer).toMatchObject({ width: .2, depth: .3, id: base.id, assetId: base.assetId, note: base.note, rotation: base.rotation });
  expect(curveRollerMeasurements(longer, scale).spacing).toBeCloseTo(before.spacing);
  expect(longer.rollerGroups?.map(group => group.motorRoller)).toEqual([3, 7]);
  const shorter = withCurveRollerCount(longer, 16, scale);
  expect(shorter.width).toBeCloseTo(base.width); expect(shorter.depth).toBeCloseTo(base.depth);
  expect(shorter.rollerDimensions).toEqual(longer.rollerDimensions);
  const grouped = withCurveDriveGroups(initial, { ...initial, rollerGroups: [{ rollerCount: 24, motorRoller: 4 }] }, scale);
  expect(grouped.rollerGroups).toEqual([{ rollerCount: 24, motorRoller: 4 }]);
  expect(curveRollerMeasurements(grouped, scale).spacing).toBeCloseTo(before.spacing);
  expect(rollerPathLength(kind, 2, 1.8)).toBeCloseTo(rollerPath(kind, 2, 1.8).length, 8);
  const object = componentGeometry({ ...longer, rotation: 0 }, identity, false, false, 60, true);
  const shafts = object.getObjectByName('roller-shafts') as THREE.InstancedMesh;
  expect(shafts.count).toBe(32);
  const path = rollerPath(kind, longer.width * 100, longer.depth * 60), matrix = new THREE.Matrix4();
  object.updateMatrixWorld(true);
  for (const index of [0, 15, 31]) {
    shafts.getMatrixAt(index, matrix);
    const actual = new THREE.Vector3().setFromMatrixPosition(matrix).applyMatrix4(shafts.matrixWorld);
    const expected = path.station((index + .5) / 32).center;
    expect(actual.x).toBeCloseTo(expected.x, 5); expect(actual.z).toBeCloseTo(expected.z, 5);
  }
  expect(shafts.matrixWorld.getMaxScaleOnAxis()).toBeCloseTo(1);
});

test('spacing and count reject invalid values and count changes respect scene bounds', () => {
  const { length } = curveRollerMeasurements(base, scale);
  for (const spacing of [0, -1, NaN, Infinity, length * 2, length / 257])
    expect(() => withCurveRollerSpacing(base, spacing, scale)).toThrow(RangeError);
  for (const count of [0, 257, 2.5, NaN, Infinity, 107])
    expect(() => withCurveRollerCount(base, count, scale)).toThrow(RangeError);
  expect(curveRollerCountBounds(base, scale)).toEqual({ min: 1, max: 106 });
  const manyGroups = { ...base, width: .01, depth: .01, rollerGroups: Array.from({ length: 32 }, () => ({ rollerCount: 1, motorRoller: 1 })) };
  expect(withCurveRollerCount(manyGroups, 256, scale).rollerGroups).toHaveLength(32);
  expect(curveRollerMeasurements(withCurveRollerSpacing(base, length / 256, scale), scale).count).toBe(256);
});

test.each(['en', 'de'] as const)('%s editor synchronizes spacing and count and retains invalid drafts', locale => {
  setLanguage(locale); const validity = jest.fn(); let latest = base;
  function Editor() { const [component, setComponent] = useState(base); return <CurveSpacingEditor component={component} scale={scale}
    change={next => { latest = next; setComponent(next); }} onValidityChange={validity}/>; }
  render(<IdentityRoot><Editor/></IdentityRoot>);
  const spacing = screen.getByLabelText(locale === 'en' ? 'Roller center spacing' : 'Rollenabstand Mitte zu Mitte');
  const count = screen.getByLabelText(locale === 'en' ? 'Roller count' : 'Anzahl der Rollen');
  fireEvent.change(count, { target: { value: '32' } });
  expect(latest.width).toBeCloseTo(.2); expect(spacing).toHaveValue(Number((curveRollerMeasurements(base, scale).spacing * 100).toFixed(6)));
  fireEvent.change(spacing, { target: { value: '40' } });
  expect(latest.width).toBeCloseTo(.2); expect(latest.depth).toBeCloseTo(.3);
  expect(Number((count as HTMLInputElement).value)).toBe(curveRollerMeasurements(latest, scale).count);
  for (const value of ['', '0', '107']) {
    fireEvent.change(count, { target: { value } }); expect(validity).toHaveBeenLastCalledWith(false);
  }
  fireEvent.change(count, { target: { value: '16' } }); expect(validity).toHaveBeenLastCalledWith(true);
  fireEvent.change(spacing, { target: { value: '' } }); expect(validity).toHaveBeenLastCalledWith(false);
});
