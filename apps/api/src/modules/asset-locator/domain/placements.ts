import { LocatorError, type Scene } from './locator';

/** Reject new conflicting links; retained legacy links may still be renamed or repaired. */
export function assertUniqueAssetPlacements(scene: Scene, currentScenes: readonly Scene[]): void {
  const previous = new Map(currentScenes.find(current => current.id === scene.id)?.content.components.map(component => [component.id, component.assetId]));
  const elsewhere = new Set(currentScenes.filter(current => current.id !== scene.id)
    .flatMap(current => current.content.components.map(component => component.assetId)).filter(Boolean));
  const claims = new Map<string, string[]>();
  for (const component of scene.content.components) {
    if (!component.assetId) continue;
    const ids = claims.get(component.assetId) ?? [];
    ids.push(component.id);
    claims.set(component.assetId, ids);
  }
  for (const [assetId, ids] of claims) {
    if ((ids.length > 1 || elsewhere.has(assetId)) && ids.some(id => previous.get(id) !== assetId))
      throw new LocatorError('locator_asset_already_placed');
  }
}
