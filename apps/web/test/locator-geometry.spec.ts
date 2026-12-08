import { boundReferenceTexture, componentColor, componentGeometry, thumbnailMatrix } from '../src/features/asset-locator/adapters/three/renderer';
import { addEquipmentMetrics, selectComponentObject } from '../src/features/asset-locator/adapters/three/equipment-metrics';
import { darkIdentity, identity } from '../src/design/identity';
import { componentKinds, type Component } from '../src/features/asset-locator/domain/models';
import * as THREE from 'three';
import { withTemplateDimensions } from '../src/features/asset-locator/application/template-dimensions';
import { metricScale } from '../src/features/asset-locator/domain/measurements';
import { configureRollerGroups, editRollerGroup } from '../src/features/asset-locator/application/roller-groups';
jest.mock('three/addons/controls/OrbitControls.js', () => ({ OrbitControls: class {
  } }));
const base: Component = { id: 'part', kind: 'conveyor', label: 'Schematic conveyor', x: .75, y: .25, elevation: null, rotation: 90, width: .2, depth: .03, height: .02, assetId: '', verification: 'provisional', note: '' };

test.each([1, 8, 16, 37, 256])('tapered curve renders exactly %i radial cones and an underside belt', count => {
  const object = componentGeometry({ ...base, rotation: 0, kind: 'tapered-roller-curve', width: .12, depth: .12, rollerCount: count }, identity, false, false);
  const rollers = object.getObjectByName('tapered-rollers') as THREE.InstancedMesh<THREE.CylinderGeometry>;
  expect(rollers.count).toBe(count);
  expect(rollers.geometry.parameters.radiusTop).toBeGreaterThan(rollers.geometry.parameters.radiusBottom);
  expect(object.getObjectByName('underside-drive-belt')).toBeDefined();
  expect(object.getObjectByName('underside-belt-return')).toBeDefined();
  expect(object.getObjectByName('motor-rollers')).toBeUndefined();
  expect(object.getObjectByName('poly-v-couplings')).toBeUndefined();
  const first = new THREE.Matrix4(), last = new THREE.Matrix4();
  rollers.getMatrixAt(0, first); rollers.getMatrixAt(count - 1, last);
  const axis = (matrix: THREE.Matrix4) => new THREE.Vector3(0, 1, 0).transformDirection(matrix).setY(0).normalize();
  expect(Math.acos(THREE.MathUtils.clamp(axis(first).dot(axis(last)), -1, 1))).toBeCloseTo(Math.PI / 4 * (count - 1) / count, 5);
  const bounds = new THREE.Box3().setFromObject(object), size = bounds.getSize(new THREE.Vector3());
  expect(size.x).toBeCloseTo(.12 * 100, 5); expect(size.z).toBeCloseTo(.12 * 60, 5);
});

