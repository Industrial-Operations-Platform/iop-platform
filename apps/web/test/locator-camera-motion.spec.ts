import { PerspectiveCamera, Spherical, Vector3 } from 'three';
import { panCamera, tiltCamera } from '../src/features/asset-locator/adapters/three/camera-motion';

test.each([[80, 95, 105], [0, 140, .01], [0, -140, .01]])('screen-relative panning preserves orbit and distance from %j', (...position) => {
  const camera = new PerspectiveCamera(45), target = new Vector3(12, 4, -8);
  camera.position.set(...position as [number, number, number]); camera.lookAt(target); camera.updateMatrixWorld();
  const offset = camera.position.clone().sub(target), start = target.clone();
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  panCamera(camera, target, 1, 0);
  expect(target.clone().sub(start).normalize().dot(right)).toBeCloseTo(1);
  expect(camera.position.clone().sub(target).distanceTo(offset)).toBeLessThan(1e-10);
  panCamera(camera, target, -1, 0);
  expect(target.distanceTo(start)).toBeLessThan(1e-10);
  panCamera(camera, target, 0, 1);
  expect(target.clone().sub(start).normalize().dot(up)).toBeCloseTo(1);
  expect(camera.position.clone().sub(target).distanceTo(offset)).toBeLessThan(1e-10);
});

test('vertical orbit keeps the target and radius, reverses normally and remains finite at both poles', () => {
  const camera = new PerspectiveCamera(), target = new Vector3(10, 2, 15);
  camera.position.set(80, 95, 105);
  const initial = camera.position.clone(), distance = initial.distanceTo(target), fixedTarget = target.clone();
  tiltCamera(camera, target, .15); expect(camera.position.y).toBeGreaterThan(initial.y);
  expect(camera.position.distanceTo(target)).toBeCloseTo(distance);
  tiltCamera(camera, target, -.15); expect(camera.position.distanceTo(initial)).toBeLessThan(1e-10);
  for (const delta of [100, -100]) {
    tiltCamera(camera, target, delta);
    const orbit = new Spherical().setFromVector3(camera.position.clone().sub(target));
    expect(orbit.phi).toBeGreaterThan(0); expect(orbit.phi).toBeLessThan(Math.PI);
    expect(orbit.radius).toBeCloseTo(distance); expect(target).toEqual(fixedTarget);
  }
});
