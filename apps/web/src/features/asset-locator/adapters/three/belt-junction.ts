import * as THREE from 'three';
import { junctionStrips, type JunctionLayout } from '../../domain/belt-junction';

export function addBeltJunction(group: THREE.Group, length: number, depth: number, height: number,
  layout: JunctionLayout, belt: THREE.Material, frame: THREE.Material, supportHeight: number): void {
  const strips = junctionStrips(length, depth, layout);
  const slab = (corners: [number, number][], thickness: number, y: number, material: THREE.Material, name: string) => {
    const shape = new THREE.Shape(corners.map(([x, z]) => new THREE.Vector2(x, -z)));
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }), material);
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = y; mesh.name = name; group.add(mesh);
  };
  // Independent solid strips share exact boundaries. Seams show separate belts without open gaps.
  const thickness = height * .14;
  const seamMaterial = new THREE.LineBasicMaterial({ color: (frame as THREE.MeshStandardMaterial).color });
  strips.forEach((corners, index) => {
    slab(corners, thickness, height / 2 - thickness, belt, 'junction-belt');
    slab(corners, thickness, -height / 2, belt, 'junction-return-belt');
    // Join carrying and return runs around the straight entry and oblique nose.
    for (const [a, b] of [[corners[0], corners[3]], [corners[1], corners[2]]]) {
      const inset = Math.min(thickness, length * .02) * (a === corners[0] ? 1 : -1);
      slab([a, b, [b[0] + inset, b[1]], [a[0] + inset, a[1]]], height - 2 * thickness,
        -height / 2 + thickness, belt, 'junction-belt-wrap');
    }
    if (index > 0) {
      const seam = new THREE.Line(new THREE.BufferGeometry().setFromPoints(corners.slice(0, 2).map(([x, z]) => new THREE.Vector3(x, height / 2 + height * .001, z))), seamMaterial);
      seam.name = 'junction-belt-seam'; group.add(seam);
    }
  });
  const outline = [strips[0][0], strips[0][1], strips.at(-1)![2], strips.at(-1)![3]];
  slab(outline, height * .65, -height * .36, frame, 'junction-frame');
  if (supportHeight > 0) {
    const rail = Math.min(length, depth) * .02;
    for (const fraction of [.2, .65]) for (const z of [-depth * .38, depth * .38]) {
      const edge = strips[Math.min(layout.count - 1, Math.floor((z / depth + .5) * layout.count))];
      const end = Math.min(edge[1][0], edge[2][0]);
      const x = -length / 2 + (end + length / 2) * fraction;
      const support = new THREE.Mesh(new THREE.BoxGeometry(rail, supportHeight, rail), frame);
      support.position.set(x, -height / 2 - supportHeight / 2, z); support.name = 'junction-support'; group.add(support);
    }
  }
}
