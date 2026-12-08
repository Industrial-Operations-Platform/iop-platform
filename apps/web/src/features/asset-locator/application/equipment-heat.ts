import type { EquipmentLocations, EquipmentMeasure } from '../domain/models';

/** Both measures use dual rings; each individual measure uses a spatial surface. */
export type HeatMeasure = 'both' | 'frequency' | 'seconds';
export interface ComponentActivity { frequency: number; seconds: number; codes: string[] }
export interface EquipmentHeat {
  values: ReadonlyMap<string, ComponentActivity>;
  maximum: { frequency: number; seconds: number };
  registeredTracks?: ReadonlySet<string>;
}

/** Registration can retain neutral tracks without asserting an analytical identity or value. */
export function registeredRingTracks(locations: EquipmentLocations, sceneId: string): ReadonlySet<string> {
  const placements = new Map<string, number>();
  for (const scene of locations.scenes) for (const component of scene.content.components) {
    if (!component.assetId) continue;
    placements.set(component.assetId, (placements.get(component.assetId) ?? 0) + 1);
  }
  const conflicts = new Set(locations.equipment.filter(item => item.assetId &&
    (item.state !== 'mapped' || item.placements.length > 1)).map(item => item.assetId));
  return new Set(locations.scenes.find(scene => scene.id === sceneId)?.content.components
    .filter(component => component.assetId && placements.get(component.assetId) === 1 && !conflicts.has(component.assetId))
    .map(component => component.id));
}

/** Multiple source codes may explicitly identify one physical component. Add once per code. */
export function equipmentHeat(locations: EquipmentLocations, measures: readonly EquipmentMeasure[]): EquipmentHeat {
  const values = new Map<string, ComponentActivity>();
  for (const item of locations.equipment) {
    const measure = measures.find(value => value.code === item.code);
    // Existing duplicate placements require review; never repeat a measure at multiple points.
    if (item.state !== 'mapped' || item.placements.length !== 1 || !measure) continue;
    for (const placement of item.placements) {
      const key = JSON.stringify([placement.sceneId, placement.componentId]);
      const previous = values.get(key) ?? { frequency: 0, seconds: 0, codes: [] };
      if (previous.codes.includes(item.code)) continue;
      values.set(key, { frequency: previous.frequency + measure.frequency,
        seconds: previous.seconds + measure.seconds, codes: [...previous.codes, item.code] });
    }
  }
  const activity = [...values.values()];
  return { values, maximum: activity.reduce((maximum, value) => ({
    frequency: Math.max(maximum.frequency, value.frequency), seconds: Math.max(maximum.seconds, value.seconds),
  }), { frequency: 0, seconds: 0 }) };
}
