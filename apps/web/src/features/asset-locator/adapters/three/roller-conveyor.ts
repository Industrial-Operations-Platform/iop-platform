import * as THREE from 'three';
import type { Identity } from '../../../../design/identity';
import type { RollerGroup } from '../../domain/models';
import { rollerLayout } from '../../application/roller-groups';

/** Only explicit drive groups establish couplings and motor positions. */
export function addRollerConveyor(group: THREE.Group, w: number, d: number, h: number, motor: THREE.MeshStandardMaterial, palette: Identity, groups: readonly RollerGroup[] = []): void {
  const layout = rollerLayout(groups);
  const count = layout.count || Math.max(3, Math.min(48, Math.round(w / (d * .22))));
  const pitch = w / count, radius = Math.min(h * .44, pitch * .36, d * .12);
  const axisY = h / 2 - radius, rail = Math.min(w, d) * .06;
  const steelColor = new THREE.Color(palette.muted).lerp(new THREE.Color(palette.onPrimary), .6);
  const steel = new THREE.MeshStandardMaterial({ color: steelColor, metalness: .65, roughness: .35 });
  const frame = motor;
  const rubber = new THREE.MeshStandardMaterial({ color: palette.overlay, roughness: .95 });
  const cylinder = (r: number, length: number) => new THREE.CylinderGeometry(r, r, length, 20).rotateX(Math.PI / 2);
  const rollerGeometry = cylinder(radius, d * .64);
  const drive = new THREE.InstancedMesh(rollerGeometry, motor, layout.motorIndexes.length);
  drive.name = 'motor-rollers';
  const idlers = new THREE.InstancedMesh(rollerGeometry, steel, count - layout.motorIndexes.length);
  idlers.name = 'idler-rollers';
  const shafts = new THREE.InstancedMesh(cylinder(radius * .28, d * .92), frame, count);
  shafts.name = 'roller-shafts';
  const pulleys = new THREE.InstancedMesh(cylinder(radius * .6, d * .05), frame, count * 2);
  pulleys.name = 'poly-v-pulleys';
  const powered = new Set(layout.motorIndexes), matrix = new THREE.Matrix4();
  let idlerIndex = 0, driveIndex = 0;
  for (let index = 0; index < count; index++) {
    const x = -w / 2 + pitch * (index + .5);
    matrix.makeTranslation(x, axisY, -d * .1);
    if (powered.has(index)) drive.setMatrixAt(driveIndex++, matrix);
    else idlers.setMatrixAt(idlerIndex++, matrix);
    shafts.setMatrixAt(index, matrix.makeTranslation(x, axisY, 0));
    for (let lane = 0; lane < 2; lane++)
      pulleys.setMatrixAt(index * 2 + lane, matrix.makeTranslation(x, axisY, d * (.33 + lane * .06)));
  }
  if (drive.count) group.add(drive);
  group.add(idlers, shafts, pulleys);
  for (const z of [-(d - rail) / 2, (d - rail) / 2]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(w, h * .7, rail), frame);
    side.position.set(0, -h * .15, z);
    group.add(side);
  }
  // Three narrow ribs follow each closed pulley loop; neighboring pairs alternate lanes.
  const pulleyRadius = radius * .72, thickness = radius * .13, ribDepth = d * .009;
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
    for (let rib = 0; rib < 3; rib++)
      belts.setMatrixAt(connection * 3 + rib, matrix.makeTranslation(-w / 2 + pitch * (index + 1), axisY, d * (.31 + (index % 2) * .06 + rib * .012)));
  }
  if (belts.count) group.add(belts);
}
