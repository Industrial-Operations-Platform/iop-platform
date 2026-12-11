import { spatialEquipment } from '../src/features/analysis/domain/spatial-analysis';
import { familyReport, familySelection } from './fixtures/equipment-family';
import { AnalysisWorkspace } from '../src/features/analysis/application/workspace';
import type { AnalysisGateway } from '../src/features/analysis/application/workspace';
import { equipmentHeat, equipmentShare, registeredRingTracks } from '../src/features/asset-locator/application/equipment-heat';
import { equipmentLocations } from './fixtures/equipment-location';
import type { EquipmentLocations } from '../src/features/asset-locator/domain/models';

test('spatial measures use complete exact filtered totals, preserve zero equipment and reject truncated/missing snapshots', async () => {
  const app = new AnalysisWorkspace({ report: async selection => familyReport(selection) } as AnalysisGateway);
  const report = await app.report(familySelection);
  const snapshot = spatialEquipment(report)!;
  expect(snapshot.input.measures).toEqual([
    { code: '=ZONE-S1', frequency: 16, seconds: 600 }, { code: '=ZONE-M1', frequency: 4, seconds: 1200 },
    { code: '=ZONE-IDLE', frequency: 0, seconds: 0 },
  ]);
  expect(snapshot.chart.selection.filters).toEqual(report.selection.filters);
  expect(snapshot.chart.durationGroups[0].key).toBe('=ZONE-M1');
  expect(spatialEquipment({ ...report, equipmentBreakdown: report.equipmentBreakdown!.slice(0, 1) })!.input.measures).toEqual([]);
  expect(spatialEquipment({ ...report, dates: [] })!.input.measures).toEqual([]);
  expect(spatialEquipment({ ...report, selection: { ...report.selection, filters: { equipment: ['A'] } } })).toBeUndefined();
});

test('heat adds explicitly shared identities once per code, separates scene-local ids and keeps one scale across scenes', () => {
  const placement = (sceneId: string) => ({ sceneId, componentId: 'same-id', sceneName: sceneId, label: 'Sensor', verification: 'provisional' as const });
  const locations: EquipmentLocations = { scenes: [], referenceDimensions: [], equipment: [
    { code: 'A', assetId: 'asset', state: 'mapped', placements: [placement('one')] },
    { code: 'B', assetId: 'asset', state: 'mapped', placements: [placement('one')] },
    { code: 'D', assetId: 'other-asset', state: 'mapped', placements: [placement('two')] },
    { code: 'C', assetId: '', state: 'unmapped', placements: [] },
  ] };
  const heat = equipmentHeat(locations, [{ code: 'A', frequency: 4, seconds: 60 }, { code: 'B', frequency: 6, seconds: 120 }, { code: 'C', frequency: 999, seconds: 999 }, { code: 'D', frequency: 1, seconds: 30 }]);
  expect(heat.maximum).toEqual({ frequency: 10, seconds: 180 });
  expect(heat.total).toEqual({ frequency: 1010, seconds: 1209 });
  expect(equipmentShare(10, heat.total.frequency)).toBeCloseTo(10 / 1010);
  expect([...heat.values.values()]).toEqual([{ frequency: 10, seconds: 180, codes: ['A', 'B'] }, { frequency: 1, seconds: 30, codes: ['D'] }]);
  expect(equipmentHeat(locations, []).values.size).toBe(0);
});

test('selected totals count each code once even when unlocated, and shares keep zero and empty samples finite', () => {
  const heat = equipmentHeat(equipmentLocations(), [
    { code: '=ZONE-S1', frequency: 6, seconds: 60 },
    { code: '=ZONE-S1', frequency: 6, seconds: 60 },
    { code: '=ZONE-IDLE', frequency: 4, seconds: 120 },
  ]);
  expect(heat.total).toEqual({ frequency: 10, seconds: 180 });
  expect(heat.values.size).toBe(1);
  expect(equipmentShare(6, heat.total.frequency)).toBe(.6);
  expect(equipmentShare(60, heat.total.seconds)).toBeCloseTo(1 / 3);
  for (const [value, total] of [[0, 0], [0, 10], [10, 0], [NaN, 10], [1, Infinity]]) {
    expect(equipmentShare(value, total)).toBe(0);
  }
  expect(equipmentHeat(equipmentLocations(), []).total).toEqual({ frequency: 0, seconds: 0 });
});

