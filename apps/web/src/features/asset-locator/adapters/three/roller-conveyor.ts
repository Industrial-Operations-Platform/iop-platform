import * as THREE from 'three';
import type { Identity } from '../../../../design/identity';
import type { CircularCurve, RollerGroup, RollerKind } from '../../domain/models';
import { circularMinimumCount } from '../../domain/circular-curve';
import { displayedRollerCount } from '../../domain/roller-spacing';
import { rollerLayout } from '../../application/roller-groups';
import { rollerPath, circularRollerPath, addRollerRails, fitRollerFootprint } from './roller-path';

/** Only explicit drive groups establish couplings and motor positions. */
export function addRollerConveyor(group: THREE.Group, w: number, d: number, h: number, motor: THREE.MeshStandardMaterial, palette: Identity, groups: readonly RollerGroup[] = [], kind: RollerKind = 'roller-conveyor', dimensions?: { diameter: number; length: number }, circular?: CircularCurve): void {
  const path = circular ? circularRollerPath(circular) : rollerPath(kind, w, d), band = path.band, rack = path.curved ? new THREE.Group() : group;
  const layout = rollerLayout(groups);
  const count = Math.max(circular ? circularMinimumCount(circular) : 1, displayedRollerCount(groups, path.length, band, dimensions?.diameter));
  const pitch = path.length / count, radius = dimensions ? dimensions.diameter / 2 : Math.min(h * .44, pitch * .36, band * .12);
  const axisY = h / 2 - radius, rail = Math.min(w, band) * .06;
  const steelColor = new THREE.Color(palette.muted).lerp(new THREE.Color(palette.onPrimary), .6);
  const steel = new THREE.MeshStandardMaterial({ color: steelColor, metalness: .65, roughness: .35 });
  const frame = motor;
  const rubber = new THREE.MeshStandardMaterial({ color: palette.overlay, roughness: .95 });
  const cylinder = (r: number, length: number) => new THREE.CylinderGeometry(r, r, length, 20).rotateX(Math.PI / 2);
  const rollerGeometry = cylinder(radius, dimensions?.length ?? band * .64);
  const drive = new THREE.InstancedMesh(rollerGeometry, motor, layout.motorIndexes.length);
  drive.name = 'motor-rollers';
  const idlers = new THREE.InstancedMesh(rollerGeometry, steel, count - layout.motorIndexes.length);
  idlers.name = 'idler-rollers';
  const shafts = new THREE.InstancedMesh(cylinder(radius * .28, band * .92), frame, count);
  shafts.name = 'roller-shafts';
  const pulleys = new THREE.InstancedMesh(cylinder(radius * .6, band * .05), frame, count * 2);
  pulleys.name = 'poly-v-pulleys';
  const powered = new Set(layout.motorIndexes), matrix = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0), unit = new THREE.Vector3(1, 1, 1), rotation = new THREE.Quaternion();
  const stations = Array.from({ length: count }, (_, index) => path.station((index + .5) / count));
  const at = (index: number, transverse: number) => stations[index].center.clone().addScaledVector(stations[index].cross, transverse).setY(axisY);
  let idlerIndex = 0, driveIndex = 0;
  for (let index = 0; index < count; index++) {
    const cross = stations[index].cross;
    rotation.setFromAxisAngle(up, Math.atan2(cross.x, cross.z));
    matrix.compose(at(index, dimensions ? 0 : -band * .1), rotation, unit);
    if (powered.has(index)) drive.setMatrixAt(driveIndex++, matrix);
    else idlers.setMatrixAt(idlerIndex++, matrix);
    shafts.setMatrixAt(index, matrix.compose(at(index, 0), rotation, unit));
    for (let lane = 0; lane < 2; lane++)
      pulleys.setMatrixAt(index * 2 + lane, matrix.compose(at(index, band * (.33 + lane * .06)), rotation, unit));
  }
  if (drive.count) rack.add(drive);
  if (idlers.count) rack.add(idlers);
  rack.add(shafts, pulleys);
  addRollerRails(rack, path, w, h, rail, frame);
  // Three narrow ribs follow each closed pulley loop; neighboring pairs alternate lanes.
  const pulleyRadius = radius * .72, thickness = radius * .13, ribDepth = band * .009;
  const loop = new THREE.Shape();
  const capsule = (path: THREE.Path, r: number) => {
    path.moveTo(-pitch / 2, -r);
    path.lineTo(pitch / 2, -r);
    path.absarc(pitch / 2, 0, r, -Math.PI / 2, Math.PI / 2, false);
    path.lineTo(-pitch / 2, r);
    path.absarc(-pitch / 2, 0, r, Math.PI / 2, Math.PI * 1.5, false);
    path.closePath();
  };
  capsule(loop, pulleyRadius);
  const hole = new THREE.Path();
  capsule(hole, pulleyRadius - thickness);
  loop.holes.push(hole);
  const belts = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(loop, { depth: ribDepth, bevelEnabled: false, curveSegments: 12 }), rubber, layout.connections.length * 3);
  belts.name = 'poly-v-couplings';
  for (const [connection, index] of layout.connections.entries()) {
    for (let rib = 0; rib < 3; rib++) {
      const offset = band * (.31 + (index % 2) * .06 + rib * .012);
      const first = at(index, offset), last = at(index + 1, offset), direction = last.clone().sub(first);
      rotation.setFromAxisAngle(up, -Math.atan2(direction.z, direction.x));
      belts.setMatrixAt(connection * 3 + rib, matrix.compose(first.add(last).multiplyScalar(.5), rotation, new THREE.Vector3(direction.length() / pitch, 1, 1)));
    }
  }
  if (belts.count) rack.add(belts);
  if (path.curved) { if (!dimensions) fitRollerFootprint(rack, w, d); group.add(rack); }
}