test('flat dual progress rings retain independent scales and colors through selection, distinguishing zero and missing values', () => {
  for (const palette of [identity, darkIdentity]) {
    const maximum = { frequency: 10, seconds: 120 };
    const object = componentGeometry(base, palette, false, false);
    addEquipmentMetrics(object, { frequency: 5, seconds: 120, codes: ['A'] }, maximum, 'both', palette);
    const material = (object.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
    expect(material.userData.selectionBaseColor).toBe(palette.chartDuration);
    const frequency = object.getObjectByName('analytical-frequency-progress') as THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
    const seconds = object.getObjectByName('analytical-seconds-progress') as THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
    expect(frequency.geometry.parameters.thetaLength).toBe(Math.PI);
    expect(seconds.geometry.parameters.thetaLength).toBe(Math.PI * 2);
    expect(frequency.geometry.parameters.innerRadius).toBeGreaterThan(seconds.geometry.parameters.outerRadius);
    for (const ring of [frequency, seconds]) {
      expect(ring.material.opacity).toBe(.9);
      expect(ring.material.depthWrite).toBe(false);
      expect(ring.material.depthTest).toBe(true);
      expect(ring.material.side).toBe(THREE.DoubleSide);
      expect(ring.userData.componentId).toBe(base.id);
      expect(new THREE.Box3().setFromObject(ring).getSize(new THREE.Vector3()).y).toBeCloseTo(0, 9);
      const isolated = new THREE.Mesh(ring.geometry, ring.material);
      isolated.rotation.x = -Math.PI / 2;
      isolated.updateMatrixWorld(true);
      expect(new THREE.Raycaster(new THREE.Vector3(0, 10, 0), new THREE.Vector3(0, -1, 0)).intersectObject(isolated)).toHaveLength(0);
      const radius = (ring.geometry.parameters.innerRadius + ring.geometry.parameters.outerRadius) / 2;
      expect(new THREE.Raycaster(new THREE.Vector3(-radius, 10, 0), new THREE.Vector3(0, -1, 0)).intersectObject(isolated).length).toBeGreaterThan(0);
    }
    expect(object.getObjectByName('analytical-frequency-bar')).toBeUndefined();
    expect(object.getObjectByName('analytical-seconds-bar')).toBeUndefined();
    expect(object.getObjectByName('analytical-frequency-crown')).toBeUndefined();
    expect(object.getObjectByName('analytical-seconds-crown')).toBeUndefined();
    selectComponentObject(object, true, palette);
    expect(material.color.getHexString()).toBe(new THREE.Color(palette.focus).getHexString());
    expect(object.getObjectByName('selected-component-outline')?.visible).toBe(true);
    expect(frequency.material.color.getHexString()).toBe(new THREE.Color(palette.locatorFrequency).getHexString());
    expect(seconds.material.color.getHexString()).toBe(new THREE.Color(palette.locatorDuration).getHexString());
    const baseline = object.getObjectByName('analytical-frequency-baseline') as THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
    expect(baseline.material.color.getHexString()).toBe(new THREE.Color(palette.line).getHexString());
    selectComponentObject(object, false, palette);
    expect(material.color.getHexString()).toBe(new THREE.Color(palette.chartDuration).getHexString());
    expect(object.getObjectByName('selected-component-outline')?.visible).toBe(false);
    expect(object.getObjectByName('analytical-frequency-baseline')?.userData.componentId).toBe(base.id);
    const unknown = componentGeometry(base, palette, false, false);
    addEquipmentMetrics(unknown, undefined, maximum, 'both', palette);
    expect(unknown.getObjectByName('analytical-metrics')).toBeUndefined();
    const registered = componentGeometry(base, palette, false, false);
    addEquipmentMetrics(registered, undefined, maximum, 'both', palette, true);
    for (const key of ['frequency', 'seconds']) {
      expect(registered.getObjectByName(`analytical-${key}-baseline`)?.userData.componentId).toBe(base.id);
      expect(registered.getObjectByName(`analytical-${key}-progress`)).toBeUndefined();
    }
    selectComponentObject(registered, true, palette);
    const neutral = registered.getObjectByName('analytical-frequency-baseline') as THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
    expect(neutral.material.color.getHexString()).toBe(new THREE.Color(palette.line).getHexString());
    const missingSurface = componentGeometry(base, palette, false, false);
    addEquipmentMetrics(missingSurface, undefined, maximum, 'seconds', palette, true);
    expect(missingSurface.getObjectByName('analytical-metrics')).toBeUndefined();
    const zero = componentGeometry(base, palette, false, false);
    addEquipmentMetrics(zero, { frequency: 0, seconds: 0, codes: ['Z'] }, { frequency: 0, seconds: 0 }, 'both', palette);
    expect(zero.getObjectByName('analytical-frequency-baseline')).toBeDefined();
    expect(zero.getObjectByName('analytical-seconds-baseline')).toBeDefined();
    expect(zero.getObjectByName('analytical-frequency-progress')).toBeUndefined();
    expect(zero.getObjectByName('analytical-seconds-progress')).toBeUndefined();
    const single = componentGeometry(base, palette, false, false);
    addEquipmentMetrics(single, { frequency: 5, seconds: 120, codes: ['A'] }, maximum, 'seconds', palette);
    expect(single.getObjectByName('analytical-frequency-progress')).toBeUndefined();
    expect(single.getObjectByName('analytical-frequency-baseline')).toBeUndefined();
    expect(single.getObjectByName('analytical-seconds-progress')).toBeDefined();
  }
});

test('one continuous roller section renders five groups of eight with 35 internal couplings', () => {
  const configured = editRollerGroup(configureRollerGroups({ ...base, kind: 'roller-conveyor', width: .25, depth: .052, height: .05 / 6, rollerDimensions: { diameter: .05 / 6, length: .045 } }, 5, 8), 4, { motorRoller: 8 });
  const object = componentGeometry(configured, identity, false, false, 50, true);
  expect((object.getObjectByName('idler-rollers') as THREE.InstancedMesh).count).toBe(39);
  expect((object.getObjectByName('motor-rollers') as THREE.InstancedMesh).count).toBe(1);
  expect((object.getObjectByName('poly-v-couplings') as THREE.InstancedMesh).count).toBe(35 * 3);
  expect(object.children.filter(child => child.name === 'roller-rail')).toHaveLength(2);
  object.traverse(child => expect(child.userData.componentId).toBe(base.id));
});

test.each(['roller-conveyor', 'roller-curve', 'roller-s-curve'] as const)('explicit %s barrels retain metric diameter, axial length and transport height', kind => {
  const scale = metricScale(20, 2)!;
  const component = withTemplateDimensions({ ...base, kind, rotation: 0 }, { conveyorLengthMeters: 1, conveyorWidthMeters: .52, conveyorBodyHeightMeters: .1, conveyorSurfaceHeightMeters: .65, rollerDiameterMeters: .05, rollerLengthMeters: .45 }, scale);
  const object = componentGeometry(component, identity, false, false, 50, true);
  const rollers = object.getObjectByName('idler-rollers') as THREE.InstancedMesh;
  rollers.geometry.computeBoundingBox();
  const size = rollers.geometry.boundingBox!.getSize(new THREE.Vector3());
  expect(size.x * .2).toBeCloseTo(.05);
  expect(size.y * .2).toBeCloseTo(.05);
  expect(size.z * .2).toBeCloseTo(.45);
  const matrix = new THREE.Matrix4(); rollers.getMatrixAt(0, matrix); object.updateMatrixWorld(true);
  const top = new THREE.Vector3(0, size.y / 2, 0).applyMatrix4(matrix).applyMatrix4(rollers.matrixWorld);
  expect(top.y * .2).toBeCloseTo(.65);
  expect(rollers.matrixWorld.getMaxScaleOnAxis()).toBeCloseTo(1);
});

test('negative elevations place a solid motor below the belt and make its underside pickable', () => {
  const motor = componentGeometry({ ...base, kind: 'motor', x: .5, y: .5, elevation: -.2 }, identity, false, false);
  const belt = componentGeometry({ ...base, x: .5, y: .5, elevation: 0 }, identity, false, false);
  const bounds = new THREE.Box3().setFromObject(motor), beltBounds = new THREE.Box3().setFromObject(belt);
  expect(bounds.max.y).toBeLessThan(0); expect(bounds.max.y).toBeLessThan(beltBounds.min.y);
  motor.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(0, -30, 0), new THREE.Vector3(0, 1, 0));
  expect(ray.intersectObject(motor, true).length).toBeGreaterThan(0);
});
test('true 3D geometry uses image-local orientation and unknown schematic elevation', () => { const object = componentGeometry(base, identity, false, false, 60); expect(object.position.x).toBe(25); expect(object.position.z).toBe(-15); expect(object.rotation.y).toBe(-Math.PI / 2); const box = new THREE.Box3().setFromObject(object); expect(box.max.y - box.min.y).toBeGreaterThan(0); expect(box.max.x - box.min.x).toBeGreaterThan(0); expect(box.max.z - box.min.z).toBeGreaterThan(0); object.traverse(child => expect(child.userData.componentId).toBe('part')); });
test('every reusable primitive renders solid depth without any live-state inference', () => { for (const kind of componentKinds) {
  const object = componentGeometry({ ...base, kind }, identity, false, false);
  const bounds = new THREE.Box3().setFromObject(object);
  expect(bounds.isEmpty()).toBe(false);
  expect(bounds.max.y - bounds.min.y).toBeGreaterThan(0);
  let mesh: THREE.Mesh | undefined;
  object.traverse(c => { if (!mesh && c instanceof THREE.Mesh && (c.material as THREE.Material).userData.selectionBaseColor) mesh = c; });
  expect((mesh!.material as THREE.MeshStandardMaterial).color.getHexString()).toBe(new THREE.Color(kind === 'photoelectric-sensor' ? identity.chartTeal : kind === 'sensor' || kind === 'scanner' ? identity.primary : identity.chartDuration).getHexString());
} });

