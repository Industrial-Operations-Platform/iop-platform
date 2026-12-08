import * as THREE from 'three';
import type { Identity } from '../../../../design/identity';
import { fitRollerFootprint } from './roller-path';

/** Schematic 45-degree belt-driven curve; no manufacturer dimensions are implied. */
export function addTaperedRollerCurve(group: THREE.Group, width: number, depth: number, height: number,
  count: number, frame: THREE.MeshStandardMaterial, palette: Identity): void {
  const rack = new THREE.Group(), band = Math.min(width, depth) * .55;
  const inner = band * 1.2, outer = inner + band, angle = Math.PI / 4;
  const pitch = inner * angle / count;
  const outerRadius = Math.min(height * .42, pitch * .68), innerRadius = outerRadius * inner / outer;
  const length = band * .9, middleRadius = (innerRadius + outerRadius) / 2;
  const steel = new THREE.MeshStandardMaterial({ color: new THREE.Color(palette.muted).lerp(new THREE.Color(palette.onPrimary), .6), metalness: .65, roughness: .35 });
  const rubber = new THREE.MeshStandardMaterial({ color: palette.overlay, roughness: .95 });
  const rollers = new THREE.InstancedMesh(new THREE.CylinderGeometry(outerRadius, innerRadius, length, 24), steel, count);
  rollers.name = 'tapered-rollers';
  const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), unit = new THREE.Vector3(1, 1, 1);
  for (let index = 0; index < count; index++) {
    const theta = angle * (index + .5) / count;
    const radial = new THREE.Vector3(Math.cos(theta), -(outerRadius - innerRadius) / length, Math.sin(theta)).normalize();
    rotation.setFromUnitVectors(new THREE.Vector3(0, 1, 0), radial);
    const center = new THREE.Vector3(Math.cos(theta) * (inner + band / 2), height / 2 - middleRadius, Math.sin(theta) * (inner + band / 2));
    rollers.setMatrixAt(index, matrix.compose(center, rotation, unit));
  }
  rack.add(rollers);
  const ribbon = (radius: number, thickness: number, bodyHeight: number, y: number, name: string, material: THREE.Material) => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, radius + thickness / 2, 0, angle, false);
    shape.lineTo((radius - thickness / 2) * Math.cos(angle), (radius - thickness / 2) * Math.sin(angle));
    shape.absarc(0, 0, radius - thickness / 2, angle, 0, true); shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: bodyHeight, bevelEnabled: false, curveSegments: 48 });
    geometry.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, material); mesh.position.y = y; mesh.name = name; rack.add(mesh);
  };
  const railWidth = band * .045;
  ribbon(inner, railWidth, height * .7, height * .2, 'inner-curve-rail', frame);
  ribbon(outer, railWidth, height * .7, height * .2, 'outer-curve-rail', frame);
  // Continuous carrying and return runs under the inner roller ends.
  const beltRadius = inner + band * .12, beltWidth = band * .09;
  const beltTop = height / 2 - middleRadius - innerRadius;
  ribbon(beltRadius, beltWidth, height * .035, beltTop, 'underside-drive-belt', rubber);
  ribbon(beltRadius, beltWidth, height * .035, -height * .44, 'underside-belt-return', rubber);
  for (const theta of [0, angle]) {
    const drumHeight = Math.max(height * .025, (beltTop + height * .44) / 2);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(drumHeight, drumHeight, beltWidth, 20), rubber);
    drum.name = 'drive-belt-end-drum';
    drum.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(theta), 0, Math.sin(theta)));
    drum.position.set(beltRadius * Math.cos(theta), (beltTop - height * .44) / 2, beltRadius * Math.sin(theta)); rack.add(drum);
  }
  fitRollerFootprint(rack, width, depth); group.add(rack);
}
