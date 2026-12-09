import * as THREE from 'three';
import type { Component } from '../../domain/models';
import { sceneUnits } from '../../domain/measurements';

/** Vertical shear inclines the surface without changing any XZ coordinates. */
export function applyTransportProfile(group: THREE.Group, component: Component, w: number, d: number, h: number,
  frame: THREE.Material, metric: boolean): void {
  const profile = component.transportProfile!;
  const start = profile.startHeight * sceneUnits.vertical, end = profile.endHeight * sceneUnits.vertical;
  const origin = (component.elevation ?? 0) * sceneUnits.vertical + h / 2 + (metric ? 0 : 1);
  const body = new THREE.Group(); body.name = 'inclined-transport-body';
  body.add(...[...group.children]);
  body.matrixAutoUpdate = false;
  body.matrix.set(1, 0, 0, 0, (end - start) / w, 1, 0, (start + end) / 2 - h / 2 - origin, 0, 0, 1, 0, 0, 0, 0, 1);
  group.add(body);
  if (!profile.legCount) return;
  // Intersect vertical rays with the actual frame footprint, including curved
  // and oblique templates, so legs never float outside their supporting body.
  const ray = new THREE.Raycaster(), up = new THREE.Vector3(0, 1, 0);
  body.updateMatrixWorld(true);
  const rail = Math.min(.7, w * .02, d * .08), stations = Math.ceil(profile.legCount / 2);
  for (let index = 0; index < profile.legCount; index++) {
    const x = stations === 1 ? 0 : w * (-.35 + .7 * Math.floor(index / 2) / (stations - 1));
    const candidates: { z: number; bottom: number }[] = [];
    for (let step = 0; step <= 40; step++) {
      const z = d * (-.45 + .9 * step / 40);
      ray.set(new THREE.Vector3(x, -origin - h, z), up);
      const hits = ray.intersectObject(body, true);
      if (hits.length) candidates.push({ z, bottom: Math.min(...hits.map(hit => hit.point.y)) });
    }
    const candidate = index % 2 ? candidates.at(-1) : candidates[0];
    // The center of the occupied footprint supplies a safe fallback for shapes
    // whose local longitudinal edge is empty (e.g. very tight quarter curves).
    const z = candidate?.z ?? 0;
    const surface = start + (end - start) * (x / w + .5);
    const top = candidate ? candidate.bottom + origin : surface - h;
    const length = Math.max(0, top);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(rail, length, rail), frame);
    leg.name = 'transport-leg'; leg.position.set(x, length / 2 - origin, z); group.add(leg);
  }
}
