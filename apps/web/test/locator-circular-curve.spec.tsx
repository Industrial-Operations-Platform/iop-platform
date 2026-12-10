import { useState } from 'react';
import * as THREE from 'three';
import { fireEvent, render, screen } from '@testing-library/react';
import { IdentityRoot } from '../src/design/components';
import { identity } from '../src/design/identity';
import { setLanguage } from '../src/localization/i18n';
import { CircularCurveEditor } from '../src/features/asset-locator/adapters/react/CircularCurveEditor';
import { ComponentEditor } from '../src/features/asset-locator/adapters/react/ComponentEditor';
import { componentGeometry } from '../src/features/asset-locator/adapters/three/renderer';
import { circularCurveCount, configureCircularCurve, withCircularCurve, withCircularSpacing } from '../src/features/asset-locator/application/circular-curve';
import { changeComponentKind } from '../src/features/asset-locator/application/roller-groups';
import { circularCurveGeometry, circularRollerSpacing } from '../src/features/asset-locator/domain/circular-curve';
import { duplicateComponent, type Component, type CircularCurve } from '../src/features/asset-locator/domain/models';

const scale = { width: 20, depth: 12, vertical: 6 };
const base: Component = { id: 'circle', kind: 'roller-curve', label: 'Circular curve', x: .5, y: .5, elevation: null,
  rotation: 0, width: .1, depth: .15, height: .01, assetId: 'linked', note: 'Evidence', verification: 'provisional',
  rollerGroups: [{ rollerCount: 8, motorRoller: 3 }, { rollerCount: 8, motorRoller: 7 }] };
const profile: CircularCurve = { angle: 90, outerRadius: .08, rollerLength: .025, rollerDiameter: .002 };
afterEach(() => setLanguage('en'));

test.each([30, 90, 180, 270, 360])('%s-degree geometry has exact radial tips and direct center distances without elliptical stretching', angle => {
  const component = withCircularCurve(base, { ...profile, angle }, scale, 32);
  const geometry = circularCurveGeometry(component.circularCurve!);
  const object = componentGeometry(component, identity, false, false, 60, true);
  object.updateMatrixWorld(true);
  const shafts = object.getObjectByName('roller-shafts') as THREE.InstancedMesh;
  const drive = object.getObjectByName('motor-rollers') as THREE.InstancedMesh;
  const idlers = object.getObjectByName('idler-rollers') as THREE.InstancedMesh;
  expect(shafts.count).toBe(32); expect(drive.count + idlers.count).toBe(32);
  expect(shafts.matrixWorld.getMaxScaleOnAxis()).toBeCloseTo(1);
  const centers: THREE.Vector3[] = [], matrix = new THREE.Matrix4();
  for (let index = 0; index < 32; index++) {
    shafts.getMatrixAt(index, matrix);
    const center = new THREE.Vector3().setFromMatrixPosition(matrix);
    centers.push(center);
    const point = geometry.station((index + .5) / 32);
    expect(center.x).toBeCloseTo(point.x * 100, 5); expect(center.z).toBeCloseTo(point.z * 100, 5);
    const radial = new THREE.Vector3(0, 0, 1).transformDirection(matrix);
    const tip = center.clone().addScaledVector(radial, profile.rollerLength * 50);
    expect(Math.hypot(tip.x + geometry.centerX * 100, tip.z + geometry.centerZ * 100)).toBeCloseTo(profile.outerRadius * 100, 5);
  }
  const expected = circularRollerSpacing(component.circularCurve!, 32) * 100;
  for (let index = 1; index < 32; index++) expect(centers[index].distanceTo(centers[index - 1])).toBeCloseTo(expected, 5);
  if (angle === 360) {
    expect(centers.at(-1)!.distanceTo(centers[0])).toBeCloseTo(expected, 5);
    const rail = object.getObjectByName('roller-rail') as THREE.Mesh<THREE.TubeGeometry>;
    expect(rail.geometry.parameters.closed).toBe(true);
  }
});

