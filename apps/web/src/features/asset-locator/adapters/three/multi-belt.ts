import * as THREE from 'three';
import { beltOffsets } from '../../domain/multi-belt';

/** Parallel continuous loops, with instanced belts and a shared schematic frame. */
export function addMultiBeltConveyor(group: THREE.Group, length: number, depth: number, height: number,
  count: number, individualWidth: number, beltMaterial: THREE.Material, frameMaterial: THREE.Material, supportHeight: number): void {
  // Invalid unsaved footprint edits must not draw belts outside their module.
  const width = Math.min(individualWidth, depth / count), radius = Math.min(height * .18, length * .1);
  const left = -length / 2 + radius, right = length / 2 - radius, inner = radius * .78;
  const shape = new THREE.Shape();
  shape.moveTo(left, radius); shape.lineTo(right, radius);
  shape.absarc(right, 0, radius, Math.PI / 2, -Math.PI / 2, true);
  shape.lineTo(left, -radius); shape.absarc(left, 0, radius, -Math.PI / 2, -3 * Math.PI / 2, true); shape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(left, inner); hole.absarc(left, 0, inner, Math.PI / 2, 3 * Math.PI / 2, false);
  hole.lineTo(right, -inner); hole.absarc(right, 0, inner, -Math.PI / 2, Math.PI / 2, false); hole.closePath();
  shape.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 12 });
  geometry.translate(0, height / 2 - radius, -width / 2);
  const belts = new THREE.InstancedMesh(geometry, beltMaterial, count), matrix = new THREE.Matrix4();
  belts.name = 'parallel-belts';
  beltOffsets({ count, width }, depth).forEach((offset, index) => belts.setMatrixAt(index, matrix.makeTranslation(0, 0, offset)));
  belts.instanceMatrix.needsUpdate = true; belts.computeBoundingSphere(); group.add(belts);
  const rail = Math.min(depth * .06, length * .05);
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, name: string) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMaterial);
    mesh.name = name; mesh.position.set(x, y, z); group.add(mesh);
  };
  for (const side of [-1, 1]) {
    box(length * .96, height * .45, rail, 0, -height * .275, side * (depth - rail) / 2, 'multi-belt-side-frame');
    box(rail, height * .4, depth, side * length * .32, -height * .3, 0, 'multi-belt-cross-frame');
  }
  if (supportHeight > 0) {
    const supports = new THREE.InstancedMesh(new THREE.BoxGeometry(rail, supportHeight, rail), frameMaterial, 4);
    supports.name = 'multi-belt-supports'; let index = 0;
    for (const x of [-length * .32, length * .32]) for (const z of [-depth * .38, depth * .38])
      supports.setMatrixAt(index++, matrix.makeTranslation(x, -height / 2 - supportHeight / 2, z));
    supports.instanceMatrix.needsUpdate = true; supports.computeBoundingSphere(); group.add(supports);
  }
}
