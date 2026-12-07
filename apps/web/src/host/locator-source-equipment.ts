import type { AssetsApplication } from '../features/assets/application/assets';
import type { LocatorApplication } from '../features/asset-locator/application/locator';
import type { ReportedEquipment } from '../features/asset-locator/application/asset-link-options';

/** Compose source-owned candidates with Locator's exact reviewed identity lookup. */
export async function locatorSourceEquipment(assets: AssetsApplication, locator: LocatorApplication, search: string): Promise<ReportedEquipment[]> {
  if (!search) return [];
  const page = await assets.equipmentCatalog({ locationId: '', search, cursor: '' });
  const groups = new Map<string, ReportedEquipment[]>();
  for (const source of page.candidates) {
    if (source.namespace !== 'analytics') continue;
    const key = JSON.stringify([source.sector, source.area]);
    groups.set(key, [...(groups.get(key) ?? []), source]);
  }
  const analytical = await Promise.all([...groups.values()].map(async candidates => {
    const { sector, area } = candidates[0];
    const result = await locator.locateEquipment({ sector, area, codes: [...new Set(candidates.map(source => source.code))] });
    return candidates.map(source => {
      const identity = result.equipment.find(item => item.code === source.code);
      if (!identity) throw new Error('Equipment identity is unavailable. Retry the search.');
      return { ...source, assetId: identity.assetId, state: identity.state };
    });
  }));
  return analytical.flat();
}
