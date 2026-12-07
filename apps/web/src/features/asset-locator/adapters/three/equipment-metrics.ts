import * as THREE from 'three';
import type { Identity } from '../../../../design/identity';
import type { ComponentActivity, EquipmentHeat, HeatMeasure } from '../../application/equipment-heat';

/** Nominal visual heights, independent of physical dimensions and measure units. */
export function metricCrownHeight(value: number, minimumPositive: number, maximum: number): number {
  if (!Number.isFinite(value) || value <= 0 || !Number.isFinite(maximum) || maximum <= 0) return 0;
  const low = .55, high = 2.4;
  const minimum = minimumPositive > 0 && Number.isFinite(minimumPositive) ? Math.min(minimumPositive, maximum) : maximum;
  const span = Math.log(maximum) - Math.log(minimum);
  if (span <= Number.EPSILON) return (low + high) / 2;
  const ratio = (Math.log(Math.max(minimum, Math.min(maximum, value))) - Math.log(minimum)) / span;
  return low + (high - low) * Math.max(0, Math.min(1, ratio));
}

function crownGeometry(inner: number, outer: number, height: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, steps: 1, curveSegments: 40 }).rotateX(-Math.PI / 2);
}

/** Independent translucent crowns share an anchor and one selected-set range per measure. */
export function addEquipmentMetrics(object: THREE.Group, activity: ComponentActivity | undefined,
  scale: Pick<EquipmentHeat, 'minimumPositive' | 'maximum'>, metric: HeatMeasure, palette: Identity): void {
  if (!activity) return;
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
    baseline.material.userData.selectionBaseColor = palette.line;
    anchor.add(baseline);
    const color = key === 'frequency' ? palette.locatorFrequency : palette.locatorDuration;
    const height = metricCrownHeight(activity[key], scale.minimumPositive[key], scale.maximum[key]);
    if (!height) continue;
    const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: .42, depthWrite: false });
    const crown = new THREE.Mesh(crownGeometry(inner, outer, height), material);
    crown.name = `analytical-${key}-crown`;
    // Keep the translucent cap just above its neutral zero track.
    crown.position.y = .02;
    anchor.add(crown);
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
