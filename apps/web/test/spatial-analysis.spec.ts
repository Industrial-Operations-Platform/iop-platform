import { spatialEquipment } from '../src/features/analysis/domain/spatial-analysis';
import { familyReport, familySelection } from './fixtures/equipment-family';
import { AnalysisWorkspace } from '../src/features/analysis/application/workspace';
import type { AnalysisGateway } from '../src/features/analysis/application/workspace';
import { equipmentHeat } from '../src/features/asset-locator/application/equipment-heat';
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
    { code: 'A', assetId: 'asset', state: 'mapped', placements: [placement('one'), placement('two'), placement('one')] },
    { code: 'B', assetId: 'asset', state: 'mapped', placements: [placement('one'), placement('two')] },
    { code: 'C', assetId: '', state: 'unmapped', placements: [] },
  ] };
  const heat = equipmentHeat(locations, [{ code: 'A', frequency: 4, seconds: 60 }, { code: 'B', frequency: 6, seconds: 120 }, { code: 'C', frequency: 999, seconds: 999 }]);
  expect(heat.maximum).toEqual({ frequency: 10, seconds: 180 });
  expect(heat.minimumPositive).toEqual({ frequency: 10, seconds: 180 });
  expect([...heat.values.values()]).toEqual(Array(2).fill({ frequency: 10, seconds: 180, codes: ['A', 'B'] }));
  expect(equipmentHeat(locations, []).values.size).toBe(0);
});

test('per-measure positive minima span all explicit scenes and exclude zero and unavailable measures', () => {
  const locations: EquipmentLocations = { scenes: [], referenceDimensions: [], equipment: ['A', 'B', 'Z', 'missing'].map((code, index) => ({
    code, assetId: code, state: 'mapped' as const, placements: [{ sceneId: index % 2 ? 'second' : 'first', componentId: code,
      sceneName: 'Synthetic scene', label: code, verification: 'provisional' as const }],
  })) };
  const heat = equipmentHeat(locations, [{ code: 'A', frequency: 2, seconds: 600 }, { code: 'B', frequency: 1e6, seconds: 60 }, { code: 'Z', frequency: 0, seconds: 0 }]);
  expect(heat.minimumPositive).toEqual({ frequency: 2, seconds: 60 });
  expect(heat.maximum).toEqual({ frequency: 1e6, seconds: 600 });
  const zero = equipmentHeat(locations, [{ code: 'Z', frequency: 0, seconds: 0 }]);
  expect(zero.minimumPositive).toEqual({ frequency: 0, seconds: 0 });
  expect(zero.values.size).toBe(1);
  expect(equipmentHeat(locations, []).minimumPositive).toEqual({ frequency: 0, seconds: 0 });
});
