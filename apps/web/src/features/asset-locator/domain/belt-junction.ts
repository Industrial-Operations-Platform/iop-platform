import type { Component } from './models';

export type JunctionLayout = NonNullable<Component['junctionLayout']>;
export const defaultJunctionLayout: Readonly<JunctionLayout> = { count: 8, angle: 45, side: 'left' };
export function junctionLayoutFor(component: Component): JunctionLayout {
  return component.junctionLayout ?? { ...defaultJunctionLayout };
}
export function validJunctionLayout(layout: JunctionLayout): boolean {
  return Number.isSafeInteger(layout.count) && layout.count >= 1 && layout.count <= 32 &&
    Number.isFinite(layout.angle) && layout.angle >= 0 && layout.angle <= 90 && (layout.side === 'left' || layout.side === 'right');
}

/** Contiguous strip corners in local length/depth coordinates; no installed dimensions inferred. */
export function junctionStrips(length: number, depth: number, layout: JunctionLayout): [number, number][][] {
  // Short schematic footprints keep a positive belt run rather than extending outside the module.
  const run = layout.angle === 0 ? length * .9 : layout.angle === 90 ? 0 :
    Math.min(length * .9, depth / Math.tan(layout.angle * Math.PI / 180));
  const end = (z: number) => length / 2 - run * (layout.side === 'left' ? (z / depth + .5) : (.5 - z / depth));
  return Array.from({ length: layout.count }, (_, index) => {
    const z0 = -depth / 2 + depth * index / layout.count, z1 = -depth / 2 + depth * (index + 1) / layout.count;
    return [[-length / 2, z0], [end(z0), z0], [end(z1), z1], [-length / 2, z1]];
  });
}