test('roller conveyors have open transverse rollers, assigned drives and separate Poly-V groups', () => {
  const object = componentGeometry({ ...base, kind: 'roller-conveyor', x: .5, y: .5, rotation: 0, width: .3, depth: .1, height: .08,
    rollerGroups: [{ rollerCount: 8, motorRoller: 4 }, { rollerCount: 10, motorRoller: 2 }] }, identity, false, false);
  const drive = object.getObjectByName('motor-rollers') as THREE.InstancedMesh;
  const idlers = object.getObjectByName('idler-rollers') as THREE.InstancedMesh;
  const couplings = object.getObjectByName('poly-v-couplings') as THREE.InstancedMesh;
  expect(idlers.count).toBe(16);
  expect(drive).toBeInstanceOf(THREE.Mesh);
  expect(drive.count).toBe(2);
  expect(couplings.count).toBe(16 * 3);
  expect((drive.material as THREE.MeshStandardMaterial).color.getHex()).not.toBe((idlers.material as THREE.MeshStandardMaterial).color.getHex());
  expect(object.children.length).toBeLessThan(10);
  const matrix = new THREE.Matrix4();
  idlers.getMatrixAt(0, matrix);
  const first = new THREE.Vector3().setFromMatrixPosition(matrix);
  idlers.getMatrixAt(1, matrix);
  const second = new THREE.Vector3().setFromMatrixPosition(matrix);
  object.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(first.x, 20, 0), new THREE.Vector3(0, -1, 0));
  expect(ray.intersectObject(object, true).length).toBeGreaterThan(0);
  ray.ray.origin.x = (first.x + second.x) / 2;
  expect(ray.intersectObject(object, true)).toHaveLength(0);
  const size = drive.geometry.boundingBox ?? new THREE.Box3().setFromBufferAttribute(drive.geometry.getAttribute('position') as THREE.BufferAttribute);
  expect(size.max.z - size.min.z).toBeGreaterThan(size.max.x - size.min.x);
  drive.geometry.computeBoundingBox();
  drive.getMatrixAt(0, matrix);
  expect(drive.geometry.boundingBox!.max.z + new THREE.Vector3().setFromMatrixPosition(matrix).z).toBeLessThan(6 * .31);
  object.traverse(child => expect(child.userData.componentId).toBe(base.id));
});

