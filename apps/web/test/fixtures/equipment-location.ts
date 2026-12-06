import type { EquipmentLocations, Component, Scene } from '../../src/features/asset-locator/domain/models';

const component = (id: string, assetId: string, x: number, kind: Component['kind']): Component => ({
  id, assetId, x, y: .5, kind, label: id, elevation: null, rotation: 0, width: .04, depth: .04, height: .08, verification: 'provisional', note: '',
});
const scene: Scene = { id: 'area-model', revision: 1, authorId: 'actor', createdAt: '2026-12-05T12:00:00Z', updatedAt: '2026-12-05T12:00:00Z',
  content: { name: 'Area A model', group: 'Hall A', locationId: '', referenceId: '', description: 'Synthetic analysis fixture', calibration: 'pending', surveyNote: '', components: [
    { ...component('Transport', '', .5, 'conveyor'), width: .7, depth: .06, height: .03 },
    component('Sensor S1', 'asset-s1', .3, 'sensor'), component('Motor M1', 'asset-m1', .7, 'motor'), component('Idle sensor', 'asset-idle', .5, 'sensor'),
  ] } };
const second: Scene = { ...scene, id: 'second-model', content: { ...scene.content, name: 'Second registered placement' } };
const placement = (scene: Scene, componentId: string) => ({ sceneId: scene.id, sceneName: scene.content.name, componentId, label: componentId, verification: 'provisional' as const });
export function equipmentLocations(includeIdle = false): EquipmentLocations {
  return { scenes: [scene, second], referenceDimensions: [], equipment: [
    { code: '=ZONE-S1', state: 'mapped', assetId: 'asset-s1', placements: [placement(scene, 'Sensor S1')] },
    { code: '=ZONE-M1', state: 'mapped', assetId: 'asset-m1', placements: [placement(scene, 'Motor M1'), placement(second, 'Motor M1')] },
    { code: '=ZONE-IDLE', state: includeIdle ? 'mapped' : 'unmapped', assetId: includeIdle ? 'asset-idle' : '', placements: includeIdle ? [placement(scene, 'Idle sensor')] : [] },
  ] };
}
