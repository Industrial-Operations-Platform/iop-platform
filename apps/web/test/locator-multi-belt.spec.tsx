import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import * as THREE from 'three';
import { IdentityRoot } from '../src/design/components';
import { identity } from '../src/design/identity';
import { setLanguage } from '../src/localization/i18n';
import { MultiBeltEditor } from '../src/features/asset-locator/adapters/react/MultiBeltEditor';
import { componentGeometry } from '../src/features/asset-locator/adapters/three/renderer';
import { withBeltLayout } from '../src/features/asset-locator/application/multi-belt';
import { changeComponentKind } from '../src/features/asset-locator/application/roller-groups';
import { withTemplateDimensions } from '../src/features/asset-locator/application/template-dimensions';
import { beltLayoutFits, beltLayoutFor, beltOffsets } from '../src/features/asset-locator/domain/multi-belt';
import { metricScale, toMeters } from '../src/features/asset-locator/domain/measurements';
import { duplicateComponent, type Component } from '../src/features/asset-locator/domain/models';

const base: Component = { id: 'multi', kind: 'multi-belt', label: 'Synthetic multi-belt section', x: .5, y: .5, width: .3, depth: .06, height: .04, elevation: null, rotation: 0, assetId: 'existing-asset', verification: 'provisional', note: 'Retained mapping evidence', beltLayout: { count: 4, width: .008 } };
beforeEach(() => setLanguage('en'));

test('layout changes retain identity, asset links and evidence and remove incompatible metadata on conversion', () => {
  const edited = withBeltLayout(base, { count: 6, width: .007 });
  expect(edited).toMatchObject({ id: base.id, assetId: base.assetId, width: base.width, depth: base.depth, note: base.note, beltLayout: { count: 6, width: .007 } });
  expect(duplicateComponent(edited, 'copy')).toMatchObject({ beltLayout: edited.beltLayout, assetId: '' });
  expect(changeComponentKind(edited, 'conveyor')).not.toHaveProperty('beltLayout');
  expect(changeComponentKind(changeComponentKind(base, 'roller-conveyor'), 'multi-belt')).not.toHaveProperty('rollerGroups');
  expect(changeComponentKind(base, 'multi-belt').beltLayout).toEqual(base.beltLayout);
  expect(beltLayoutFits(withBeltLayout(base, { count: 32, width: .01 }).beltLayout!, base.depth)).toBe(false);
  expect(() => withBeltLayout(base, { count: 0, width: .01 })).toThrow(/count/);
  expect(beltLayoutFits({ count: 32, width: .001 }, base.depth)).toBe(true);
  expect(beltOffsets({ count: 1, width: .01 }, base.depth)).toEqual([0]);
});
test('metric template defaults apply to the whole module and legacy default belt proportions follow its depth', () => {
  const scale = metricScale(20, 2)!;
  const component = withTemplateDimensions({ ...base, beltLayout: undefined }, { conveyorLengthMeters: 1, conveyorWidthMeters: .52, conveyorBodyHeightMeters: .1, conveyorSurfaceHeightMeters: .65, rollerDiameterMeters: .05, rollerLengthMeters: .45 }, scale);
  expect(toMeters(component.depth, 'depth', scale)).toBeCloseTo(.52);
  expect(toMeters(component.width, 'width', scale)).toBeCloseTo(1);
  expect(beltLayoutFits(beltLayoutFor(component), component.depth)).toBe(true);
});
test.each([1, 4, 32])('solid instanced geometry renders %s independent belts inside the footprint with pickable top surfaces', count => {
  const component = { ...base, beltLayout: { count, width: base.depth * .65 / count } };
  const group = componentGeometry(component, identity, false, false, 60, true), belts = group.getObjectByName('parallel-belts') as THREE.InstancedMesh;
  expect(belts.count).toBe(count); expect(group.children.length).toBeLessThan(9);
  belts.geometry.computeBoundingBox();
  expect(belts.geometry.boundingBox!.getSize(new THREE.Vector3()).z).toBeCloseTo(component.beltLayout.width * 60);
  const bounds = new THREE.Box3().setFromObject(group);
  expect(bounds.getSize(new THREE.Vector3()).x).toBeCloseTo(base.width * 100);
  expect(bounds.getSize(new THREE.Vector3()).z).toBeCloseTo(base.depth * 60);
  expect(bounds.max.y).toBeCloseTo(base.height * 30);
  const matrix = new THREE.Matrix4(); belts.getMatrixAt(0, matrix); const first = new THREE.Vector3().setFromMatrixPosition(matrix);
  group.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(0, 20, first.z), new THREE.Vector3(0, -1, 0));
  expect(ray.intersectObject(belts).length).toBeGreaterThan(0);
  if (count > 1) {
    belts.getMatrixAt(1, matrix); const second = new THREE.Vector3().setFromMatrixPosition(matrix);
    ray.ray.origin.z = (first.z + second.z) / 2;
    expect(ray.intersectObject(belts)).toHaveLength(0);
  }
  group.traverse(object => expect(object.userData.componentId).toBe(base.id));
});
test('count and metric belt-width inputs prevent saving an oversized layout and recover after correction', () => {
  let latest = base;
  function Harness() {
    const [component, change] = useState(base), [valid, report] = useState(true);
    latest = component;
    return <IdentityRoot><MultiBeltEditor component={component} scale={metricScale(20, 2)} change={change} onValidityChange={report}/><button disabled={!valid}>Save fixture</button></IdentityRoot>;
  }
  render(<Harness/>);
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Belt count' }), { target: { value: '32' } });
  expect(screen.getByRole('button', { name: 'Save fixture' })).toBeDisabled();
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Individual belt width' }), { target: { value: '1' } });
  expect(screen.getByRole('button', { name: 'Save fixture' })).toBeEnabled();
  expect(latest.beltLayout).toEqual({ count: 32, width: .001 });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Individual belt width' }), { target: { value: '2' } });
  expect(screen.getByRole('button', { name: 'Save fixture' })).toBeDisabled();
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Belt count' }), { target: { value: '5' } });
  expect(screen.getByRole('button', { name: 'Save fixture' })).toBeEnabled();
  expect(latest.beltLayout).toEqual({ count: 5, width: .002 });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Belt count' }), { target: { value: '2.5' } });
  expect(screen.getByRole('button', { name: 'Save fixture' })).toBeDisabled();
  expect(screen.getByRole('spinbutton', { name: 'Individual belt width' })).toBeDisabled();
});
test('schematic width editing works without inventing a metric scale and rejects empty or overflowing widths', () => {
  function Harness() {
    const [component, change] = useState(base), [valid, report] = useState(true);
    return <IdentityRoot><MultiBeltEditor component={component} change={change} onValidityChange={report}/><button disabled={!valid}>Save fixture</button></IdentityRoot>;
  }
  render(<Harness/>);
  const width = screen.getByRole('spinbutton', { name: 'Individual belt width' });
  fireEvent.change(width, { target: { value: '.1' } }); expect(screen.getByRole('button', { name: 'Save fixture' })).toBeDisabled();
  fireEvent.change(width, { target: { value: '.01' } }); expect(screen.getByRole('button', { name: 'Save fixture' })).toBeEnabled();
  fireEvent.change(width, { target: { value: '' } }); expect(screen.getByRole('button', { name: 'Save fixture' })).toBeDisabled();
});