test.each([
  { width: .3, depth: .06, height: .04, rotation: 0 },
  { width: .3, depth: .06, height: .04, rotation: 90 },
  { width: .001, depth: 1, height: 1, rotation: 0 },
  { width: 1, depth: .001, height: .001, rotation: 90 },
])('roller details stay finite and inside the declared body at %o', dimensions => {
  const object = componentGeometry({ ...base, ...dimensions, kind: 'roller-conveyor', x: .5, y: .5, elevation: 0 }, identity, false, false, 60);
  const bounds = new THREE.Box3().setFromObject(object), size = bounds.getSize(new THREE.Vector3());
  const w = dimensions.width * 100, d = dimensions.depth * 60;
  expect(size.x).toBeCloseTo(dimensions.rotation === 0 ? w : d);
  expect(size.z).toBeCloseTo(dimensions.rotation === 0 ? d : w);
  expect(bounds.min.y).toBeGreaterThanOrEqual(1 - 1e-6);
  expect(bounds.max.y).toBeLessThanOrEqual(1 + dimensions.height * 30 + 1e-6);
  expect((object.getObjectByName('idler-rollers') as THREE.InstancedMesh).count).toBeLessThanOrEqual(48);
});

test('unconfigured roller sections do not invent a motor position or one full-section drive', () => {
  for (const rollerGroups of [undefined, []]) {
    const object = componentGeometry({ ...base, kind: 'roller-conveyor', rollerGroups }, identity, false, false);
    expect(object.getObjectByName('motor-rollers')).toBeUndefined();
    expect(object.getObjectByName('poly-v-couplings')).toBeUndefined();
    expect(object.getObjectByName('idler-rollers')).toBeInstanceOf(THREE.InstancedMesh);
  }
});

