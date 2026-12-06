import * as THREE from 'three';
import type { Identity } from '../../../../design/identity';
import type { ComponentActivity, EquipmentHeat, HeatMeasure } from '../../application/equipment-heat';

/** Independent measures share an anchor, with one selected-set scale per measure. */
export function addEquipmentMetrics(object: THREE.Group, activity: ComponentActivity | undefined,
  maximum: EquipmentHeat['maximum'], metric: HeatMeasure, palette: Identity): void {
  if (!activity) return;
  const bounds = new THREE.Box3().setFromObject(object);
  const anchor = new THREE.Group();
  anchor.name = 'analytical-metrics';
  // Bounds are in world coordinates; the anchor belongs to the component's local frame.
  anchor.position.y = bounds.max.y - object.position.y + .25;
  const baseline = new THREE.Mesh(new THREE.RingGeometry(.8, 1.25, 40),
    new THREE.MeshBasicMaterial({ color: palette.line, side: THREE.DoubleSide }));
  baseline.rotation.x = -Math.PI / 2;
  baseline.name = 'analytical-heat-marker';
  baseline.material.userData.selectionBaseColor = palette.line;
  anchor.add(baseline);
  for (const [index, key] of (['frequency', 'seconds'] as const).entries()) {
    if (metric !== 'both' && metric !== key) continue;
    const color = key === 'frequency' ? palette.locatorFrequency : palette.locatorDuration;
    const ratio = maximum[key] > 0 ? Math.max(0, Math.min(1, activity[key] / maximum[key])) : 0;
    if (ratio === 0) continue;
    const material = new THREE.MeshBasicMaterial({ color });
    const height = ratio * 5;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.45, height, .45), material);
    bar.name = `analytical-${key}-bar`;
    bar.position.set(1.6 + index * .65, height / 2, 0);
    anchor.add(bar);
    const arc = new THREE.Mesh(new THREE.RingGeometry(.8 + index * .25, 1 + index * .25, 40, 1, 0, Math.PI * 2 * ratio),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    arc.name = `analytical-${key}-arc`;
    arc.rotation.x = -Math.PI / 2;
    arc.position.y = .02;
    anchor.add(arc);
  }
  anchor.traverse(child => { child.userData.componentId = object.userData.componentId; });
  object.add(anchor);
}

/** A visible outline supplements the body color, including thin paired photoeyes. */
export function addSelectionOutline(object: THREE.Group, palette: Identity, selected: boolean): void {
  const bounds = new THREE.Box3().setFromObject(object), size = bounds.getSize(new THREE.Vector3());
  const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(
    size.x, size.y, size.z)),
  new THREE.LineBasicMaterial({ color: palette.focus, depthTest: false }));
  outline.position.copy(bounds.getCenter(new THREE.Vector3()));
  outline.name = 'selected-component-outline';
  outline.userData.selectionOutline = true;
  outline.visible = selected;
  outline.raycast = () => {};
  outline.renderOrder = 2;
  object.add(outline);
}

export function selectComponentObject(object: THREE.Group, selected: boolean, palette: Identity): void {
  object.traverse(child => {
    if (child.userData.selectionOutline) child.visible = selected;
    const mesh = child as THREE.Mesh;
    if (!mesh.material) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const base = material.userData.selectionBaseColor;
      if (typeof base === 'string') (material as THREE.MeshBasicMaterial).color.set(selected ? palette.focus : base);
    }
  });
}
