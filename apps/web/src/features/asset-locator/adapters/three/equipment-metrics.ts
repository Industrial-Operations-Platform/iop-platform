import * as THREE from 'three';
import type { Identity } from '../../../../design/identity';
import type { ComponentActivity, EquipmentHeat, HeatMeasure } from '../../application/equipment-heat';

/** Progress is proportional to the exact value and independent of display units. */
export function metricRingProgress(value: number, maximum: number): number {
  if (!Number.isFinite(value) || value <= 0 || !Number.isFinite(maximum) || maximum <= 0) return 0;
  return Math.min(1, value / maximum);
}

/** Flat concentric arcs share an anchor and one selected-set maximum per measure. */
export function addEquipmentMetrics(object: THREE.Group, activity: ComponentActivity | undefined,
  maximum: EquipmentHeat['maximum'], metric: HeatMeasure, palette: Identity, registeredTracks = false): void {
  if (!activity && !(registeredTracks && metric === 'both')) return;
  const bounds = new THREE.Box3().setFromObject(object);
  const anchor = new THREE.Group();
  anchor.name = 'analytical-metrics';
  // Bounds are in world coordinates; the anchor belongs to the component's local frame.
  anchor.position.y = bounds.max.y - object.position.y + .25;
  for (const [index, key] of (['frequency', 'seconds'] as const).entries()) {
    if (metric !== 'both' && metric !== key) continue;
    const outer = 1.4 - index * .4, inner = outer - .25;
    const baseline = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 64),
      new THREE.MeshBasicMaterial({ color: palette.line, side: THREE.DoubleSide, transparent: true, opacity: .35, depthWrite: false }));
    baseline.rotation.x = -Math.PI / 2;
    baseline.name = `analytical-${key}-baseline`;
    anchor.add(baseline);
    const color = key === 'frequency' ? palette.locatorFrequency : palette.locatorDuration;
    const progress = activity ? metricRingProgress(activity[key], maximum[key]) : 0;
    if (!progress) continue;
    const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: .9, depthWrite: false });
    const arc = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 64, 1, Math.PI / 2, Math.PI * 2 * progress), material);
    arc.name = `analytical-${key}-progress`;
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
