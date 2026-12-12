import * as THREE from 'three';
import { identity, darkIdentity } from '../src/design/identity';
import { createEquipmentSpheres, selectEquipmentSpheres } from '../src/features/asset-locator/adapters/three/equipment-spheres';
import { createEquipmentSurface, equipmentHitComponent, pickEquipmentIntersection } from '../src/features/asset-locator/adapters/three/equipment-surface';
import type { EquipmentHeat } from '../src/features/asset-locator/application/equipment-heat';

const objects = ['A', 'B', 'zero', 'missing'].map((id, index) => {
  const object = new THREE.Group();
  object.userData.componentId = id; object.position.set(index * 8, 2 + index, -3);
  return object;
});
const heat: EquipmentHeat = { maximum: { frequency: 6, seconds: 90 }, total: { frequency: 20, seconds: 180 },
  values: new Map([
    ['A', { frequency: 6, seconds: 30, codes: ['A'] }],
    ['B', { frequency: 2, seconds: 90, codes: ['B'] }],
    ['zero', { frequency: 0, seconds: 0, codes: ['zero'] }],
  ]) };

for (const palette of [identity, darkIdentity]) for (const metric of ['frequency-spheres', 'seconds-spheres'] as const) {
  test.each([-.15, -.001])(`${metric} clips cloud, core and halo at floor %f in ${palette.canvas}`, floorHeight => {
    const source = new THREE.Group();
    source.userData.componentId = 'A'; source.position.set(7, floorHeight, -3);
    const spheres = createEquipmentSpheres([source], { ...heat, metric }, palette, floorHeight)!;
    selectEquipmentSpheres(spheres, new Set(['A']));
    const anchor = spheres.children[0];
    expect(anchor.position.equals(source.position)).toBe(true);
    for (const child of anchor.children) {
      const material = (child as THREE.Mesh<THREE.SphereGeometry, THREE.Material>).material;
      expect(material.clippingPlanes).toHaveLength(1);
      const floor = material.clippingPlanes![0];
      expect(floor.normal.equals(new THREE.Vector3(0, 1, 0))).toBe(true);
      expect(floor.distanceToPoint(new THREE.Vector3(20, floorHeight, -8))).toBeCloseTo(0);
      expect(floor.distanceToPoint(new THREE.Vector3(20, floorHeight - .01, -8))).toBeLessThan(0);
      expect(floor.distanceToPoint(new THREE.Vector3(20, floorHeight + .01, -8))).toBeGreaterThan(0);
    }
    const cloud = anchor.children.find(child => child.name.endsWith('-sphere')) as THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
    expect(cloud.material.clipping).toBe(true);
    expect(cloud.material.vertexShader).toContain('#include <clipping_planes_pars_vertex>');
    expect(cloud.material.vertexShader).toContain('#include <clipping_planes_vertex>');
    expect(cloud.material.fragmentShader).toContain('#include <clipping_planes_pars_fragment>');
    expect(cloud.material.fragmentShader).toContain('#include <clipping_planes_fragment>');
    spheres.updateMatrixWorld(true);
    const ray = new THREE.Raycaster(new THREE.Vector3(7, floorHeight - .1, 5), new THREE.Vector3(0, 0, -1));
    expect(ray.intersectObject(spheres, true)).toHaveLength(0);
    ray.ray.origin.y = floorHeight + .1;
    const hits = ray.intersectObject(spheres, true);
    expect(equipmentHitComponent(pickEquipmentIntersection(hits)!)).toBe('A');
    expect(hits.every(hit => hit.point.y >= floorHeight)).toBe(true);
    // Elevated sources keep their full core and source position; the cut is world-horizontal.
    source.position.y += 4;
    const elevated = createEquipmentSpheres([source], { ...heat, metric }, palette, floorHeight)!;
    elevated.updateMatrixWorld(true);
    expect(elevated.children[0].position.equals(source.position)).toBe(true);
    ray.ray.origin.y = source.position.y - .1;
    expect(equipmentHitComponent(pickEquipmentIntersection(ray.intersectObject(elevated, true))!)).toBe('A');
  });
}

