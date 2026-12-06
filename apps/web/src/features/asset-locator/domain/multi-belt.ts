import type { BeltLayout, Component } from './models';

export const beltLimits = { count: 32, minimumWidth: .000001 } as const;
/** Schematic proportions only; no physical width or installed belt count is inferred. */
export function defaultBeltLayout(depth: number): BeltLayout { return { count: 6, width: depth * .65 / 6 }; }
export function validBeltLayout(layout: BeltLayout): boolean {
  return Number.isSafeInteger(layout.count) && layout.count >= 1 && layout.count <= beltLimits.count &&
    Number.isFinite(layout.width) && layout.width >= beltLimits.minimumWidth && layout.width <= 1;
}
export function beltLayoutFits(layout: BeltLayout, depth: number): boolean {
  return validBeltLayout(layout) && layout.width * layout.count <= depth + 1e-12;
}
export function beltLayoutFor(component: Component): BeltLayout { return component.beltLayout ?? defaultBeltLayout(component.depth); }
/** Center one belt; otherwise distribute the remaining transverse space evenly. */
export function beltOffsets(layout: BeltLayout, depth: number): number[] {
  if (layout.count === 1) return [0];
  const step = (depth - layout.width) / (layout.count - 1);
  return Array.from({ length: layout.count }, (_, index) => -(depth - layout.width) / 2 + index * step);
}