test.each(['roller-conveyor', 'roller-curve', 'roller-s-curve'] as const)('a single assigned roller in %s has no invented idlers or couplings', kind => {
  const object = componentGeometry({ ...base, kind, rollerGroups: [{ rollerCount: 1, motorRoller: 1 }] }, identity, false, false);
  expect((object.getObjectByName('motor-rollers') as THREE.InstancedMesh).count).toBe(1);
  expect(object.getObjectByName('idler-rollers')).toBeUndefined();
  expect(object.getObjectByName('poly-v-couplings')).toBeUndefined();
});

for (const kind of ['roller-curve', 'roller-s-curve'] as const) {
  test.each([{ width: .001, depth: 1 }, { width: 1, depth: .001 }])(`${kind} keeps extreme footprints finite (%o)`, dimensions => {
    const object = componentGeometry({ ...base, ...dimensions, kind, rotation: 0, x: .5, y: .5,
      rollerGroups: [{ rollerCount: 6, motorRoller: 1 }, { rollerCount: 11, motorRoller: null }] }, identity, false, false, 60);
    const size = new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3());
    expect(size.x).toBeCloseTo(dimensions.width * 100);
    expect(size.z).toBeCloseTo(dimensions.depth * 60);
    expect(Number.isFinite(size.y)).toBe(true);
  });
  test.each([0, 90, 180, 270])(`${kind} keeps its centered footprint, radial rollers and independent 6/11 drives at %i degrees`, rotation => {
    const object = componentGeometry({ ...base, kind, x: .5, y: .5, rotation, width: .2, depth: .1, height: .04,
      rollerGroups: [{ rollerCount: 6, motorRoller: 2 }, { rollerCount: 11, motorRoller: 8 }] }, identity, false, false, 60);
    const bounds = new THREE.Box3().setFromObject(object), size = bounds.getSize(new THREE.Vector3()), center = bounds.getCenter(new THREE.Vector3());
    expect(size.x).toBeCloseTo(rotation % 180 === 0 ? 20 : 6);
    expect(size.z).toBeCloseTo(rotation % 180 === 0 ? 6 : 20);
    expect(center.x).toBeCloseTo(0); expect(center.z).toBeCloseTo(0);
    const idlers = object.getObjectByName('idler-rollers') as THREE.InstancedMesh;
    expect(idlers.count).toBe(15);
    expect((object.getObjectByName('motor-rollers') as THREE.InstancedMesh).count).toBe(2);
    expect((object.getObjectByName('poly-v-couplings') as THREE.InstancedMesh).count).toBe(15 * 3);
    const first = new THREE.Matrix4(), last = new THREE.Matrix4();
    idlers.getMatrixAt(0, first); idlers.getMatrixAt(idlers.count - 1, last);
    const firstAxis = new THREE.Vector3(0, 0, 1).transformDirection(first), lastAxis = new THREE.Vector3(0, 0, 1).transformDirection(last);
    if (kind === 'roller-curve') expect(Math.abs(firstAxis.dot(lastAxis))).toBeLessThan(.95);
    else {
      const middle = new THREE.Matrix4(); idlers.getMatrixAt(7, middle);
      expect(Math.abs(firstAxis.dot(new THREE.Vector3(0, 0, 1).transformDirection(middle)))).toBeLessThan(.999);
    }
    object.traverse(child => expect(child.userData.componentId).toBe(base.id));
  });
}

