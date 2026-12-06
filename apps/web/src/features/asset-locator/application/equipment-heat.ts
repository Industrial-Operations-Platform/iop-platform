import type { EquipmentLocations, EquipmentMeasure } from '../domain/models';

/** Multiple source codes may explicitly identify one physical component. Add once per code. */
export function equipmentHeat(locations: EquipmentLocations, measures: readonly EquipmentMeasure[], metric: 'frequency' | 'seconds') {
  const values = new Map<string, number>();
  for (const item of locations.equipment) {
    const measure = measures.find(value => value.code === item.code);
    if (item.state !== 'mapped' || !measure) continue;
    for (const placement of item.placements) {
      const key = JSON.stringify([placement.sceneId, placement.componentId]);
      values.set(key, (values.get(key) ?? 0) + measure[metric]);
    }
  }
  return { values, maximum: [...values.values()].reduce((maximum, value) => Math.max(maximum, value), 0) };
}
