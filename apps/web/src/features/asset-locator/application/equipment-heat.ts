import type { EquipmentLocations, EquipmentMeasure } from '../domain/models';

export type HeatMeasure = 'both' | 'frequency' | 'seconds';
export interface ComponentActivity { frequency: number; seconds: number; codes: string[] }
export interface EquipmentHeat {
  values: ReadonlyMap<string, ComponentActivity>;
  minimumPositive: { frequency: number; seconds: number };
  maximum: { frequency: number; seconds: number };
}

/** Multiple source codes may explicitly identify one physical component. Add once per code. */
export function equipmentHeat(locations: EquipmentLocations, measures: readonly EquipmentMeasure[]): EquipmentHeat {
  const values = new Map<string, ComponentActivity>();
  for (const item of locations.equipment) {
    const measure = measures.find(value => value.code === item.code);
    if (item.state !== 'mapped' || !measure) continue;
    for (const placement of item.placements) {
      const key = JSON.stringify([placement.sceneId, placement.componentId]);
      const previous = values.get(key) ?? { frequency: 0, seconds: 0, codes: [] };
      if (previous.codes.includes(item.code)) continue;
      values.set(key, { frequency: previous.frequency + measure.frequency,
        seconds: previous.seconds + measure.seconds, codes: [...previous.codes, item.code] });
    }
  }
  const activity = [...values.values()];
  const positiveMinimum = (metric: 'frequency' | 'seconds') => {
    const minimum = activity.reduce((current, value) => value[metric] > 0 ? Math.min(current, value[metric]) : current, Infinity);
    return Number.isFinite(minimum) ? minimum : 0;
  };
  return { values, minimumPositive: { frequency: positiveMinimum('frequency'), seconds: positiveMinimum('seconds') },
    maximum: activity.reduce((maximum, value) => ({
      frequency: Math.max(maximum.frequency, value.frequency), seconds: Math.max(maximum.seconds, value.seconds),
    }), { frequency: 0, seconds: 0 }) };
}
