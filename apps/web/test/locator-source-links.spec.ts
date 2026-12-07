import { assignedAssetIds, assetLinkOptions, type ReportedEquipment } from '../src/features/asset-locator/application/asset-link-options';
import type { Asset, Scene, SearchResults } from '../src/features/asset-locator/domain/models';
import { emptyContent } from '../src/features/asset-locator/domain/models';
import { locatorSourceEquipment } from '../src/host/locator-source-equipment';
import type { LocatorApplication } from '../src/features/asset-locator/application/locator';
import type { AssetsApplication } from '../src/features/assets/application/assets';

const source: ReportedEquipment = { namespace: 'analytics', sourceId: 'source', code: '=SENSOR', sector: 'Hall', area: 'Area', departmentId: 'hall', areaId: 'area' };
const asset = (id: string, code = id): Asset => ({ id, code, name: code, locationId: '', status: 'unverified' });
const page = (...assets: Asset[]): SearchResults => ({ results: assets.map(asset => ({ asset, placements: [] })), total: assets.length, limit: 200, problems: { items: [], coverage: [] } });
const scene = (id: string, links: [string, string][]): Scene => ({ id, revision: 1, authorId: 'admin', createdAt: '', updatedAt: '', content: { ...emptyContent(), components: links.map(([id, assetId]) => ({ id, assetId } as Scene['content']['components'][number])) } });

test('available choices exclude other saved scenes and unsaved links, retaining the current component and released draft links', () => {
  const current = scene('current', [['selected', 'retain'], ['other', 'released']]);
  const other = scene('other', [['elsewhere', 'placed']]);
  const draft = scene('current', [['selected', 'retain'], ['other', 'draft-assigned']]);
  const assigned = assignedAssetIds([current, other], current.id, draft.content.components, 'selected');
  expect(assigned).toEqual(['placed', 'draft-assigned']);
  const options = assetLinkOptions(page(asset('placed'), asset('retain'), asset('released'), asset('draft-assigned'), asset('unplaced')), [], assigned);
  expect(options.map(option => option.asset?.id)).toEqual(['retain', 'released', 'unplaced']);
  expect(assignedAssetIds([current], current.id, scene('current', [['selected', 'same'], ['other', 'same']]).content.components, 'selected')).toEqual(['same']);
});

test('reported codes absent from the registry become explicit source options; unplaced existing identities are reused', () => {
  expect(assetLinkOptions(page(), [source], [])).toEqual([{ source, asset: undefined }]);
  const existing = asset('existing', source.code);
  expect(assetLinkOptions(page(existing), [source], [])).toEqual([{ source, asset: existing }]);
  expect(assetLinkOptions(page(existing), [source], ['existing'])).toEqual([]);
  expect(assetLinkOptions(page(existing), [{ ...source, assetId: existing.id, state: 'mapped' }], ['existing'])).toEqual([]);
});

test('fresh search placements hide assignments made in another scene after loading, while the current draft may release a saved link', () => {
  const response = page(asset('id', source.code));
  response.results[0].placements = [{ sceneId: 'new-scene', sceneName: 'New scene', componentId: 'sensor', label: 'Sensor', verification: 'provisional' }];
  expect(assetLinkOptions(response, [source], [], 'current')).toEqual([]);
  expect(assetLinkOptions(response, [source], [], 'new-scene')).toEqual([{ source, asset: response.results[0].asset }]);
});

test('reviewed ambiguity, foreign aliases and truncated registries never offer duplicate source registration', () => {
  for (const state of ['ambiguous', 'pending', 'rejected'] as const)
    expect(assetLinkOptions(page(), [{ ...source, state }], [])).toEqual([]);
  expect(assetLinkOptions(page(asset('foreign', 'OTHER')), [{ ...source, assetId: 'foreign', state: 'mapped' }], [])).toEqual([{ asset: asset('foreign', 'OTHER') }]);
  expect(assetLinkOptions(page(), [{ ...source, assetId: 'omitted', state: 'mapped' }], [])).toEqual([]);
  expect(assetLinkOptions({ ...page(), total: 200 }, [source], [])).toEqual([]);
});

test('host lookup searches a partial code across source contexts and preserves exact reviewed identity states', async () => {
  const second = { ...source, code: '=SENSOR2', sector: 'Other hall' };
  const assets = { equipmentCatalog: jest.fn(async () => ({ candidates: [source, second, { ...source, namespace: 'site-equipment' }], nextCursor: '' })) };
  const locator = { locateEquipment: jest.fn(async (input: { codes: string[] }) => ({ equipment: input.codes.map(code => ({ code, state: 'mapped', assetId: code })), scenes: [], referenceDimensions: [] })) };
  const found = await locatorSourceEquipment(assets as unknown as AssetsApplication, locator as unknown as LocatorApplication, '=SEN');
  expect(assets.equipmentCatalog).toHaveBeenCalledWith({ locationId: '', search: '=SEN', cursor: '' });
  expect(locator.locateEquipment).toHaveBeenCalledTimes(2);
  expect(found).toEqual([{ ...source, assetId: source.code, state: 'mapped' }, { ...second, assetId: second.code, state: 'mapped' }]);
  await expect(locatorSourceEquipment(assets as unknown as AssetsApplication, locator as unknown as LocatorApplication, '')).resolves.toEqual([]);
  assets.equipmentCatalog.mockRejectedValueOnce(new Error('Source unavailable'));
  await expect(locatorSourceEquipment(assets as unknown as AssetsApplication, locator as unknown as LocatorApplication, '=SEN')).rejects.toThrow('Source unavailable');
});
