import * as THREE from 'three';
import type { Identity } from '../../../../design/identity';
import { equipmentShare, sphereMeasure, type EquipmentHeat, type HeatMeasure } from '../../application/equipment-heat';

/** One bounded sphere per exact source; the fade is a visual scale, not a physical radius. */
export function createEquipmentSpheres(objects: readonly THREE.Group[], heat: EquipmentHeat & { metric: HeatMeasure },
  palette: Identity, floorHeight = 0): THREE.Group | undefined {
  const metric = sphereMeasure(heat.metric);
  if (!metric) return undefined;
  const group = new THREE.Group();
  group.name = 'analytical-spheres';
  const geometry = new THREE.SphereGeometry(1, 32, 24);
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -floorHeight);
  const clippingPlanes = [floor];
  const colors = [palette.locatorSphereZero, palette.locatorSphereLow, palette.locatorSphereMedium, palette.locatorSphereHigh];
  for (const object of objects) {
    const id = object.userData.componentId as string, activity = heat.values.get(id);
    if (!activity || !Number.isFinite(activity[metric]) || activity[metric] < 0) continue;
    if (activity[metric] > 0 && (!Number.isFinite(heat.maximum[metric]) || heat.maximum[metric] <= 0)) continue;
    // One display scale across scenes; exact population shares remain in the facts.
    const intensity = equipmentShare(activity[metric], heat.maximum[metric]);
    const step = intensity * (colors.length - 1), index = Math.min(Math.floor(step), colors.length - 2);
    const color = new THREE.Color(colors[index]).lerp(new THREE.Color(colors[index + 1]), step - index);
    const anchor = new THREE.Group();
    anchor.name = 'analytical-sphere-anchor'; anchor.userData.componentId = id;
    anchor.position.copy(object.position);
    // The opaque exact-value core remains visible through the component body.
    const core = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color,
      transparent: true, opacity: 1, depthTest: false, depthWrite: false, clippingPlanes }));
    core.name = 'analytical-sphere-core'; core.scale.setScalar(.32); core.renderOrder = 3;
    core.userData.componentId = id;
    // Three.js material clipping affects rendering, so mirror it for exact picking.
    const raycast = core.raycast;
    core.raycast = (raycaster, hits) => {
      const intersections: THREE.Intersection[] = [];
      raycast.call(core, raycaster, intersections);
      hits.push(...intersections.filter(hit => floor.distanceToPoint(hit.point) >= 0));
    };
    anchor.add(core);
    if (intensity) {
      const material = new THREE.ShaderMaterial({
        uniforms: { tint: { value: color }, intensity: { value: intensity }, coreRatio: { value: .32 / 3.2 } },
        vertexShader: `
          #include <clipping_planes_pars_vertex>
          varying vec3 viewNormal;
          varying vec3 viewDirection;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            viewNormal = normalMatrix * normal;
            viewDirection = -mvPosition.xyz;
            gl_Position = projectionMatrix * mvPosition;
            #include <clipping_planes_vertex>
          }`,
        fragmentShader: `
          #include <clipping_planes_pars_fragment>
          uniform vec3 tint;
          uniform float intensity;
          uniform float coreRatio;
          varying vec3 viewNormal;
          varying vec3 viewDirection;
          void main() {
            #include <clipping_planes_fragment>
            float facing = max(0.0, dot(normalize(viewNormal), normalize(viewDirection)));
            float radius = sqrt(max(0.0, 1.0 - facing * facing));
            float fade = 1.0 - smoothstep(coreRatio, 1.0, radius);
            float opacity = pow(fade, mix(4.0, 0.65, intensity));
            gl_FragColor = vec4(tint, opacity);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
        transparent: true, depthWrite: false, toneMapped: false, clipping: true, clippingPlanes,
      });
      const cloud = new THREE.Mesh(geometry, material);
      cloud.name = `analytical-${metric}-sphere`; cloud.scale.setScalar(3.2);
      // A diffuse boundary has no exact value and must not steal a neighboring source hit.
      cloud.raycast = () => {};
      anchor.add(cloud);
    }
    const halo = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: palette.focus,
      side: THREE.BackSide, transparent: true, opacity: 1, depthTest: false, depthWrite: false, clippingPlanes }));
    halo.name = 'analytical-sphere-selection'; halo.scale.setScalar(.52); halo.visible = false;
    // Draw beneath the opaque core, leaving a gold ring rather than repainting its color.
    halo.renderOrder = 2; halo.raycast = () => {};
    anchor.add(halo); group.add(anchor);
  }
  return group.children.length ? group : undefined;
}

/** Selection changes only the gold halo, preserving analytical color and opacity. */
export function selectEquipmentSpheres(spheres: THREE.Group, selected: ReadonlySet<string>): void {
  for (const anchor of spheres.children) {
    anchor.getObjectByName('analytical-sphere-selection')!.visible = selected.has(anchor.userData.componentId as string);
  }
}
