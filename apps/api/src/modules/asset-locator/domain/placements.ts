import { LocatorError, type Scene } from './locator';

/** Historical revisions are excluded; only current scene snapshots claim a point. */
export function assertUniqueAssetPlacements(scene: Scene, currentScenes: readonly Scene[]): void {
  const claimed = new Set<string>();
  for (const component of scene.content.components) {
    if (!component.assetId) continue;
    if (claimed.has(component.assetId)) throw new LocatorError('locator_asset_already_placed');
    claimed.add(component.assetId);
  }
  for (const other of currentScenes) {
    if (other.id === scene.id) continue;
    if (other.content.components.some(component => component.assetId && claimed.has(component.assetId)))
      throw new LocatorError('locator_asset_already_placed');
  }
}
