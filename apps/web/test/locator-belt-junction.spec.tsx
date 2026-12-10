import { useState } from 'react';
import * as THREE from 'three';
import { fireEvent, render, screen } from '@testing-library/react';
import { IdentityRoot } from '../src/design/components';
import { identity } from '../src/design/identity';
import { setLanguage } from '../src/localization/i18n';
import { BeltJunctionEditor } from '../src/features/asset-locator/adapters/react/BeltJunctionEditor';
import { componentGeometry } from '../src/features/asset-locator/adapters/three/renderer';
import { withJunctionLayout } from '../src/features/asset-locator/application/belt-junction';
import { changeComponentKind } from '../src/features/asset-locator/application/roller-groups';
import { junctionStrips } from '../src/features/asset-locator/domain/belt-junction';
import { duplicateComponent, type Component } from '../src/features/asset-locator/domain/models';

const base: Component = { id: 'joining', kind: 'belt-junction', label: 'Junction', x: .5, y: .5, elevation: null, rotation: 0,
  width: .2, depth: .1, height: .02, assetId: 'linked', verification: 'surveyed', note: 'Evidence' };
afterEach(() => setLanguage('en'));

test('layout editing preserves identity and duplication, while conversion clears incompatible metadata', () => {
  const edited = withJunctionLayout(base, { count: 12, angle: 60, side: 'right' });
  expect(edited).toMatchObject({ id: base.id, assetId: base.assetId, note: base.note, verification: 'provisional' });
  expect(duplicateComponent(edited, 'copy')).toMatchObject({ junctionLayout: edited.junctionLayout, assetId: '' });
  expect(changeComponentKind(edited, 'multi-belt')).not.toHaveProperty('junctionLayout');
  expect(changeComponentKind({ ...base, kind: 'multi-belt', beltLayout: { count: 3, width: .01 } }, 'belt-junction')).not.toHaveProperty('beltLayout');
  for (const count of [0, 33, 1.5, NaN]) expect(() => withJunctionLayout(base, { count, angle: 45, side: 'left' })).toThrow(RangeError);
});

test.each([20, 30, 45, 52.5, 60, 70])('contiguous strips form the requested %s degree tip and mirror without gaps', angle => {
  const left = junctionStrips(20, 6, { count: 8, angle, side: 'left' });
  const right = junctionStrips(20, 6, { count: 8, angle, side: 'right' });
  expect(left[0][1][0] - left.at(-1)![2][0]).toBeCloseTo(6 / Math.tan(angle * Math.PI / 180));
  left.forEach((strip, index) => {
    expect(strip[2][1] - strip[1][1]).toBeCloseTo(6 / 8);
    if (index) expect(strip.slice(0, 2)).toEqual([left[index - 1][3], left[index - 1][2]]);
    expect(strip[1][0]).toBeCloseTo(right[7 - index][2][0]);
  });
});

test.each([1, 8, 32])('geometry with %s belts fits its footprint and has pickable contiguous tops', count => {
  const group = componentGeometry(withJunctionLayout(base, { count, angle: 60, side: 'right' }), identity, false, false, 60, true);
  const belts = group.children.filter(child => child.name === 'junction-belt');
  expect(belts).toHaveLength(count);
  const bounds = new THREE.Box3().setFromObject(group);
  expect(bounds.getSize(new THREE.Vector3()).x).toBeCloseTo(20);
  expect(bounds.getSize(new THREE.Vector3()).z).toBeCloseTo(6);
  group.updateMatrixWorld(true);
  for (let index = 0; index < count; index++) {
    const ray = new THREE.Raycaster(new THREE.Vector3(-8, 20, -3 + 6 * (index + .5) / count), new THREE.Vector3(0, -1, 0));
    expect(ray.intersectObjects(belts).length).toBeGreaterThan(0);
  }
  group.traverse(object => expect(object.userData.componentId).toBe(base.id));
});

test.each([0, .001, 89.999, 90])('endpoint and near-endpoint angle %s stays finite, bounded and pickable', angle => {
  for (const side of ['left', 'right'] as const) {
    const strips = junctionStrips(20, 6, { count: 32, angle, side });
    expect(strips.flat(2).every(Number.isFinite)).toBe(true);
    if (angle === 90) expect(strips.every(strip => strip[1][0] === 10 && strip[2][0] === 10)).toBe(true);
    if (angle === 0) expect(Math.abs(strips[0][1][0] - strips.at(-1)![2][0])).toBeCloseTo(18);
    const group = componentGeometry(withJunctionLayout(base, { count: 32, angle, side }), identity, false, false, 60, true);
    const bounds = new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3());
    expect(bounds.x).toBeCloseTo(20); expect(bounds.z).toBeCloseTo(6);
    group.updateMatrixWorld(true);
    const ray = new THREE.Raycaster(new THREE.Vector3(-9, 20, 0), new THREE.Vector3(0, -1, 0));
    expect(ray.intersectObjects(group.children.filter(child => child.name === 'junction-belt')).length).toBeGreaterThan(0);
  }
});

test.each(['en', 'de'] as const)('localized %s editor guards invalid counts while retaining angle and side', locale => {
  setLanguage(locale); const validity = jest.fn(); let latest = base;
  function Editor() { const [component, setComponent] = useState(base); return <BeltJunctionEditor component={component}
    change={next => { latest = next; setComponent(next); }} onValidityChange={validity}/>; }
  render(<IdentityRoot><Editor/></IdentityRoot>);
  const count = screen.getByLabelText(locale === 'en' ? 'Belt count' : 'Anzahl der Gurte');
  fireEvent.change(count, { target: { value: '' } }); expect(validity).toHaveBeenLastCalledWith(false);
  fireEvent.change(screen.getByLabelText(locale === 'en' ? 'Junction angle' : 'Anschlusswinkel'), { target: { value: '60' } });
  expect(validity).toHaveBeenLastCalledWith(false);
  fireEvent.change(count, { target: { value: '32' } }); expect(validity).toHaveBeenLastCalledWith(true);
  fireEvent.change(screen.getByLabelText(locale === 'en' ? 'Junction side' : 'Anschlussseite'), { target: { value: 'right' } });
  expect(latest.junctionLayout).toEqual({ count: 32, angle: 60, side: 'right' });
});

test('angle drafts block saving until a finite inclusive 0 to 90 degree value is restored', () => {
  const validity = jest.fn(); let latest = base;
  function Editor() { const [component, setComponent] = useState(base); return <BeltJunctionEditor component={component}
    change={next => { latest = next; setComponent(next); }} onValidityChange={validity}/>; }
  render(<IdentityRoot><Editor/></IdentityRoot>);
  const angle = screen.getByLabelText('Junction angle');
  for (const value of ['', '-0.1', '90.1']) {
    fireEvent.change(angle, { target: { value } });
    expect(validity).toHaveBeenLastCalledWith(false);
    expect(latest).toBe(base);
  }
  for (const value of ['0', '.1', '52.5', '89.9', '90']) {
    fireEvent.change(angle, { target: { value } });
    expect(validity).toHaveBeenLastCalledWith(true);
    expect(latest.junctionLayout?.angle).toBe(Number(value));
  }
});
