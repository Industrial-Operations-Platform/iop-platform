import { useState } from 'react';
import * as THREE from 'three';
import { fireEvent, render, screen } from '@testing-library/react';
import { IdentityRoot } from '../src/design/components';
import { identity } from '../src/design/identity';
import { componentGeometry, thumbnailMatrix } from '../src/features/asset-locator/adapters/three/renderer';
import { TransportProfileEditor } from '../src/features/asset-locator/adapters/react/TransportProfileEditor';
import { withTransportProfile } from '../src/features/asset-locator/application/transport-profile';
import { changeComponentKind } from '../src/features/asset-locator/application/roller-groups';
import { componentKinds, isTransportKind, duplicateComponent, type Component } from '../src/features/asset-locator/domain/models';
import { setLanguage } from '../src/localization/i18n';
jest.mock('three/addons/controls/OrbitControls.js', () => ({ OrbitControls: class {} }));
const base: Component = { id: 'belt', kind: 'conveyor', label: 'Belt', x: .5, y: .5, elevation: .07, rotation: 0,
  width: .2, depth: .1, height: .02, assetId: 'asset', verification: 'provisional', note: '' };
afterEach(() => setLanguage('en'));

test.each(componentKinds.filter(isTransportKind))('%s keeps its XZ footprint and reaches exact surface endpoint heights', kind => {
  for (const [startHeight, endHeight] of [[.1, .3], [.3, .1], [.2, .2]]) {
    const component = withTransportProfile({ ...base, kind }, { startHeight, endHeight, legCount: 0 });
    const object = componentGeometry(component, identity, false, false, 60, true);
    object.updateMatrixWorld(true);
    const body = object.getObjectByName('inclined-transport-body')!;
    for (const [x, height] of [[-10, startHeight], [10, endHeight]]) {
      const point = body.localToWorld(new THREE.Vector3(x, .3, 0));
      expect(point.x).toBeCloseTo(x); expect(point.z).toBeCloseTo(0); expect(point.y).toBeCloseTo(height * 30);
    }
    expect(object.getObjectsByProperty('name', 'transport-leg')).toHaveLength(0);
    expect(object.getObjectByName('multi-belt-supports')).toBeUndefined();
    expect(object.getObjectByName('junction-support')).toBeUndefined();
  }
});

test.each([1, 2, 5, 64])('exactly %i individual legs remain vertical and touch the floor after yaw and slope', legCount => {
  const component = withTransportProfile({ ...base, rotation: 37 }, { startHeight: .1, endHeight: .3, legCount });
  const object = componentGeometry(component, identity, false, false, 60, true);
  object.updateMatrixWorld(true);
  const legs = object.getObjectsByProperty('name', 'transport-leg') as THREE.Mesh<THREE.BoxGeometry>[];
  expect(legs).toHaveLength(legCount);
  for (const leg of legs) {
    const bottom = leg.localToWorld(new THREE.Vector3(0, -leg.geometry.parameters.height / 2, 0));
    const top = leg.localToWorld(new THREE.Vector3(0, leg.geometry.parameters.height / 2, 0));
    expect(bottom.y).toBeCloseTo(0); expect(top.y).toBeGreaterThan(0);
    expect(top.x).toBeCloseTo(bottom.x); expect(top.z).toBeCloseTo(bottom.z);
    const local = object.worldToLocal(top.clone());
    const expected = (.1 + .2 * (local.x / 20 + .5) - base.height) * 30;
    expect(top.y).toBeCloseTo(expected);
  }
});

test.each(componentKinds.filter(isTransportKind))('%s legs reach its actual underside', kind => {
  const component = withTransportProfile({ ...base, kind }, { startHeight: .1, endHeight: .3, legCount: 5 });
  const object = componentGeometry(component, identity, false, false, 60, true);
  object.updateMatrixWorld(true);
  const body = object.getObjectByName('inclined-transport-body')!;
  for (const leg of object.getObjectsByProperty('name', 'transport-leg') as THREE.Mesh<THREE.BoxGeometry>[]) {
    const top = leg.localToWorld(new THREE.Vector3(0, leg.geometry.parameters.height / 2, 0));
    const hits = new THREE.Raycaster(new THREE.Vector3(top.x, -1, top.z), new THREE.Vector3(0, 1, 0)).intersectObject(body, true);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].point.y).toBeCloseTo(top.y);
  }
});

test('overview thumbnails retain the same endpoint heights with a rotated footprint', () => {
  const component = withTransportProfile({ ...base, rotation: 35 }, { startHeight: .1, endHeight: .3, legCount: 0 });
  const matrix = thumbnailMatrix(component, 100, 60, 100 / 60, true);
  const start = new THREE.Vector3(-.5, .5, 0).applyMatrix4(matrix), end = new THREE.Vector3(.5, .5, 0).applyMatrix4(matrix);
  expect(start.y).toBeCloseTo(3); expect(end.y).toBeCloseTo(9);
});

test('profile survives duplication and transport conversion and clears on incompatible kinds', () => {
  const edited = withTransportProfile(base, { startHeight: .1, endHeight: .2, legCount: 5 });
  expect(duplicateComponent(edited, 'copy')).toMatchObject({ transportProfile: edited.transportProfile, assetId: '' });
  expect(changeComponentKind(edited, 'roller-conveyor').transportProfile).toEqual(edited.transportProfile);
  expect(changeComponentKind(edited, 'sensor')).not.toHaveProperty('transportProfile');
  for (const legCount of [-1, 65, 1.5, NaN]) expect(() => withTransportProfile(base, { startHeight: .1, endHeight: .2, legCount })).toThrow(RangeError);
});

test.each(['en', 'de'] as const)('%s controls edit endpoints and disable legs while rejecting empty or fractional counts', language => {
  setLanguage(language); const validity = jest.fn(); let latest = base;
  function Editor() { const [component, setComponent] = useState(base); return <TransportProfileEditor component={component}
    change={next => { latest = next; setComponent(next); }} onValidityChange={validity}/>; }
  render(<IdentityRoot><Editor/></IdentityRoot>);
  const count = screen.getByLabelText(language === 'en' ? 'Individual leg count' : 'Anzahl einzelner Stuetzbeine');
  fireEvent.change(count, { target: { value: '' } }); expect(validity).toHaveBeenLastCalledWith(false);
  fireEvent.change(count, { target: { value: '3.5' } }); expect(validity).toHaveBeenLastCalledWith(false);
  fireEvent.change(count, { target: { value: '5' } }); expect(latest.transportProfile?.legCount).toBe(5);
  const end = screen.getByLabelText(new RegExp(language === 'en' ? 'End surface height' : 'Oberflaechenhoehe Ende'));
  fireEvent.change(end, { target: { value: '.3' } }); expect(latest.transportProfile?.endHeight).toBe(.3);
  expect(validity).toHaveBeenLastCalledWith(true);
  fireEvent.click(screen.getByRole('checkbox')); expect(latest.transportProfile?.legCount).toBe(0);
});
