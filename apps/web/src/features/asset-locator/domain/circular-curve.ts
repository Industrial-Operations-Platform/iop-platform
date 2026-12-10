import type { CircularCurve } from './models';

export function validCircularCurve(profile: CircularCurve): boolean {
  return Object.values(profile).every(Number.isFinite) && profile.angle >= 1 && profile.angle <= 360 &&
    profile.outerRadius >= .000001 && profile.outerRadius <= .5 && profile.rollerLength >= .000001 &&
    profile.rollerLength < profile.outerRadius && profile.rollerDiameter >= .000001;
}

export function circularCurveGeometry(profile: CircularCurve) {
  const sweep = profile.angle * Math.PI / 180, radius = profile.outerRadius - profile.rollerLength / 2;
  const angles = [0, sweep, ...[Math.PI / 2, Math.PI, Math.PI * 1.5, Math.PI * 2].filter(angle => angle < sweep)];
  const points = angles.flatMap(angle => [profile.outerRadius, profile.outerRadius - profile.rollerLength]
    .map(r => ({ x: r * Math.cos(angle), z: -r * Math.sin(angle) })));
  const padding = Math.max(profile.rollerDiameter / 2, profile.rollerLength * .05);
  const minX = Math.min(...points.map(p => p.x)) - padding, maxX = Math.max(...points.map(p => p.x)) + padding;
  const minZ = Math.min(...points.map(p => p.z)) - padding, maxZ = Math.max(...points.map(p => p.z)) + padding;
  const centerX = (minX + maxX) / 2, centerZ = (minZ + maxZ) / 2;
  return { sweep, radius, length: radius * sweep, width: maxX - minX, depth: maxZ - minZ, centerX, centerZ,
    station(t: number) {
      const angle = t * sweep;
      return { x: radius * Math.cos(angle) - centerX, z: -radius * Math.sin(angle) - centerZ,
        radialX: Math.cos(angle), radialZ: -Math.sin(angle) };
    },
  };
}

/** Direct center-to-center distance is the chord, including the closing pair at 360 degrees. */
export function circularRollerSpacing(profile: CircularCurve, count: number): number {
  const { radius, sweep } = circularCurveGeometry(profile);
  return 2 * radius * Math.sin(sweep / count / 2);
}

export function circularRollerCount(profile: CircularCurve, spacing: number): number {
  const { radius, sweep } = circularCurveGeometry(profile);
  const minimum = circularMinimumCount(profile);
  const maxSpacing = circularRollerSpacing(profile, minimum), minSpacing = circularRollerSpacing(profile, 256);
  if (!Number.isFinite(spacing) || spacing < minSpacing - 1e-12 || spacing > maxSpacing + 1e-12)
    throw new RangeError('Choose a roller spacing within the circular curve limits.');
  return Math.max(minimum, Math.min(256, Math.round(sweep / (2 * Math.asin(Math.min(1, spacing / (2 * radius)))))));
}

export function circularMinimumCount(profile: CircularCurve): number {
  return profile.angle === 360 ? 3 : Math.max(1, Math.ceil(profile.angle / 180));
}
