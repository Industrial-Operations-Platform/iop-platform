import * as THREE from 'three';
import { createEquipmentSurface, equipmentHitComponent, pickEquipmentIntersection, sampleEquipmentSurface, selectEquipmentSurface } from '../src/features/asset-locator/adapters/three/equipment-surface';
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

test.each([identity, darkIdentity])('selection identifies exact positive and zero anchors above terrain without changing values or geometry', palette => {
  const surface = createEquipmentSurface([object('A', -10), object('Z', 10)], { metric: 'frequency',
    maximum: { frequency: 10, seconds: 0 }, values: new Map([
      ['A', { frequency: 10, seconds: 0, codes: ['A'] }], ['Z', { frequency: 0, seconds: 0, codes: ['Z'] }],
    ]) }, palette, 100, 60)!;
  const anchors = surface.children.filter(child => child.name === 'analytical-surface-anchor') as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>[];
  const positions = anchors.map(anchor => anchor.position.toArray());
  const geometry = (surface.children[0] as THREE.Mesh).geometry;
  for (const id of ['A', 'Z']) {
    selectEquipmentSurface(surface, new Set([id]), palette);
    for (const anchor of anchors) {
      const active = anchor.userData.componentId === id;
      expect(anchor.scale.x > 1).toBe(active);
      expect(anchor.getObjectByName('analytical-surface-halo')!.visible).toBe(active);
      expect(anchor.material.depthTest).toBe(!active);
      expect(anchor.material.depthWrite).toBe(!active);
      expect(anchor.material.transparent).toBe(active);
      expect(anchor.material.color.getHexString()).toBe((active ? palette.focus : palette.ink).slice(1));
      if (active) {
        expect(anchor.renderOrder).toBeGreaterThan(surface.children[0].renderOrder);
        expect(equipmentHitComponent({ object: anchor, point: anchor.position, distance: 0 })).toBe(id);
      }
    }
  }
  selectEquipmentSurface(surface, new Set(), palette);
  expect(anchors.every(anchor => anchor.scale.x === 1 && !anchor.children[0].visible)).toBe(true);
  expect(anchors.map(anchor => anchor.position.toArray())).toEqual(positions);
  expect((surface.children[0] as THREE.Mesh).geometry).toBe(geometry);
});

test('picking an overlaid zero anchor through a higher peak retains the visible exact source', () => {
  const surface = createEquipmentSurface([object('A', -10), object('Z', 10)], { metric: 'frequency',
    maximum: { frequency: 10, seconds: 0 }, values: new Map([
      ['A', { frequency: 10, seconds: 0, codes: ['A'] }], ['Z', { frequency: 0, seconds: 0, codes: ['Z'] }],
    ]) }, identity, 100, 60)!;
  selectEquipmentSurface(surface, new Set(['Z']), identity);
  surface.updateMatrixWorld(true);
  const anchor = surface.children.find(child => child.userData.componentId === 'Z')!;
  const camera = new THREE.Vector3(-50, 5, 0);
  const ray = new THREE.Raycaster(camera, anchor.position.clone().sub(camera).normalize());
  const hits = ray.intersectObject(surface, true);
  expect(equipmentHitComponent(hits[0])).toBe('A');
  expect(equipmentHitComponent(pickEquipmentIntersection(hits)!)).toBe('Z');
  selectEquipmentSurface(surface, new Set(), identity);
  surface.updateMatrixWorld(true);
  expect(equipmentHitComponent(pickEquipmentIntersection(ray.intersectObject(surface, true))!)).toBe('A');
  expect(pickEquipmentIntersection([])).toBeUndefined();
});
