import { rollerGroupLimits, type RollerGroup, type RollerKind } from './models';

/** Matches the centerline used by the renderer, sampled at equal parameter steps. */
export function rollerPathLength(kind: RollerKind, width: number, depth: number): number {
  if (kind === 'roller-conveyor') return width;
  const band = Math.min(width, depth) * (kind === 'roller-curve' ? .5 : .4);
  const point = (t: number): [number, number] => kind === 'roller-curve'
    ? [(width - band / 2) * Math.cos(t * Math.PI / 2), (depth - band / 2) * Math.sin(t * Math.PI / 2)]
    : [width * (t - .5), (depth - band) * (-.5 + 3 * t * t - 2 * t * t * t)];
  let previous = point(0), length = 0;
  for (let index = 1; index <= 200; index++) {
    const next = point(index / 200);
    length += Math.hypot(next[0] - previous[0], next[1] - previous[1]);
    previous = next;
  }
  return length;
}

export function displayedRollerCount(groups: readonly RollerGroup[], length: number, band: number, diameter?: number): number {
  return groups.reduce((sum, group) => sum + group.rollerCount, 0) || (diameter === undefined
    ? Math.max(3, Math.min(48, Math.round(length / (band * .22))))
    : Math.max(1, Math.min(rollerGroupLimits.totalRollers, Math.floor(length / (diameter * 1.3)))));
}