test.each([identity, darkIdentity])('photoelectric optics face across an open gap with a thin dashed line', palette => {
  const object = componentGeometry({ ...base, kind: 'photoelectric-sensor', rotation: 0, x: .5, y: .5 }, palette, false, false);
  const emitter = object.getObjectByName('emitter')!, receiver = object.getObjectByName('receiver')!;
  const sourceLens = object.getObjectByName('emitter-lens')!, targetLens = object.getObjectByName('receiver-lens')!;
  expect(emitter.position.x).toBeLessThan(sourceLens.position.x);
  expect(receiver.position.x).toBeGreaterThan(targetLens.position.x);
  const beam = object.getObjectByName('optical-path') as THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial>;
  expect(beam).toBeInstanceOf(THREE.Line);
  expect(beam.material).toBeInstanceOf(THREE.LineDashedMaterial);
  expect(beam.material.linewidth).toBe(1);
  expect(beam.material.dashSize).toBeGreaterThan(beam.material.gapSize);
  expect(beam.geometry.getAttribute('lineDistance').getX(1)).toBeGreaterThan(0);
  expect(beam.material.color.getHexString()).toBe(new THREE.Color(palette.chartTeal).getHexString());
  object.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(0, 20, 0), new THREE.Vector3(0, -1, 0));
  expect(ray.intersectObject(object, true).filter(hit => hit.object instanceof THREE.Mesh)).toHaveLength(0);
});

test.each([0, 90, 180, 270])('a bend keeps its centered full footprint at %i degrees', rotation => {
  const object = componentGeometry({ ...base, kind: 'curve', x: .5, y: .5, width: .2, depth: .1, rotation }, identity, false, false, 60);
  const bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  expect(size.x).toBeCloseTo(rotation % 180 === 0 ? 20 : 6);
  expect(size.z).toBeCloseTo(rotation % 180 === 0 ? 6 : 20);
  expect(center.x).toBeCloseTo(0);
  expect(center.z).toBeCloseTo(0);
});

test('a bend provides a continuous curved surface and leaves the inside open', () => {
  const object = componentGeometry({ ...base, kind: 'curve', x: .5, y: .5, width: .1, depth: .1, rotation: 0 }, identity, false, false, 100);
  object.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  for (let degree = 1; degree < 90; degree++) {
    const angle = degree * Math.PI / 180;
    ray.ray.origin.set(-5 + 7.5 * Math.cos(angle), 20, 5 - 7.5 * Math.sin(angle));
    expect(ray.intersectObject(object, true).length).toBeGreaterThan(0);
  }
  ray.ray.origin.set(-4, 20, 4);
  expect(ray.intersectObject(object, true)).toHaveLength(0);
});

test.each([0, 90, 180, 270])('an S bend keeps its centered full footprint at %i degrees', rotation => {
  const object = componentGeometry({ ...base, kind: 's-curve', x: .5, y: .5, width: .2, depth: .1, rotation }, identity, false, false, 60);
  const bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  expect(size.x).toBeCloseTo(rotation % 180 === 0 ? 20 : 6);
  expect(size.z).toBeCloseTo(rotation % 180 === 0 ? 6 : 20);
  expect(center.x).toBeCloseTo(0);
  expect(center.z).toBeCloseTo(0);
});