for (const palette of [identity, darkIdentity]) for (const metric of ['frequency-spheres', 'seconds-spheres'] as const) {
  test(`${metric} preserves exact origins, contribution and zero/missing semantics in ${palette.canvas}`, () => {
    const input = { ...heat, metric };
    const spheres = createEquipmentSpheres(objects, input, palette)!;
    expect(spheres.children.map(child => child.userData.componentId)).toEqual(['A', 'B', 'zero']);
    spheres.children.forEach((anchor, index) => expect(anchor.position.equals(objects[index].position)).toBe(true));
    const clouds = spheres.children.slice(0, 2).map(anchor => anchor.children.find(child => child.name.endsWith('-sphere')) as THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>);
    const stronger = metric === 'frequency-spheres' ? 0 : 1, weaker = 1 - stronger;
    expect(clouds[stronger].material.uniforms.intensity.value).toBe(1);
    expect(clouds[weaker].material.uniforms.intensity.value).toBeCloseTo(1 / 3);
    expect(clouds[stronger].material.uniforms.tint.value.equals(clouds[weaker].material.uniforms.tint.value)).toBe(false);
    expect(spheres.children[2].children.some(child => child.name.endsWith('-sphere'))).toBe(false);
    const core = spheres.children[2].getObjectByName('analytical-sphere-core') as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
    expect(core.material.color.getHexString()).toBe(palette.locatorSphereZero.slice(1));
    expect(core.material.opacity).toBe(1);
    for (const [index, cloud] of clouds.entries()) {
      const center = spheres.children[index].getObjectByName('analytical-sphere-core') as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
      expect(center.material.opacity).toBe(1);
      expect(center.material.color.equals(cloud.material.uniforms.tint.value)).toBe(true);
      expect(center.renderOrder).toBeGreaterThan(spheres.children[index].getObjectByName('analytical-sphere-selection')!.renderOrder);
    }
    const colors = clouds.map(cloud => cloud.material.uniforms.tint.value.clone());
    selectEquipmentSpheres(spheres, new Set(['zero']));
    expect(spheres.children.map(anchor => anchor.getObjectByName('analytical-sphere-selection')!.visible)).toEqual([false, false, true]);
    expect(clouds.every((cloud, index) => cloud.material.uniforms.tint.value.equals(colors[index]))).toBe(true);
    selectEquipmentSpheres(spheres, new Set());
    expect(spheres.children.every(anchor => !anchor.getObjectByName('analytical-sphere-selection')!.visible)).toBe(true);
    expect(createEquipmentSurface(objects, input, palette, 100, 60)).toBeUndefined();
  });
}

test('only exact cores are pickable; diffuse borders and selection halos cannot capture neighboring source hits', () => {
  const spheres = createEquipmentSpheres(objects, { ...heat, metric: 'frequency-spheres' }, identity)!;
  spheres.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(0, 20, -3), new THREE.Vector3(0, -1, 0));
  const hits = ray.intersectObject(spheres, true);
  expect(equipmentHitComponent(pickEquipmentIntersection(hits)!)).toBe('A');
  expect(hits.every(hit => hit.object.name === 'analytical-sphere-core')).toBe(true);
  const body = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial());
  body.position.set(0, 5, -3); body.userData.componentId = 'neighbor'; body.updateMatrixWorld(true);
  expect(equipmentHitComponent(pickEquipmentIntersection(ray.intersectObjects([body, spheres], true))!)).toBe('A');
  ray.ray.origin.x = 2;
  expect(ray.intersectObject(spheres, true)).toHaveLength(0);
  for (const metric of ['both', 'frequency', 'seconds'] as const) {
    expect(createEquipmentSpheres(objects, { ...heat, metric }, identity)).toBeUndefined();
  }
  expect(createEquipmentSpheres(objects, { ...heat, values: new Map(), metric: 'seconds-spheres' }, identity)).toBeUndefined();
});

test('population size does not wash out display contrast and every scene uses the supplied shared maximum', () => {
  const input = { ...heat, total: { frequency: 1000000, seconds: 1000000 }, metric: 'frequency-spheres' as const };
  const spheres = createEquipmentSpheres(objects.slice(0, 1), input, identity)!;
  const cloud = spheres.getObjectByName('analytical-frequency-sphere') as THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  expect(cloud.material.uniforms.intensity.value).toBe(1);
  expect(cloud.material.uniforms.tint.value.getHexString()).toBe(identity.locatorSphereHigh.slice(1));
  const otherScene = createEquipmentSpheres(objects.slice(1, 2), input, identity)!;
  const weaker = otherScene.getObjectByName('analytical-frequency-sphere') as THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  expect(weaker.material.uniforms.intensity.value).toBeCloseTo(1 / 3);
});

test.each([identity, darkIdentity])('sphere cores use the green/yellow/orange/red anchors in $canvas', palette => {
  const ids = ['zero', 'low', 'medium', 'maximum'];
  const anchors = ids.map(id => { const object = new THREE.Group(); object.userData.componentId = id; return object; });
  const values = new Map(ids.map((id, index) => [id, { frequency: index, seconds: index * 60, codes: [id] }]));
  const spheres = createEquipmentSpheres(anchors, { metric: 'frequency-spheres', maximum: { frequency: 3, seconds: 180 },
    total: { frequency: 6, seconds: 360 }, values }, palette)!;
  const colors = [palette.locatorSphereZero, palette.locatorSphereLow, palette.locatorSphereMedium, palette.locatorSphereHigh];
  spheres.children.forEach((anchor, index) => {
    const core = anchor.getObjectByName('analytical-sphere-core') as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
    expect(core.material.color.getHexString()).toBe(colors[index].slice(1));
    expect(core.material.opacity).toBe(1);
  });
});

test('invalid measurements or a missing positive scale never become green zero markers', () => {
  for (const frequency of [NaN, Infinity, -1]) {
    expect(createEquipmentSpheres(objects, { ...heat, metric: 'frequency-spheres',
      values: new Map([['A', { frequency, seconds: 0, codes: ['A'] }]]) }, identity)).toBeUndefined();
  }
  expect(createEquipmentSpheres(objects, { ...heat, metric: 'frequency-spheres',
    maximum: { frequency: 0, seconds: 90 } }, identity)!.children.map(child => child.userData.componentId)).toEqual(['zero']);
});
