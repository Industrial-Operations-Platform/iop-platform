import type { Component, ComponentKind } from '../domain/models';

export function filterComponents(components: Component[], kinds: readonly ComponentKind[]): Component[] {
  return components.filter(component => kinds.includes(component.kind));
}

export function visibleSelection(ids: readonly string[], components: Component[]): string[] {
  const visible = new Set(components.map(component => component.id));
  return ids.filter(id => visible.has(id));
}

export function selectComponent(ids: readonly string[], id: string, additive: boolean): string[] {
  return additive ? ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id] : [id];
}

export interface PositionChange { x?: number; y?: number; elevationDelta?: number; elevation?: number }

/** Validate the whole translation before applying it, preserving relative offsets. */
export function positionSelection(components: Component[], ids: readonly string[], change: PositionChange): Component[] {
  const selected = new Set(ids);
  const round = (value: number) => Math.round(value * 1e12) / 1e12;
  return components.map(component => {
    if (!selected.has(component.id)) return component;
    const x = round(component.x + (change.x ?? 0)), y = round(component.y + (change.y ?? 0));
    const elevation = change.elevation !== undefined ? change.elevation : change.elevationDelta !== undefined
      ? round((component.elevation ?? 0) + change.elevationDelta) : component.elevation;
    if (!Number.isFinite(x) || x < 0 || x > 1 || !Number.isFinite(y) || y < 0 || y > 1 ||
      (elevation !== null && (!Number.isFinite(elevation) || elevation < -1 || elevation > 1))) {
      throw new RangeError('The selection would move outside the schematic limits.');
    }
    return { ...component, x, y, elevation, verification: 'provisional' };
  });
}