test('legacy duplicate physical points never contribute repeated rings or surface peaks', () => {
  const placement = (sceneId: string, componentId: string) => ({ sceneId, componentId, sceneName: sceneId, label: componentId, verification: 'provisional' as const });
  for (const placements of [[placement('one', 'a'), placement('one', 'b')], [placement('one', 'a'), placement('two', 'a')]]) {
    const locations: EquipmentLocations = { scenes: [], referenceDimensions: [], equipment: [
      { code: 'duplicate', assetId: 'asset', state: 'mapped', placements },
      { code: 'valid', assetId: 'other-asset', state: 'mapped', placements: [placement('one', 'valid')] },
    ] };
    const heat = equipmentHeat(locations, [{ code: 'duplicate', frequency: 999, seconds: 999 }, { code: 'valid', frequency: 2, seconds: 60 }]);
    expect([...heat.values.values()]).toEqual([{ frequency: 2, seconds: 60, codes: ['valid'] }]);
    expect(heat.maximum).toEqual({ frequency: 2, seconds: 60 });
    expect(locations.equipment[0].placements).toEqual(placements);
  }
});

test('per-measure maxima span all explicit scenes without converting zero or unavailable data into activity', () => {
  const locations: EquipmentLocations = { scenes: [], referenceDimensions: [], equipment: ['A', 'B', 'Z', 'missing'].map((code, index) => ({
    code, assetId: code, state: 'mapped' as const, placements: [{ sceneId: index % 2 ? 'second' : 'first', componentId: code,
      sceneName: 'Synthetic scene', label: code, verification: 'provisional' as const }],
  })) };
  const heat = equipmentHeat(locations, [{ code: 'A', frequency: 2, seconds: 600 }, { code: 'B', frequency: 1e6, seconds: 60 }, { code: 'Z', frequency: 0, seconds: 0 }]);
  expect(heat.maximum).toEqual({ frequency: 1e6, seconds: 600 });
  const zero = equipmentHeat(locations, [{ code: 'Z', frequency: 0, seconds: 0 }]);
  expect(zero.maximum).toEqual({ frequency: 0, seconds: 0 });
  expect(zero.values.size).toBe(1);
  expect(equipmentHeat(locations, []).maximum).toEqual({ frequency: 0, seconds: 0 });
});

test('registered neutral tracks retain missing coverage without values and exclude conflicting placements', () => {
  const locations: EquipmentLocations = JSON.parse(JSON.stringify(equipmentLocations()));
  locations.scenes = locations.scenes.slice(0, 1);
  const tracks = registeredRingTracks(locations, 'area-model');
  expect([...tracks]).toEqual(['Sensor S1', 'Idle sensor']);
  expect(tracks.has('Transport')).toBe(false);
  expect(tracks.has('Motor M1')).toBe(false); // Known duplicate in a scene outside this result.
  expect(equipmentHeat(locations, []).values.size).toBe(0);
  const scene = locations.scenes[0];
  scene.content.components.push({ ...scene.content.components[3], id: 'second-idle' });
  expect(registeredRingTracks(locations, scene.id).has('Idle sensor')).toBe(false);
  expect(registeredRingTracks(locations, scene.id).has('second-idle')).toBe(false);
  expect(registeredRingTracks(locations, 'absent').size).toBe(0);
  locations.equipment[0].state = 'ambiguous';
  expect(registeredRingTracks(locations, scene.id).has('Sensor S1')).toBe(false);
});
