import { PerspectiveCamera, Spherical, Vector3 } from 'three';

/** Move in screen coordinates without changing the viewing angle or zoom. */
export function panCamera(camera: PerspectiveCamera, target: Vector3, horizontal: number, vertical: number) {
  camera.updateMatrixWorld();
  const step = camera.position.distanceTo(target) * Math.tan(camera.fov * Math.PI / 360) * .15;
  const offset = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(horizontal * step)
    .addScaledVector(new Vector3().setFromMatrixColumn(camera.matrixWorld, 1), vertical * step);
  camera.position.add(offset); target.add(offset);
}

/** Orbit above/below the target while avoiding the camera's polar singularities. */
export function tiltCamera(camera: PerspectiveCamera, target: Vector3, delta: number) {
  const orbit = new Spherical().setFromVector3(camera.position.clone().sub(target));
  orbit.phi = Math.max(.01, Math.min(Math.PI - .01, orbit.phi - delta));
  camera.position.copy(target).add(new Vector3().setFromSpherical(orbit));
}
