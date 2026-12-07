import * as THREE from 'three';
import { createEquipmentSurface, equipmentHitComponent, sampleEquipmentSurface } from '../src/features/asset-locator/adapters/three/equipment-surface';
import { identity, darkIdentity } from '../src/design/identity';

test('local interpolation preserves exact anchors, zero valleys and bounded nearby peaks without adding totals', () => {
  const samples = [{ id: 'high', x: 0, z: 0, value: 1 }, { id: 'zero', x: 2, z: 0, value: 0 }];
  expect(sampleEquipmentSurface(samples, 0, 0, 10)).toEqual({ value: 1, componentId: 'high' });
  expect(sampleEquipmentSurface(samples, 2, 0, 10)).toEqual({ value: 0, componentId: 'zero' });
  expect(sampleEquipmentSurface(samples, 100, 0, 10)).toBeUndefined();
  expect(sampleEquipmentSurface([], 0, 0, 10)).toBeUndefined();
  const middle = sampleEquipmentSurface(samples, 1, 0, 10)!;
  expect(middle.value).toBeCloseTo(.5 * .99 ** 2);
  for (let x = -10; x <= 12; x += .1) {
    const value = sampleEquipmentSurface(samples, x, 0, 10)?.value;
    if (value !== undefined) { expect(value).toBeGreaterThanOrEqual(0); expect(value).toBeLessThanOrEqual(1); }
  }
  expect(sampleEquipmentSurface([{ ...samples[0], id: 'low', value: .1 }, samples[0]], 0, 0, 10))
    .toEqual({ value: 1, componentId: 'high' });
});

const object = (id: string, x: number) => {
  const group = new THREE.Group(); group.userData.componentId = id; group.position.x = x;
  group.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1)));
  return group;
};

test.each([identity, darkIdentity])('surface covers the full plane with independent maxima and only picks actual sources', palette => {
  const objects = [object('A', -20), object('Z', 0), object('unknown', 20)];
  const heat = { metric: 'frequency' as const, maximum: { frequency: 10, seconds: 1200 }, values: new Map([
    ['A', { frequency: 5, seconds: 1200, codes: ['A'] }], ['Z', { frequency: 0, seconds: 0, codes: ['Z'] }],
  ]) };
  const group = createEquipmentSurface(objects, heat, palette, 100, 60)!;
  const surface = group.getObjectByName('analytical-frequency-surface') as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  const positions = surface.geometry.getAttribute('position');
  expect(positions.count).toBeLessThanOrEqual(113 ** 2);
  expect(surface.material.vertexColors).toBe(true); expect(surface.material.depthWrite).toBe(false);
  const anchors = group.children.filter(child => child.name === 'analytical-surface-anchor');
  expect(anchors.map(child => child.userData.componentId)).toEqual(['A', 'Z']);
  expect(anchors[0].position.y - anchors[1].position.y).toBeCloseTo(6); // 5/10 of a 12-unit visual height.
  expect(surface.geometry.index!.count).toBe(112 * 68 * 6);
  surface.geometry.computeBoundingBox();
  expect(surface.geometry.boundingBox!.min.x).toBe(-50);
  expect(surface.geometry.boundingBox!.max.x).toBe(50);
  expect(surface.geometry.boundingBox!.min.z).toBe(-30);
  expect(surface.geometry.boundingBox!.max.z).toBe(30);
  group.updateMatrixWorld(true);
  const hit = new THREE.Raycaster(new THREE.Vector3(-20, 100, 0), new THREE.Vector3(0, -1, 0)).intersectObject(surface)[0];
  expect(equipmentHitComponent(hit)).toBe('A');
  for (const x of [-49, 49]) for (const z of [-29, 29]) {
    const background = new THREE.Raycaster(new THREE.Vector3(x, 100, z), new THREE.Vector3(0, -1, 0)).intersectObject(surface)[0];
    expect(background).toBeDefined();
    expect(equipmentHitComponent(background)).toBe('');
  }
  expect(equipmentHitComponent({ object: anchors[1], point: anchors[1].position } as THREE.Intersection)).toBe('Z');
  const seconds = createEquipmentSurface(objects, { ...heat, metric: 'seconds' }, palette, 100, 60)!;
  expect(seconds.children.find(child => child.userData.componentId === 'A')!.position.y - anchors[1].position.y).toBeCloseTo(12);
  expect(createEquipmentSurface(objects, { ...heat, metric: 'both' }, palette, 100, 60)).toBeUndefined();
  expect(createEquipmentSurface(objects, { ...heat, values: new Map() }, palette, 100, 60)).toBeUndefined();
});

test('all-zero and equal or extreme positive selections produce finite surfaces', () => {
  for (const value of [0, 1, 1e12]) {
    const group = createEquipmentSurface([object('A', 0)], { metric: 'frequency',
      maximum: { frequency: value, seconds: 0 }, values: new Map([['A', { frequency: value, seconds: 0, codes: ['A'] }]]) }, identity, 100, 60)!;
    const surface = group.children[0] as THREE.Mesh;
    const positions = surface.geometry.getAttribute('position');
    expect([...positions.array].every(Number.isFinite)).toBe(true);
    expect(group.children[1].position.y).toBeCloseTo(.5 + .6 + (value ? 12 : 0) + .12);
  }
});
