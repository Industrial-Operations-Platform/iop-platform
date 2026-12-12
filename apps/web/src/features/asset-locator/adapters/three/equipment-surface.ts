import * as THREE from 'three';
import type { Identity } from '../../../../design/identity';
import type { EquipmentHeat, HeatMeasure } from '../../application/equipment-heat';
import { metricRingProgress } from './equipment-metrics';

export interface SurfaceSample { id: string; x: number; z: number; value: number }

/** Local interpolation is a visual aid, never an additional analytical total. */
export function sampleEquipmentSurface(samples: readonly SurfaceSample[], x: number, z: number, radius: number):
  { value: number; componentId: string } | undefined {
  let total = 0, weights = 0, coverage = 0, strongest = 0, componentId = '';
  let coincident: SurfaceSample | undefined;
  for (const sample of samples) {
    const distance = (sample.x - x) ** 2 + (sample.z - z) ** 2;
    if (distance < 1e-10 && (!coincident || sample.value > coincident.value)) coincident = sample;
    if (distance >= radius * radius) continue;
    const kernel = (1 - distance / (radius * radius)) ** 2;
    const weight = kernel / Math.max(distance, 1e-10);
    total += sample.value * weight; weights += weight;
    coverage = Math.max(coverage, kernel);
    if (weight > strongest) { strongest = weight; componentId = sample.id; }
  }
  if (coincident) return { value: coincident.value, componentId: coincident.id };
  return weights ? { value: total / weights * coverage, componentId } : undefined;
}

function surfaceColor(value: number, palette: Identity): THREE.Color {
  const colors = [palette.locatorSurfaceLow, palette.locatorSurfaceMid, palette.locatorSurfaceHigh];
  const step = Math.min(1, Math.max(0, value)) * 2, index = Math.min(1, Math.floor(step));
  return new THREE.Color(colors[index]).lerp(new THREE.Color(colors[index + 1]), step - index);
}

/** Bounded terrain above the model; its vertical scale is deliberately nonphysical. */
export function createEquipmentSurface(objects: readonly THREE.Group[], heat: Pick<EquipmentHeat, 'values' | 'maximum'> & { metric: HeatMeasure },
  palette: Identity, width: number, depth: number): THREE.Group | undefined {
  if (heat.metric !== 'frequency' && heat.metric !== 'seconds') return undefined;
  const metric = heat.metric;
  const samples = objects.flatMap(object => {
    const id = object.userData.componentId as string, value = heat.values.get(id);
    return value ? [{ id, x: object.position.x, z: object.position.z,
      value: metricRingProgress(value[metric], heat.maximum[metric]) }] : [];
  });
  if (!samples.length) return undefined;
  const radius = width * .16, height = width * .12;
  const bounds = new THREE.Box3();
  objects.forEach(object => bounds.expandByObject(object));
  const base = bounds.max.y + .6;
  const columns = 112, rows = Math.max(16, Math.min(112, Math.ceil(columns * depth / width)));
  const positions: number[] = [], colors: number[] = [], indices: number[] = [];
  for (let row = 0; row <= rows; row++) for (let column = 0; column <= columns; column++) {
    const x = (column / columns - .5) * width, z = (row / rows - .5) * depth;
    const sample = sampleEquipmentSurface(samples, x, z, radius);
    positions.push(x, base + (sample?.value ?? 0) * height, z);
    surfaceColor(sample?.value ?? 0, palette).toArray(colors, colors.length);
  }
  const triangle = (a: number, b: number, c: number) => {
    indices.push(a, b, c);
  };
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    const a = row * (columns + 1) + column, b = a + columns + 1;
    triangle(a, b, a + 1); triangle(a + 1, b, b + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  const surface = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true,
    side: THREE.DoubleSide, roughness: .85, transparent: true, opacity: .78, depthWrite: false }));
  surface.name = `analytical-${metric}-surface`;
  surface.userData.componentAt = (point: THREE.Vector3) => sampleEquipmentSurface(samples, point.x, point.z, radius)?.componentId;
  const group = new THREE.Group();
  group.name = 'analytical-surface'; group.add(surface);
  // Exact anchors remain identifiable, including a known zero beside a positive peak.
  for (const sample of samples) {
    const marker = new THREE.Mesh(new THREE.SphereGeometry(.38, 12, 8),
      new THREE.MeshBasicMaterial({ color: palette.ink }));
    marker.position.set(sample.x, base + sample.value * height + .12, sample.z);
    marker.userData.componentId = sample.id; marker.name = 'analytical-surface-anchor';
    // A camera-independent silhouette remains legible over every part of the ramp.
    const halo = new THREE.Mesh(new THREE.SphereGeometry(.54, 16, 12),
      new THREE.MeshBasicMaterial({ color: palette.canvas, side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false }));
    halo.name = 'analytical-surface-halo'; halo.visible = false; halo.renderOrder = 3;
    halo.raycast = () => {};
    marker.add(halo);
    group.add(marker);
  }
  return group;
}

/** Update exact-value markers in place without rebuilding terrain or moving its anchors. */
export function selectEquipmentSurface(surface: THREE.Group, selected: ReadonlySet<string>, palette: Identity): void {
  for (const child of surface.children) {
    if (child.name !== 'analytical-surface-anchor') continue;
    const marker = child as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
    const active = selected.has(marker.userData.componentId as string);
    marker.scale.setScalar(active ? 1.8 : 1);
    marker.material.color.set(active ? palette.focus : palette.ink);
    // Three.js draws transparent terrain after opaque meshes regardless of order.
    // Highlighted anchors join that pass so their explicit order stays on top.
    if (marker.material.transparent !== active) {
      marker.material.transparent = active; marker.material.needsUpdate = true;
    }
    marker.material.depthTest = !active; marker.material.depthWrite = !active;
    marker.renderOrder = active ? 4 : 0;
    marker.getObjectByName('analytical-surface-halo')!.visible = active;
  }
}

/** A terrain hit identifies the nearest contributing source, with exact values supplied by React. */
export function equipmentHitComponent(hit: THREE.Intersection): string {
  return hit.object.userData.componentAt?.(hit.point) ?? hit.object.userData.componentId ?? '';
}

/** Picking follows the visible overlay even when another peak is physically in front. */
export function pickEquipmentIntersection(hits: readonly THREE.Intersection[]): THREE.Intersection | undefined {
  return hits.find(hit => hit.object.name === 'analytical-sphere-core' || hit.object.name === 'analytical-surface-anchor' && hit.object.renderOrder > 0)
    ?? hits.find(hit => (hit.object as THREE.Mesh).isMesh && equipmentHitComponent(hit));
}
