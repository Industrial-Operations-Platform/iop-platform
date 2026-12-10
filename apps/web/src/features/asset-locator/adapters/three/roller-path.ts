import * as THREE from 'three';
import { circularCurveGeometry } from '../../domain/circular-curve';
import type { CircularCurve, RollerKind } from '../../domain/models';

export function rollerPath(kind: RollerKind, width: number, depth: number) {
  const curved = kind !== 'roller-conveyor';
  const band = curved ? Math.min(width, depth) * (kind === 'roller-curve' ? .5 : .4) : depth;
  const curve: THREE.Curve<THREE.Vector2> = kind === 'roller-curve'
    ? new THREE.EllipseCurve(-width / 2, -depth / 2, width - band / 2, depth - band / 2, 0, Math.PI / 2, false, 0)
    : kind === 'roller-s-curve'
      ? new THREE.CubicBezierCurve(new THREE.Vector2(-width / 2, -(depth - band) / 2), new THREE.Vector2(-width / 6, -(depth - band) / 2), new THREE.Vector2(width / 6, (depth - band) / 2), new THREE.Vector2(width / 2, (depth - band) / 2))
      : new THREE.LineCurve(new THREE.Vector2(-width / 2, 0), new THREE.Vector2(width / 2, 0));
  return { curved, closed: false, band, length: curve.getLength(), station(t: number) {
    const point = curve.getPointAt(t), tangent = curve.getTangentAt(t);
    return { center: new THREE.Vector3(point.x, 0, -point.y), cross: new THREE.Vector3(tangent.y, 0, tangent.x).normalize() };
  } };
}
export type RollerPath = ReturnType<typeof rollerPath>;
export function circularRollerPath(profile: CircularCurve): RollerPath {
  const geometry = circularCurveGeometry(profile);
  return { curved: true, closed: profile.angle === 360, band: profile.rollerLength * 1.1, length: geometry.length, station(t: number) {
    const point = geometry.station(t);
    return { center: new THREE.Vector3(point.x, 0, point.z), cross: new THREE.Vector3(point.radialX, 0, point.radialZ) };
  } };
}

export function addRollerRails(group: THREE.Group, path: RollerPath, width: number, height: number, thickness: number, material: THREE.Material): void {
  for (const side of [-1, 1]) {
    let geometry: THREE.BufferGeometry;
    if (path.curved) {
      const points = Array.from({ length: path.closed ? 64 : 65 }, (_, index) => {
        const { center, cross } = path.station(index / 64);
        return center.addScaledVector(cross, side * (path.band - thickness) / 2);
      });
      geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, path.closed), 96, thickness / 2, 4, path.closed);
      geometry.scale(1, height * .7 / thickness, 1);
    } else geometry = new THREE.BoxGeometry(width, height * .7, thickness);
    const rail = new THREE.Mesh(geometry, material);
    rail.name = 'roller-rail';
    rail.position.set(0, -height * .15, path.curved ? 0 : side * (path.band - thickness) / 2);
    group.add(rail);
  }
}

/** Curved details stay centered inside the configured schematic footprint. */
export function fitRollerFootprint(group: THREE.Group, width: number, depth: number): void {
  const bounds = new THREE.Box3().setFromObject(group), size = bounds.getSize(new THREE.Vector3()), center = bounds.getCenter(new THREE.Vector3());
  group.scale.set(width / size.x, 1, depth / size.z);
  group.position.set(-center.x * group.scale.x, 0, -center.z * group.scale.z);
}