test('spacing retains angle/radius and updates whole groups; increasing radius retains spacing approximately', () => {
  const initial = withCircularCurve(base, profile, scale, 32);
  const before = circularRollerSpacing(profile, 32) * scale.width;
  const sparse = withCircularSpacing(initial, before * 2, scale);
  expect(sparse.circularCurve).toEqual(profile);
  expect(sparse.width).toBe(initial.width); expect(sparse.depth).toBe(initial.depth);
  expect(circularCurveCount(sparse)).toBe(16);
  expect(sparse.rollerGroups?.map(group => group.motorRoller)).toEqual([3, 7]);
  const larger = withCircularCurve(initial, { ...profile, outerRadius: .12 }, scale);
  expect(larger.width).toBeGreaterThan(initial.width); expect(circularCurveCount(larger)).toBeGreaterThan(32);
  expect(circularRollerSpacing(larger.circularCurve!, circularCurveCount(larger)) * scale.width).toBeCloseTo(before, 2);
  expect(duplicateComponent(larger, 'copy').circularCurve).toEqual(larger.circularCurve);
  expect(changeComponentKind(larger, 'roller-s-curve')).not.toHaveProperty('circularCurve');
  const legacy = { ...base, rollerDimensions: { diameter: .006, length: .03 } };
  const converted = configureCircularCurve(legacy, scale);
  expect(converted).not.toHaveProperty('rollerDimensions');
  expect(converted).toMatchObject({ id: base.id, assetId: base.assetId, note: base.note });
  expect(legacy).not.toHaveProperty('circularCurve');
  expect(configureCircularCurve({ ...base, height: .059 }, scale).circularCurve?.rollerDiameter).toBe(.059 * .3);
});

test('invalid circular profiles, incompatible kinds and impossible spacing are rejected', () => {
  for (const invalid of [{ angle: 0 }, { angle: 361 }, { outerRadius: NaN }, { outerRadius: .9 },
    { rollerLength: .08 }, { rollerDiameter: .02 }])
    expect(() => withCircularCurve(base, { ...profile, ...invalid }, scale)).toThrow(RangeError);
  const component = withCircularCurve(base, profile, scale);
  for (const spacing of [0, NaN, Infinity, 100]) expect(() => withCircularSpacing(component, spacing, scale)).toThrow(RangeError);
  expect(() => withCircularCurve({ ...base, kind: 'conveyor' }, profile, scale)).toThrow(RangeError);
  expect(() => withCircularCurve(base, { ...profile, angle: 360 }, scale, 2)).toThrow(RangeError);
});

test.each(['en', 'de'] as const)('%s editor uses angle/radius and blocks invalid drafts', locale => {
  setLanguage(locale); const validity = jest.fn(); let latest = withCircularCurve(base, profile, scale);
  function Editor() { const [component, setComponent] = useState(latest); return <CircularCurveEditor component={component} scale={scale}
    change={next => { latest = next; setComponent(next); }} onValidityChange={validity}/>; }
  render(<IdentityRoot><Editor/></IdentityRoot>);
  const angle = screen.getByLabelText(locale === 'en' ? 'Curve angle (degrees)' : 'Kurvenwinkel (Grad)');
  fireEvent.change(angle, { target: { value: '360' } }); expect(latest.circularCurve?.angle).toBe(360);
  fireEvent.change(angle, { target: { value: '' } }); expect(validity).toHaveBeenLastCalledWith(false);
  fireEvent.change(angle, { target: { value: '45' } }); expect(validity).toHaveBeenLastCalledWith(true);
  const spacing = screen.getByLabelText(locale === 'en' ? 'Roller center spacing' : 'Rollenabstand Mitte zu Mitte');
  fireEvent.change(spacing, { target: { value: '10' } }); expect(latest.circularCurve).toMatchObject({ angle: 45, outerRadius: .08 });
  fireEvent.change(spacing, { target: { value: '' } }); expect(validity).toHaveBeenLastCalledWith(false);
});

test('circular component editor hides independent total length/width and duplicate roller controls', () => {
  render(<IdentityRoot><ComponentEditor component={withCircularCurve(base, profile, scale)} scale={scale} pending={false}
    change={jest.fn()} assetLinkControl={null}/></IdentityRoot>);
  expect(screen.queryByLabelText('Length', { exact: true })).toBeNull();
  expect(screen.queryByLabelText('Width', { exact: true })).toBeNull();
  expect(screen.getAllByLabelText('Roller center spacing')).toHaveLength(1);
  expect(screen.getAllByLabelText('Roller axial length')).toHaveLength(1);
});
