import type { Asset, Component, Scene, SearchResults } from '../domain/models';

/** An explicit source choice, not an inferred physical identity. Supplied by the host. */
export interface ReportedEquipment {
  namespace: 'analytics' | 'site-equipment';
  sourceId: string;
  code: string;
  sector: string;
  area: string;
  departmentId: string;
  areaId: string;
  assetId?: string;
  state?: 'mapped' | 'unmapped' | 'ambiguous' | 'pending' | 'rejected';
}
export type ReportedEquipmentLookup = (search: string) => Promise<ReportedEquipment[]>;
export type AssetLinkOption = { asset: Asset; source?: undefined } | { asset?: Asset; source: ReportedEquipment };

export function assignedAssetIds(scenes: readonly Scene[], sceneId: string, draft: readonly Component[], componentId: string): string[] {
  return [...new Set([
    ...scenes.filter(scene => scene.id !== sceneId).flatMap(scene => scene.content.components.map(component => component.assetId)),
    ...draft.filter(component => component.id !== componentId).map(component => component.assetId),
  ].filter(Boolean))];
}

export function assetLinkOptions(page: SearchResults, sources: readonly ReportedEquipment[], assigned: readonly string[], sceneId = ''): AssetLinkOption[] {
  const unavailable = new Set([...assigned, ...page.results.filter(item => item.placements.some(placement => placement.sceneId !== sceneId)).map(item => item.asset.id)]);
  // A full bounded registry response may omit a matching identity. Require a narrower query.
  const reported = page.total >= page.limit ? [] : sources.filter(source =>
    !['ambiguous', 'pending', 'rejected'].includes(source.state ?? '') &&
    !unavailable.has(source.assetId ?? '') &&
    (!source.assetId || page.results.some(item => item.asset.id === source.assetId && item.asset.code === source.code)) &&
    !page.results.some(item => item.asset.code === source.code && unavailable.has(item.asset.id)));
  const sourceCodes = new Set(reported.map(source => source.code));
  return [
    ...page.results.filter(item => !unavailable.has(item.asset.id) && !sourceCodes.has(item.asset.code)).map(item => ({ asset: item.asset })),
    ...reported.map(source => ({ source, asset: page.results.find(item =>
      source.assetId ? item.asset.id === source.assetId : item.asset.code === source.code)?.asset })),
  ];
}