test('an S bend connects offset ends with a continuous surface and horizontal end tangents', () => {
  const object = componentGeometry({ ...base, kind: 's-curve', x: .5, y: .5, width: .1, depth: .1, rotation: 0 }, identity, false, false, 100);
  object.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  for (let step = 1; step < 100; step++) {
    const t = step / 100;
    const transition = 3 * t * t - 2 * t * t * t;
    ray.ray.origin.set(-5 + 10 * t, 20, 3 - 6 * transition);
    expect(ray.intersectObject(object, true).length).toBeGreaterThan(0);
  }
  for (const [x, z] of [[-4.9, 3], [4.9, -3]]) {
    ray.ray.origin.set(x, 20, z);
    expect(ray.intersectObject(object, true).length).toBeGreaterThan(0);
  }
  for (const [x, z] of [[-4.9, -3], [4.9, 3]]) {
    ray.ray.origin.set(x, 20, z);
    expect(ray.intersectObject(object, true)).toHaveLength(0);
  }
});

test('large schematic references have a bounded GPU texture without mipmap copies', () => {
  const drawImage = jest.fn();
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D);
  const image = document.createElement('img');
  image.width = 8192;
  image.height = 4096;
  const texture = new THREE.Texture(image);
  boundReferenceTexture(texture, 2048);
  expect(texture.image.width).toBe(2048);
  expect(texture.image.height).toBe(1024);
  expect(texture.generateMipmaps).toBe(false);
  expect(texture.minFilter).toBe(THREE.LinearFilter);
  expect(drawImage).toHaveBeenCalledWith(image, 0, 0, 2048, 1024);
  jest.restoreAllMocks();
});

test.each([0.001, 0.01, 0.05])('narrow corner conveyors keep decorations within their deck footprint at depth %f', depth => {
  const object = componentGeometry({ ...base, x: .5, y: .5, rotation: 0, width: .08, depth }, identity, false, false, 100);
  const size = new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3());
  expect(size.x).toBeCloseTo(8);
  expect(size.z).toBeLessThanOrEqual(depth * 100 * 1.081);
});
test('motor and photoelectric templates have separate solid geometry and selectable identities', () => {
  const motor = componentGeometry({...base, kind:'motor', id:'motor'}, identity, false, false);
  const sensor = componentGeometry({...base, kind:'photoelectric-sensor', id:'photoeye'}, identity, false, false);
  expect(motor.children.length).toBeGreaterThan(5); expect(sensor.children.length).toBeGreaterThan(3);
  motor.traverse(child => expect(child.userData.componentId).toBe('motor'));
  sensor.traverse(child => expect(child.userData.componentId).toBe('photoeye'));
  expect(motor.children.map(child=>child.type)).not.toEqual(sensor.children.map(child=>child.type));
});

test('a vertical thumbnail conveyor keeps its source-image endpoints when tile and reference aspects differ', () => {
  const part = {...base, width:.3, depth:.02}, tileWidth=8.18, tileDepth=7.79, aspect=1759/937;
  const matrix=thumbnailMatrix(part,tileWidth,tileDepth,aspect);
  const first=new THREE.Vector3(-.5,0,0).applyMatrix4(matrix),last=new THREE.Vector3(.5,0,0).applyMatrix4(matrix);
  expect(first.x).toBeCloseTo((part.x-.5)*tileWidth,12);
  expect(last.x).toBeCloseTo(first.x,12);
  expect(last.z-first.z).toBeCloseTo(part.width*aspect*tileDepth,12);
  expect((first.z+last.z)/2).toBeCloseTo((part.y-.5)*tileDepth,12);
});

test('diagonal thumbnail corners follow rotated source geometry before anisotropic tile scaling', () => {
  const part={...base, rotation:45, elevation:.2},tileWidth=9,tileDepth=7,aspect=1.88;
  const matrix=thumbnailMatrix(part,tileWidth,tileDepth,aspect),angle=Math.PI/4,sourceDepth=100/aspect;
  for(const point of [new THREE.Vector3(-.5,-.5,-.5),new THREE.Vector3(.5,.5,.5),new THREE.Vector3(.5,-.5,-.5)]) {
    const result=point.clone().applyMatrix4(matrix);
    const x=point.x*part.width*100,z=point.z*part.depth*sourceDepth;
    const expectedX=((part.x-.5)*100+Math.cos(angle)*x-Math.sin(angle)*z)*tileWidth/100;
    const expectedZ=((part.y-.5)*sourceDepth+Math.sin(angle)*x+Math.cos(angle)*z)*tileDepth/sourceDepth;
    const expectedY=(part.elevation*30+part.height*15+1+point.y*part.height*30)*Math.min(tileWidth/100,tileDepth/sourceDepth);
    expect(result.x).toBeCloseTo(expectedX,12);expect(result.z).toBeCloseTo(expectedZ,12);expect(result.y).toBeCloseTo(expectedY,12);
  }
});

test.each([['light',identity],['dark',darkIdentity]] as const)('photoelectric identity uses the shared teal accent in %s with independent evidence and selection overrides', (_name,palette) => {
  expect(componentColor('photoelectric-sensor',palette)).toBe(palette.chartTeal);
  expect(componentColor('sensor',palette)).toBe(palette.primary);
  expect(componentColor('scanner',palette)).toBe(palette.primary);
  expect(componentColor('motor',palette)).toBe(palette.chartDuration);
  expect(palette.chartTeal).not.toBe(palette.primary);
  expect(palette.chartTeal).not.toBe(palette.errorInk);
  expect(palette.chartTeal).not.toBe(palette.focus);
  for(const [attention,selected,expected] of [[false,false,palette.chartTeal],[true,false,palette.errorInk],[false,true,palette.focus],[true,true,palette.focus]] as const) {
    const object=componentGeometry({...base,kind:'photoelectric-sensor'},palette,attention,selected);
    const body=object.children.find(child=>child instanceof THREE.Mesh) as THREE.Mesh;
    expect((body.material as THREE.MeshStandardMaterial).color.getHexString()).toBe(new THREE.Color(expected).getHexString());
    const beam=object.getObjectByName('optical-path') as THREE.Line<THREE.BufferGeometry,THREE.LineDashedMaterial>;
    expect(beam.material.color.getHexString()).toBe(new THREE.Color(expected).getHexString());
    expect(beam.material.userData.selectionBaseColor).toBe(attention ? palette.errorInk : palette.chartTeal);
  }
});

test.each([{width:.4,depth:.001},{width:.001,depth:.2}])('narrow conveyor rails and supports stay proportional inside the belt footprint (%o)', dimensions => {
  const component={...base,...dimensions,x:.5,y:.5,rotation:0},depthScale=60;
  const object=componentGeometry(component,identity,false,false,depthScale),w=component.width*100,d=component.depth*depthScale;
  object.updateMatrixWorld(true);
  const solids=object.children.filter(child=>child instanceof THREE.Mesh) as THREE.Mesh[];
  expect(solids).toHaveLength(7);
  for(const mesh of solids) {
    const bounds=new THREE.Box3().setFromObject(mesh);
    expect(bounds.min.x).toBeGreaterThanOrEqual(-w/2-1e-8);expect(bounds.max.x).toBeLessThanOrEqual(w/2+1e-8);
    expect(bounds.min.z).toBeGreaterThanOrEqual(-d/2-1e-8);expect(bounds.max.z).toBeLessThanOrEqual(d/2+1e-8);
  }
  for(const rail of solids.slice(1,3))
    expect((rail.geometry as THREE.BoxGeometry).parameters.depth).toBeCloseTo(Math.min(w,d)*.06,12);
  for(const support of solids.slice(3)) {
    expect((support.geometry as THREE.BoxGeometry).parameters.width).toBeLessThanOrEqual(Math.min(w,d)*.12);
    expect((support.geometry as THREE.BoxGeometry).parameters.depth).toBeLessThanOrEqual(Math.min(w,d)*.12);
  }
});
