import { Locator, type Store, type Transaction, type References } from '../src/modules/asset-locator/application/locator';
import { demonstration, LocatorError, validContent, type Scene, type Revision, type Asset, type Reference } from '../src/modules/asset-locator/domain/locator';

test('circular profiles preserve exact radius/sweep and groups across revisions, old clients and conversion', async () => {
  const h = harness(), content = demonstration();
  const circularCurve = { angle: 360, outerRadius: .08, rollerLength: .025, rollerDiameter: .002 };
  content.components = [{ ...content.components[0], kind: 'roller-curve', height: .01, circularCurve,
    rollerGroups: [{ rollerCount: 32, motorRoller: 3 }] }];
  const first = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Closed circular curve', content });
  const legacy = structuredClone(first.content); delete legacy.components[0].circularCurve;
  const second = await h.app.save('manager', { id: first.id, expectedRevision: 1, note: 'Older client', content: legacy });
  expect(second.content.components[0].circularCurve).toEqual(circularCurve);
  const changed = structuredClone(second.content); changed.components[0].circularCurve!.angle = 75.5;
  changed.components[0].circularCurve!.outerRadius = .1;
  const third = await h.app.save('manager', { id: first.id, expectedRevision: 2, note: 'Change sweep and radius', content: changed });
  expect((await h.app.detail('manager', third.id)).scene.content.components[0].circularCurve).toMatchObject({ angle: 75.5, outerRadius: .1 });
  expect(h.revisions[0].scene.content.components[0].circularCurve).toEqual(circularCurve);
  const converted = structuredClone(third.content); converted.components[0].kind = 'roller-s-curve'; delete converted.components[0].circularCurve;
  const last = await h.app.save('manager', { id: first.id, expectedRevision: 3, note: 'Convert kind', content: converted });
  expect(last.content.components[0]).not.toHaveProperty('circularCurve');
});

test('circular admission rejects malformed geometry, incompatible kinds and impossible closed counts', () => {
  const content = demonstration(), component = { ...content.components[0], kind: 'roller-curve', height: .01 };
  const profile = { angle: 360, outerRadius: .08, rollerLength: .025, rollerDiameter: .002 };
  const validate = (circularCurve: unknown, extra: object = {}) => validContent({ ...content, components: [{ ...component, circularCurve, ...extra }] });
  for (const angle of [0, 361, NaN, Infinity, '90', null]) expect(() => validate({ ...profile, angle })).toThrow(LocatorError);
  for (const key of ['outerRadius', 'rollerLength', 'rollerDiameter']) for (const value of [0, -1, NaN, Infinity, '1'])
    expect(() => validate({ ...profile, [key]: value })).toThrow(LocatorError);
  for (const invalid of [{ ...profile, outerRadius: .51 }, { ...profile, rollerLength: .08 }, { ...profile, rollerDiameter: .0031 },
    { ...profile, extra: true }, null, { angle: 90 }]) expect(() => validate(invalid)).toThrow(LocatorError);
  expect(() => validate(profile, { kind: 'roller-s-curve' })).toThrow(LocatorError);
  expect(() => validate(profile, { rollerDimensions: { diameter: .002, length: .01 } })).toThrow(LocatorError);
  expect(() => validate(profile, { rollerGroups: [{ rollerCount: 2, motorRoller: null }] })).toThrow(LocatorError);
  for (const angle of [1, 45, 90, 180, 270, 360]) expect(validate({ ...profile, angle }).components[0].circularCurve?.angle).toBe(angle);
});

test('explicit circular conversion replaces the legacy roller dimensions without resurrecting them', async () => {
  const h = harness(), content = demonstration();
  content.components = [{ ...content.components[0], kind: 'roller-curve', height: .01, rollerDimensions: { diameter: .005, length: .02 } }];
  const first = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Legacy ellipse', content });
  const edited = structuredClone(first.content); delete edited.components[0].rollerDimensions;
  edited.components[0].circularCurve = { angle: 90, outerRadius: .08, rollerLength: .025, rollerDiameter: .002 };
  const second = await h.app.save('manager', { id: first.id, expectedRevision: 1, note: 'Configure true circle', content: edited });
  expect(second.content.components[0]).not.toHaveProperty('rollerDimensions');
  expect(h.revisions[0].scene.content.components[0].rollerDimensions).toEqual({ diameter: .005, length: .02 });
});

test('transport endpoint heights and exact leg counts survive revisions, omission and compatible conversion', async () => {
  const h = harness(), content = demonstration();
  const profile = { startHeight: .2, endHeight: .4, legCount: 5 };
  content.components = [{ ...content.components[0], kind: 'conveyor', transportProfile: profile }];
  const first = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Inclined conveyor', content });
  const legacy = structuredClone(first.content); delete legacy.components[0].transportProfile;
  legacy.components[0].kind = 'roller-conveyor';
  const second = await h.app.save('manager', { id: first.id, expectedRevision: 1, note: 'Legacy edit', content: legacy });
  expect(second.content.components[0].transportProfile).toEqual(profile);
  const edit = structuredClone(second.content); edit.components[0].transportProfile!.legCount = 0;
  const third = await h.app.save('manager', { id: first.id, expectedRevision: 2, note: 'Remove legs', content: edit });
  expect(third.content.components[0].transportProfile?.legCount).toBe(0);
  expect(h.revisions[0].scene.content.components[0].transportProfile).toEqual(profile);
  const converted = structuredClone(third.content); converted.components[0].kind = 'sensor'; delete converted.components[0].transportProfile;
  const last = await h.app.save('manager', { id: first.id, expectedRevision: 3, note: 'Convert', content: converted });
  expect(last.content.components[0]).not.toHaveProperty('transportProfile');
});

test('transport profiles reject incompatible kinds, invalid heights, fractional counts and unknown fields', () => {
  const component = { ...demonstration().components[0], kind: 'conveyor', height: .02 };
  const validate = (transportProfile: unknown, kind = 'conveyor') => validContent({ ...demonstration(), components: [{ ...component, kind, transportProfile }] });
  const profile = { startHeight: .1, endHeight: .2, legCount: 4 };
  for (const legCount of [-1, 65, 1.5, NaN, Infinity, '4']) expect(() => validate({ ...profile, legCount })).toThrow(LocatorError);
  for (const height of [0, -.1, .019, 1.01, NaN, Infinity, null]) for (const key of ['startHeight', 'endHeight'])
    expect(() => validate({ ...profile, [key]: height })).toThrow(LocatorError);
  expect(() => validate({ ...profile, extra: true })).toThrow(LocatorError);
  expect(() => validate(profile, 'sensor')).toThrow(LocatorError);
  for (const legCount of [0, 1, 5, 64]) expect(validate({ ...profile, legCount }).components[0].transportProfile?.legCount).toBe(legCount);
});

test('belt junction settings survive immutable revisions and omission, and clear on conversion', async () => {
  const h = harness(), content = demonstration();
  content.components = [{ ...content.components[0], kind: 'belt-junction', junctionLayout: { count: 11, angle: 60, side: 'right' } }];
  const first = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Create junction', content });
  const legacy = structuredClone(first.content); delete legacy.components[0].junctionLayout;
  const second = await h.app.save('manager', { id: first.id, expectedRevision: 1, note: 'Legacy edit', content: legacy });
  expect(second.content.components[0].junctionLayout).toEqual({ count: 11, angle: 60, side: 'right' });
  const edited = structuredClone(second.content); edited.components[0].junctionLayout = { count: 8, angle: 52.5, side: 'left' };
  const third = await h.app.save('manager', { id: first.id, expectedRevision: 2, note: 'Change angle', content: edited });
  expect(h.revisions[0].scene.content.components[0].junctionLayout).toEqual({ count: 11, angle: 60, side: 'right' });
  expect((await h.app.detail('manager', third.id)).scene.content.components[0].junctionLayout?.angle).toBe(52.5);
  const converted = structuredClone(third.content); converted.components[0].kind = 'conveyor'; delete converted.components[0].junctionLayout;
  const last = await h.app.save('manager', { id: first.id, expectedRevision: 3, note: 'Convert', content: converted });
  expect(last.content.components[0]).not.toHaveProperty('junctionLayout');
});

test.each([0, 90])('junction endpoint %s survives save/reload and immutable revisions', async angle => {
  const h = harness(), content = demonstration();
  content.components = [{ ...content.components[0], kind: 'belt-junction', junctionLayout: { count: 8, angle, side: 'left' } }];
  const first = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Endpoint angle', content });
  expect((await h.app.detail('manager', first.id)).scene.content.components[0].junctionLayout?.angle).toBe(angle);
  const edited = structuredClone(first.content); edited.components[0].junctionLayout!.angle = 52.5;
  await h.app.save('manager', { id: first.id, expectedRevision: 1, note: 'Fractional angle', content: edited });
  expect(h.revisions[0].scene.content.components[0].junctionLayout?.angle).toBe(angle);
});

test('junction admission rejects incompatible, malformed and out-of-range layouts', () => {
  const component = { ...demonstration().components[0], kind: 'belt-junction' };
  const validate = (junctionLayout: unknown, kind = 'belt-junction') => validContent({ ...demonstration(), components: [{ ...component, kind, junctionLayout }] });
  const layout = { count: 8, angle: 45, side: 'left' };
  for (const count of [0, 33, 2.5, NaN, Infinity, '8']) expect(() => validate({ ...layout, count })).toThrow(LocatorError);
  for (const angle of [-.01, 90.01, NaN, Infinity, '45']) expect(() => validate({ ...layout, angle })).toThrow(LocatorError);
  for (const side of ['', 'up', null]) expect(() => validate({ ...layout, side })).toThrow(LocatorError);
  for (const value of [null, [], { ...layout, extra: true }, { count: 8, angle: 45 }]) expect(() => validate(value)).toThrow(LocatorError);
  expect(() => validate(layout, 'multi-belt')).toThrow(LocatorError);
  for (const count of [1, 32]) for (const angle of [0, .1, 20, 30, 45, 52.5, 60, 70, 89.9, 90]) for (const side of ['left', 'right'])
    expect(validate({ count, angle, side }).components[0].junctionLayout).toEqual({ count, angle, side });
  expect(validContent({ ...demonstration(), components: [component] }).components[0]).not.toHaveProperty('junctionLayout');
});

test('multi-belt layouts persist in immutable revisions and survive legacy omission', async () => {
  const h = harness(), content = demonstration();
  content.components = [{ ...content.components[0], kind: 'multi-belt', depth: .06, beltLayout: { count: 5, width: .008 } }];
  const first = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Create multi-belt section', content });
  const legacy = structuredClone(first.content); delete legacy.components[0].beltLayout;
  const second = await h.app.save('manager', { id: first.id, expectedRevision: 1, note: 'Legacy label edit', content: legacy });
  expect((await h.app.detail('manager', second.id)).scene.content.components[0].beltLayout).toEqual({ count: 5, width: .008 });
  expect(h.revisions[0].scene.content.components[0].beltLayout).toEqual({ count: 5, width: .008 });
  const tooNarrow = structuredClone(second.content); delete tooNarrow.components[0].beltLayout; tooNarrow.components[0].depth = .02;
  await expect(h.app.save('manager', { id: first.id, expectedRevision: 2, note: 'Invalid retained belt fit', content: tooNarrow })).rejects.toMatchObject({ code: 'invalid_locator' });
  const converted = structuredClone(second.content); converted.components[0].kind = 'conveyor'; delete converted.components[0].beltLayout;
  expect((await h.app.save('manager', { id: first.id, expectedRevision: 2, note: 'Convert to a single belt', content: converted })).content.components[0]).not.toHaveProperty('beltLayout');
});
test('multi-belt admission checks count, finite width, available footprint and geometry ownership', () => {
  const component = { ...demonstration().components[0], kind: 'multi-belt', depth: .08 };
  const validate = (beltLayout: unknown, kind = 'multi-belt') => validContent({ ...demonstration(), components: [{ ...component, kind, beltLayout }] });
  for (const count of [0, 33, 1.5, NaN, Infinity]) expect(() => validate({ count, width: .001 })).toThrow(LocatorError);
  for (const width of [0, -.01, NaN, Infinity, .03]) expect(() => validate({ count: 3, width })).toThrow(LocatorError);
  expect(() => validate({ count: 4, width: .01, extra: true })).toThrow(LocatorError);
  expect(() => validate({ count: 4, width: .01 }, 'conveyor')).toThrow(LocatorError);
  expect(validate({ count: 1, width: .08 }).components[0].beltLayout).toEqual({ count: 1, width: .08 });
  expect(validate({ count: 32, width: .0025 }).components[0].beltLayout?.count).toBe(32);
  expect(validContent({ ...demonstration(), components: [component] }).components[0]).not.toHaveProperty('beltLayout');
});
const reference: Reference = { id: 'a'.repeat(64), name: 'Area drawing', group: 'Area group', sourcePath: 'External/Area.png', sha256: 'a'.repeat(64), width: 1600, height: 900, bytes: 24, importedAt: '2026-10-14T12:00:00.000Z', kind: 'schematic' };

test('saved links use catalog classification and later geometry corrections without classifying rejected drafts', async () => {
  const h = harness(), content = demonstration();
  content.components = [{ ...content.components[0], assetId: 'asset-a', kind: 'photoelectric-sensor' }];
  h.tx.classifyAsset = jest.fn(async () => {});
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Link sensor', content });
  expect(h.tx.classifyAsset).toHaveBeenLastCalledWith('asset-a', 'Photoelectric sensor', true);
  const moved = { ...saved.content, components: saved.content.components.map(c => ({ ...c, x: .7 })) };
  const next = await h.app.save('manager', { id: saved.id, expectedRevision: 1, note: 'Move only', content: moved });
  expect(h.tx.classifyAsset).toHaveBeenLastCalledWith('asset-a', 'Photoelectric sensor', false);
  h.tx.componentTypes = async () => [{ id: 'type-a', revision: 1, code: 'FX', name: 'Special drive', nameDe: '', kind: 'motor', source: 'Fixture', sourcePage: 7 }];
  const corrected = { ...next.content, components: next.content.components.map(c => ({ ...c, kind: 'motor' as const, componentTypeId: 'type-a' })) };
  await h.app.save('manager', { id: saved.id, expectedRevision: 2, note: 'Correct type', content: corrected });
  expect(h.tx.classifyAsset).toHaveBeenLastCalledWith('asset-a', 'Special drive', true);
  jest.mocked(h.tx.classifyAsset).mockClear();
  await expect(h.app.save('manager', { id: saved.id, expectedRevision: 1, note: 'Stale draft', content: corrected })).rejects.toMatchObject({ code: 'locator_conflict' });
  expect(h.tx.classifyAsset).not.toHaveBeenCalled();
});

test('scene save resolves pending registration through its transaction before claiming the canonical placement', async () => {
  const h = harness(), content = demonstration(), request = { key: 'retained-request' };
  content.components[0].assetId = 'pending-request'; content.components[0].label = 'Renamed before saving';
  h.tx.registerAsset = jest.fn(async input => { expect(input).toEqual(request); return h.assets[0]; });
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Commit draft link and scene together', content,
    registrations: [{ componentId: content.components[0].id, request }] });
  expect(saved.content.components[0]).toMatchObject({ assetId: 'asset-a', label: 'Renamed before saving' });
  expect(content.components[0].assetId).toBe('pending-request');
  expect(h.tx.registerAsset).toHaveBeenCalledTimes(1);
  expect(h.revisions[0].scene).toEqual(saved);
  const stale = { ...saved.content };
  await expect(h.app.save('manager', { id: saved.id, expectedRevision: 0, note: 'Stale draft', content: stale,
    registrations: [{ componentId: content.components[0].id, request }] })).rejects.toMatchObject({ code: 'locator_conflict' });
  expect(h.tx.registerAsset).toHaveBeenCalledTimes(1);
});

test('pending registration cannot target absent components or leave duplicate canonical points', async () => {
  const h = harness(), content = demonstration(); content.components[0].assetId = 'pending-request';
  h.tx.registerAsset = jest.fn(async () => h.assets[0]);
  for (const registrations of [[{ componentId: 'missing', request: {} }], [{ componentId: content.components[0].id, request: {} }, { componentId: content.components[0].id, request: {} }]])
    await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Invalid registration target', content, registrations })).rejects.toMatchObject({ code: 'invalid_locator' });
  expect(h.tx.registerAsset).not.toHaveBeenCalled();
  content.components[1].assetId = 'asset-a';
  await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Duplicate final identity', content,
    registrations: [{ componentId: content.components[0].id, request: {} }] })).rejects.toMatchObject({ code: 'locator_asset_already_placed' });
  expect(h.scenes.size).toBe(0); expect(h.revisions).toHaveLength(0);
});
test('one asset cannot claim two components in one scene or another current scene', async () => {
  const h = harness(), content = demonstration();
  content.components[0].assetId = 'asset-a';
  const duplicate = { ...content, components: [content.components[0], { ...content.components[0], id: 'second-point' }] };
  await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Duplicate points', content: duplicate }))
    .rejects.toMatchObject({ code: 'locator_asset_already_placed' });
  expect(h.scenes.size).toBe(0); expect(h.revisions).toHaveLength(0);
  const original = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'First point', content });
  await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Another scene', content }))
    .rejects.toMatchObject({ code: 'locator_asset_already_placed' });
  await expect(h.app.save('manager', { id: original.id, expectedRevision: 1, note: 'Duplicate in existing scene', content: duplicate }))
    .rejects.toMatchObject({ code: 'locator_asset_already_placed' });
  expect(h.scenes.size).toBe(1); expect(h.revisions).toHaveLength(1);
  expect(h.scenes.get(original.id)).toEqual(original);
});
test('moving a point or explicitly unlinking and relinking preserves immutable placement history', async () => {
  const h = harness(), content = demonstration(); content.components[0].assetId = 'asset-a';
  const original = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'First point', content });
  const moved = await h.app.save('manager', { id: original.id, expectedRevision: 1, note: 'Move same point',
    content: { ...content, components: content.components.map(component => ({ ...component, x: .7 })) } });
  expect(moved.content.components[0].assetId).toBe('asset-a');
  await h.app.save('manager', { id: original.id, expectedRevision: 2, note: 'Remove old link',
    content: { ...moved.content, components: moved.content.components.map(component => ({ ...component, assetId: '' })) } });
  const replacement = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Place elsewhere', content });
  expect((await h.app.locate('manager', 'asset-a')).results[0].placements.map(value => value.sceneId)).toEqual([replacement.id]);
  expect(h.revisions[0].scene).toEqual(original);
  expect(h.revisions[1].scene).toEqual(moved);
});
test('legacy conflicting scenes remain readable and can be repaired without blocking unrelated assets', async () => {
  const h = harness(), content = demonstration(); content.components[0].assetId = 'asset-a';
  const original = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Original point', content });
  const legacy = { ...structuredClone(original), id: 'legacy-duplicate' }; h.scenes.set(legacy.id, legacy);
  expect((await h.app.locate('manager', 'asset-a')).results[0].placements).toHaveLength(2);
  const renamed = structuredClone(content); renamed.components[0].label = 'Renamed existing component';
  const saved = await h.app.save('manager', { id: legacy.id, expectedRevision: 1, note: 'Rename retained link', content: renamed });
  expect(saved.content.components[0]).toMatchObject({ id: content.components[0].id, assetId: 'asset-a', label: 'Renamed existing component' });
  expect((await h.app.locate('manager', 'asset-a')).results[0].placements).toHaveLength(2);
  const replacement = structuredClone(renamed); replacement.components[0].id = 'replacement-point';
  await expect(h.app.save('manager', { id: legacy.id, expectedRevision: 2, note: 'Replace conflicting point', content: replacement }))
    .rejects.toMatchObject({ code: 'locator_asset_already_placed' });
  const unrelated = structuredClone(content); unrelated.components[0].assetId = 'asset-b';
  await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Different asset', content: unrelated });
  await h.app.save('manager', { id: legacy.id, expectedRevision: 2, note: 'Remove incorrect link',
    content: { ...content, components: content.components.map(component => ({ ...component, assetId: '' })) } });
  expect((await h.app.locate('manager', 'asset-a')).results[0].placements).toHaveLength(1);
  expect(h.scenes.get(original.id)).toEqual(original);
});

test('legacy duplicate links within one scene allow renaming but cannot be expanded or transferred', async () => {
  const h = harness(), content = demonstration(); content.components[0].assetId = 'asset-a';
  const original = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Original point', content });
  const legacy = structuredClone(original); legacy.content.components[1].assetId = 'asset-a'; h.scenes.set(legacy.id, legacy);
  const renamed = structuredClone(legacy.content); renamed.components[0].label = 'Updated name';
  const saved = await h.app.save('manager', { id: legacy.id, expectedRevision: 1, note: 'Rename existing point', content: renamed });
  expect(saved.content.components.map(component => component.assetId)).toEqual(legacy.content.components.map(component => component.assetId));
  expect(h.revisions[0].scene).toEqual(original);
  for (const index of [1, 2]) {
    const changed = structuredClone(saved.content);
    changed.components[index] = { ...changed.components[index], id: 'new-point', assetId: 'asset-a' };
    await expect(h.app.save('manager', { id: saved.id, expectedRevision: 2, note: 'New conflicting assignment', content: changed }))
      .rejects.toMatchObject({ code: 'locator_asset_already_placed' });
  }
  const repaired = structuredClone(saved.content); repaired.components[1].assetId = '';
  await h.app.save('manager', { id: saved.id, expectedRevision: 2, note: 'Remove duplicate', content: repaired });
  await expect(h.app.save('manager', { id: saved.id, expectedRevision: 3, note: 'Restore removed duplicate', content: saved.content }))
    .rejects.toMatchObject({ code: 'locator_asset_already_placed' });
});
function harness() { let actor = 'manager', manage = true, at = 0, sequence = 0; const scenes = new Map<string, Scene>(), revisions: Revision[] = []; const assets: Asset[] = [{ id: 'asset-a', code: 'A', name: 'Sensor A', locationId: 'area', status: 'unverified' }, { id: 'asset-b', code: 'B', name: 'Sensor B', locationId: 'area', status: 'validated' }]; const tx: Transaction = { get: async (id) => scenes.get(id) ?? null, canManage: true, scenes: async () => [...scenes.values()], save: async (s, r) => { scenes.set(s.id, structuredClone(s)); revisions.push(structuredClone(r)); }, history: async (id, before) => revisions.filter(r => r.scene.id === id && r.scene.revision < before).reverse().slice(0, 31), asset: async (id) => assets.find(a => a.id === id) ?? null, assets: async (needle) => assets.filter(a => a.code.includes(needle) || a.name.includes(needle)), problems: async (ids) => ({ items: ids.includes('asset-a') ? [{ assetId: 'asset-a', kind: 'handover', id: 'problem-a', title: 'Reported blockage', status: 'open', recordedAt: '2026-10-14T10:00:00.000Z' }] : [], coverage: [{ kind: 'handover', status: 'available' }, { kind: 'maintenance', status: 'not-authorized' }] }) }; const store: Store = { run: async (_actor, permission, work) => { if (_actor !== actor || permission === 'locator.manage' && !manage)
    throw new LocatorError('locator_denied'); tx.canManage = manage; return work(tx); } }; const references: References = { list: async () => [reference], bytes: async () => new Uint8Array([1]), components: async () => [{ ...demonstration().components[0], id: 'private-trace', note: 'Traced from a private schematic.' }] }; const app = new Locator(store, references, [{ id: 'area', label: 'Area', parentId: '' }], () => `scene-${++sequence}`, () => new Date(Date.UTC(2026, 9, 14, 12, 0, at++)).toISOString()); return { app, scenes, revisions, assets, deny: () => { manage = false; }, references, store, tx }; }
test('bootstrap creates idempotent provisional private scenes and preserves later edits', async () => { const h = harness(); expect((await h.app.bootstrap('manager')).created).toBe(2); expect((await h.app.bootstrap('manager')).created).toBe(0); const privateScene = await h.app.detail('manager', 'reference-' + reference.id); expect(privateScene.scene.content.components[0]).toMatchObject({ id: 'private-trace', elevation: null, assetId: '', verification: 'provisional' }); const changed = await h.app.save('manager', { id: privateScene.scene.id, expectedRevision: 1, note: 'Added review note', content: { ...privateScene.scene.content, description: 'Reviewed draft' } }); await h.app.bootstrap('manager'); expect((await h.app.detail('manager', changed.id)).scene.content.description).toBe('Reviewed draft'); expect(h.revisions).toHaveLength(3); });
test('scene edits retain immutable revisions and reject optimistic conflicts', async () => { const h = harness(); const content = demonstration(); const scene = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Create synthetic example', content }); const changed = await h.app.save('manager', { id: scene.id, expectedRevision: 1, note: 'Move a component', content: { ...content, components: content.components.map(c => ({ ...c, x: 0.4 })) } }); expect(changed.revision).toBe(2); expect(h.revisions[0].scene.content.components[0].x).toBe(0.35); await expect(h.app.save('manager', { id: scene.id, expectedRevision: 1, note: 'Stale change', content })).rejects.toMatchObject({ code: 'locator_conflict' }); expect(h.revisions).toHaveLength(2); });
test('exact asset links drive placement search; unplaced and authorized evidence are explicit', async () => { const h = harness(), content = demonstration(); content.components[0].assetId = 'asset-a'; const scene = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Explicit link', content }); const results = await h.app.search('manager', { search: '', unplacedOnly: true }); expect(results.results.map(r => r.asset.id)).toEqual(['asset-b']); const found = await h.app.search('manager', { search: 'A', unplacedOnly: false }); expect(found.results[0].placements[0].sceneId).toBe(scene.id); const detail = await h.app.detail('manager', scene.id); expect(detail.problems.items[0].title).toBe('Reported blockage'); expect(detail.problems.coverage[1].status).toBe('not-authorized'); });
test('unknown/retired asset references, unknown locations and private reference ids are rejected', async () => { const h = harness(), content = demonstration(); content.components[0].assetId = 'foreign-asset'; await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Invalid link', content })).rejects.toMatchObject({ code: 'invalid_locator' }); content.components[0].assetId = 'asset-a'; h.assets[0].status = 'retired'; await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Retired link', content })).rejects.toMatchObject({ code: 'invalid_locator' }); content.components[0].assetId = ''; content.locationId = 'foreign-area'; await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Invalid location', content })).rejects.toMatchObject({ code: 'invalid_locator' }); content.locationId = ''; content.referenceId = 'foreign-reference'; await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Invalid reference', content })).rejects.toMatchObject({ code: 'invalid_locator' }); expect(h.scenes.size).toBe(0); });
test('revoked management permits reads but denies saves/bootstrap', async () => { const h = harness(); await h.app.bootstrap('manager'); h.deny(); expect((await h.app.context('manager')).canManage).toBe(false); await expect(h.app.bootstrap('manager')).rejects.toMatchObject({ code: 'locator_denied' }); await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Denied', content: demonstration() })).rejects.toMatchObject({ code: 'locator_denied' }); });

test('uploading a reference requires current management before writing or recording its safe identity', async () => {
  const h = harness(), add = jest.fn(async () => reference), record = jest.fn(async () => undefined);
  expect((await h.app.context('manager')).canUploadReference).toBe(false);
  h.references.add = add; h.tx.recordReference = record;
  expect((await h.app.context('manager')).canUploadReference).toBe(true);
  const input = { name: 'Updated.png', group: 'Area', bytes: new Uint8Array(60) };
  expect(await h.app.uploadReference('manager', input)).toEqual(reference);
  expect(record).toHaveBeenCalledWith(reference.id, expect.any(String));
  await expect(h.app.uploadReference('manager', { ...input, bytes: new Uint8Array(4194305) })).rejects.toMatchObject({ code: 'invalid_locator' });
  h.deny();
  await expect(h.app.uploadReference('manager', input)).rejects.toMatchObject({ code: 'locator_denied' });
  expect(add).toHaveBeenCalledTimes(1); expect(record).toHaveBeenCalledTimes(1);
});

test('a reviewed reference change keeps explicit identities provisional and retains old image history', async () => {
  const h = harness(), replacement = { ...reference, id: 'c'.repeat(64), sha256: 'c'.repeat(64) };
  jest.spyOn(h.references, 'list').mockResolvedValue([reference, replacement]);
  const content = { ...demonstration(), referenceId: reference.id, widthMeters: 20 };
  content.components[0] = { ...content.components[0], assetId: 'asset-a', elevation: .1, verification: 'surveyed', note: 'Old-image position evidence' };
  const original = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Original image alignment', content });
  const next = { ...content, referenceId: replacement.id, widthMeters: null as number | null, scaleEstimate: null };
  const input = { id: original.id, expectedRevision: 1, note: 'Review replacement image alignment', content: next };
  await expect(h.app.save('manager', input)).rejects.toMatchObject({ code: 'invalid_locator' });
  await expect(h.app.save('manager', { ...input, referenceChange: { fromReferenceId: 'wrong', keepComponents: true } })).rejects.toMatchObject({ code: 'invalid_locator' });
  const saved = await h.app.save('manager', { ...input, referenceChange: { fromReferenceId: reference.id, keepComponents: true } });
  expect(saved.content.components).toEqual(content.components.map(component => ({ ...component, verification: 'provisional' })));
  expect(saved.content.referenceId).toBe(replacement.id); expect(saved.content.calibration).toBe('pending');
  expect(h.revisions[0].scene.content.referenceId).toBe(reference.id);
  expect(h.revisions[0].scene.content.components[0].assetId).toBe('asset-a');
  await expect(h.app.save('manager', { ...input, referenceChange: { fromReferenceId: reference.id, keepComponents: true } })).rejects.toMatchObject({ code: 'locator_conflict' });
  expect(h.revisions).toHaveLength(2);
});

test('empty-model reference replacement accepts fresh traces and rejects retained old identities', async () => {
  const h = harness(), replacement = { ...reference, id: 'd'.repeat(64), sha256: 'd'.repeat(64) };
  jest.spyOn(h.references, 'list').mockResolvedValue([reference, replacement]);
  const original = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Original model', content: { ...demonstration(), referenceId: reference.id } });
  const input = { id: original.id, expectedRevision: 1, note: 'Fresh image traces', referenceChange: { fromReferenceId: reference.id, keepComponents: false }, content: { ...original.content, referenceId: replacement.id } };
  await expect(h.app.save('manager', input)).rejects.toMatchObject({ code: 'invalid_locator' });
  const fresh = { ...original.content.components[0], id: 'new-trace' };
  expect((await h.app.save('manager', { ...input, content: { ...input.content, components: [fresh] } })).content.components).toEqual([fresh]);
});
test('finite coordinates, unique components, survey evidence and exact input shape are enforced', () => { const content = demonstration(); for (const invalid of [NaN, Infinity, -.1, 1.1])
  expect(() => validContent({ ...content, components: [{ ...content.components[0], x: invalid }] })).toThrow(LocatorError); expect(() => validContent({ ...content, components: [content.components[0], content.components[0]] })).toThrow(LocatorError); expect(() => validContent({ ...content, calibration: 'surveyed', surveyNote: '' })).toThrow(LocatorError); expect(() => validContent({ ...content, components: [{ ...content.components[0], verification: 'surveyed' }] })).toThrow(LocatorError); expect(() => validContent({ ...content, hidden: true })).toThrow(LocatorError); });

test('viewer context exposes schematic dimensions without private reference provenance', async () => {
  const h = harness();
  const legend = { ...reference, id: 'b'.repeat(64), name: 'Private legend', kind: 'legend' as const };
  jest.spyOn(h.references, 'list').mockResolvedValue([reference, legend]);
  expect((await h.app.context('manager')).references).toEqual([reference, legend]);
  h.deny();
  const context = await h.app.context('manager');
  expect(context.canManage).toBe(false);
  expect(context.references).toEqual([]);
  expect(context.referenceDimensions).toEqual([{ id: reference.id, width: 1600, height: 900 }]);
});
test('private image delivery requires the management operation and current management capability', async () => {
  const h = harness();
  const run = jest.spyOn(h.store, 'run');
  const list = jest.spyOn(h.references, 'list');
  const bytes = jest.spyOn(h.references, 'bytes');
  await expect(h.app.reference('manager', reference.id)).resolves.toEqual(new Uint8Array([1]));
  expect(run).toHaveBeenLastCalledWith('manager', 'locator.manage', expect.any(Function));
  list.mockClear();
  bytes.mockClear();
  h.deny();
  await expect(h.app.reference('manager', reference.id)).rejects.toMatchObject({ code: 'locator_denied' });
  expect(list).not.toHaveBeenCalled();
  expect(bytes).not.toHaveBeenCalled();
  run.mockImplementation(async (_actor, _permission, work) => work({ ...h.tx, canManage: false }));
  await expect(h.app.reference('manager', reference.id)).rejects.toMatchObject({ code: 'locator_denied' });
  expect(list).not.toHaveBeenCalled();
  expect(bytes).not.toHaveBeenCalled();
});

test('S-curve templates save and return with stable component identity and provisional evidence', async () => {
  const h = harness(), content = demonstration();
  const template = (await h.app.context('manager')).componentCatalog.find(component => component.kind === 's-curve');
  expect(template).toBeDefined();
  const component = { ...content.components[0], ...template!, id: 'opposing-bends', kind: 's-curve' as const };
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Represent opposing bends from a schematic', content: { ...content, components: [component] } });
  const detail = await h.app.detail('manager', saved.id);
  expect(detail.scene.content.components).toEqual([component]);
  expect(h.revisions[0].scene.content.components[0]).toMatchObject({ kind: 's-curve', assetId: '', elevation: null, verification: 'provisional' });
});

test('roller conveyors are catalogued and a targeted conversion retains identity, links and earlier belt revisions', async () => {
  const h = harness(), content = demonstration();
  const context = await h.app.context('manager');
  expect(context.componentCatalog.find(component => component.kind === 'roller-conveyor')).toMatchObject({ width: .25, depth: .035, height: .025 });
  content.components[0].assetId = 'asset-a';
  const original = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Original mixed scene', content });
  const converted = { ...content.components[0], kind: 'roller-conveyor' as const };
  const updated = await h.app.save('manager', { id: original.id, expectedRevision: 1, note: 'Represent the reviewed roller segment', content: { ...content, components: [converted, ...content.components.slice(1)] } });
  const detail = await h.app.detail('manager', updated.id);
  expect(detail.scene.content.components).toEqual([converted, ...content.components.slice(1)]);
  expect(h.revisions[0].scene.content.components[0].kind).toBe('conveyor');
  expect((await h.app.locate('manager', 'asset-a')).results[0].placements[0].componentId).toBe(converted.id);
  await expect(h.app.save('manager', { id: original.id, expectedRevision: 1, note: 'Stale conversion', content })).rejects.toMatchObject({ code: 'locator_conflict' });
  h.deny();
  await expect(h.app.save('manager', { id: original.id, expectedRevision: 2, note: 'Denied conversion', content })).rejects.toMatchObject({ code: 'locator_denied' });
});

test('drive groups and chosen motors round trip, survive legacy edits, and clear only explicitly', async () => {
  const h = harness(), content = demonstration();
  const component = { ...content.components[0], kind: 'roller-conveyor' as const, rollerGroups: [{ rollerCount: 8, motorRoller: 4 }, { rollerCount: 10, motorRoller: null }] };
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Configure independent drive groups', content: { ...content, components: [component] } });
  expect((await h.app.detail('manager', saved.id)).scene.content.components).toEqual([component]);
  const { rollerGroups, ...legacy } = component;
  const edited = await h.app.save('manager', { id: saved.id, expectedRevision: 1, note: 'Legacy label edit', content: { ...content, components: [{ ...legacy, label: 'Reviewed label' }] } });
  expect(edited.content.components[0].rollerGroups).toEqual(rollerGroups);
  const cleared = await h.app.save('manager', { id: saved.id, expectedRevision: 2, note: 'Clear drive configuration', content: { ...content, components: [{ ...component, rollerGroups: [] }] } });
  expect(cleared.content.components[0].rollerGroups).toEqual([]);
  expect(h.revisions[0].scene.content.components[0].rollerGroups).toEqual(rollerGroups);
  const belt = await h.app.save('manager', { id: saved.id, expectedRevision: 3, note: 'Reclassify as belt', content: { ...content, components: [{ ...legacy, kind: 'conveyor' }] } });
  expect(belt.content.components[0]).not.toHaveProperty('rollerGroups');
});

test('drive-group admission rejects invalid shapes, motor indexes and unbounded detail', () => {
  const content = demonstration(), roller = { ...content.components[0], kind: 'roller-conveyor' };
  const check = (rollerGroups: unknown) => validContent({ ...content, components: [{ ...roller, rollerGroups }] });
  for (const invalid of [null, {}, [{ rollerCount: 8 }], [{ rollerCount: 8, motorRoller: null, extra: true }],
    ...[0, 65, 8.5, NaN, Infinity, '8'].map(rollerCount => [{ rollerCount, motorRoller: null }]),
    ...[0, 9, 1.5, NaN, Infinity, '2'].map(motorRoller => [{ rollerCount: 8, motorRoller }]),
    Array.from({ length: 33 }, () => ({ rollerCount: 2, motorRoller: null })),
    Array.from({ length: 5 }, () => ({ rollerCount: 64, motorRoller: null }))]) {
    expect(() => check(invalid)).toThrow(LocatorError);
  }
  expect(check([{ rollerCount: 8, motorRoller: 8 }, { rollerCount: 10, motorRoller: 1 }]).components[0].rollerGroups).toHaveLength(2);
  expect(check([]).components[0].rollerGroups).toEqual([]);
  expect(() => validContent({ ...content, components: [{ ...content.components[0], rollerGroups: [] }] })).toThrow(LocatorError);
});

test('single/custom roller groups persist and survive legacy changes between curved variants', async () => {
  const h = harness(), content = demonstration();
  const component = { ...content.components[0], kind: 'roller-curve' as const, rollerGroups: [{ rollerCount: 1, motorRoller: 1 }, { rollerCount: 6, motorRoller: null }, { rollerCount: 11, motorRoller: 7 }] };
  const catalog = (await h.app.context('manager')).componentCatalog;
  for (const kind of ['roller-curve', 'roller-s-curve']) expect(catalog.find(template => template.kind === kind)).toMatchObject({ width: .12, depth: .12 });
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Curved grouped rollers', content: { ...content, components: [component] } });
  expect((await h.app.detail('manager', saved.id)).scene.content.components).toEqual([component]);
  const { rollerGroups, ...legacy } = component;
  const changed = await h.app.save('manager', { id: saved.id, expectedRevision: 1, note: 'Legacy change to opposing curves', content: { ...content, components: [{ ...legacy, kind: 'roller-s-curve' }] } });
  expect(changed.content.components[0].rollerGroups).toEqual(rollerGroups);
  expect(h.revisions[0].scene.content.components[0].kind).toBe('roller-curve');
});

test('negative schematic elevations round trip without weakening bounds or surveyed-placement evidence', async () => {
  const h = harness(), content = demonstration();
  content.components[0].elevation = -.2;
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Position a provisional drive below the reference plane', content });
  expect((await h.app.detail('manager', saved.id)).scene.content.components[0].elevation).toBe(-.2);
  expect(h.revisions[0].scene.content.components[0].elevation).toBe(-.2);
  for (const elevation of [-1, 0, 1, null]) {
    expect(validContent({ ...content, components: [{ ...content.components[0], elevation }] }).components[0].elevation).toBe(elevation);
  }
  for (const elevation of [-1.001, 1.001, NaN, Infinity, -Infinity]) {
    await expect(h.app.save('manager', { id: saved.id, expectedRevision: 1, note: 'Invalid height', content: { ...content, components: [{ ...content.components[0], elevation }] } })).rejects.toMatchObject({ code: 'invalid_locator' });
  }
  expect(h.revisions).toHaveLength(1);
  expect(() => validContent({ ...content, components: [{ ...content.components[0], verification: 'surveyed', assetId: '', note: '' }] })).toThrow(LocatorError);
});

test('tapered roller counts survive revisions and older clients without admitting Poly-V configurations', async () => {
  const h = harness(), content = demonstration();
  const component = { ...content.components[0], kind: 'tapered-roller-curve' as const, rollerCount: 37 };
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Tapered curve', content: { ...content, components: [component] } });
  expect((await h.app.detail('manager', saved.id)).scene.content.components[0]).toEqual(component);
  const { rollerCount, ...legacy } = component;
  const edited = await h.app.save('manager', { id: saved.id, expectedRevision: 1, note: 'Legacy label edit', content: { ...content, components: [{ ...legacy, label: 'Renamed curve' }] } });
  expect(edited.content.components[0]).toMatchObject({ rollerCount, label: 'Renamed curve', id: component.id });
  expect(h.revisions[0].scene.content.components[0].rollerCount).toBe(37);
  for (const count of [0, 257, 1.5, null, '8', NaN, Infinity])
    expect(() => validContent({ ...content, components: [{ ...component, rollerCount: count }] })).toThrow(LocatorError);
  for (const count of [1, 256]) expect(validContent({ ...content, components: [{ ...component, rollerCount: count }] }).components[0].rollerCount).toBe(count);
  expect(() => validContent({ ...content, components: [{ ...component, kind: 'roller-curve' }] })).toThrow(LocatorError);
  expect(() => validContent({ ...content, components: [{ ...component, rollerGroups: [] }] })).toThrow(LocatorError);
  const changed = await h.app.save('manager', { id: saved.id, expectedRevision: 2, note: 'Explicit kind change', content: { ...content, components: [{ ...legacy, kind: 'curve' }] } });
  expect(changed.content.components[0]).not.toHaveProperty('rollerCount');
});

test('optional metric scale survives revisions and legacy saves without changing normalized geometry', async () => {
  const h = harness(), content = demonstration();
  const original = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Original unscaled scene', content });
  const scaled = await h.app.save('manager', { id: original.id, expectedRevision: 1, note: 'Known reference establishes scene width', content: { ...content, widthMeters: 15 } });
  expect(scaled.content.widthMeters).toBe(15); expect(scaled.content.components).toEqual(content.components);
  expect((await h.app.detail('manager', scaled.id)).scene.content.widthMeters).toBe(15);
  expect(h.revisions[0].scene.content).not.toHaveProperty('widthMeters');
  const legacy = await h.app.save('manager', { id: original.id, expectedRevision: 2, note: 'Older client edits a description', content: { ...content, description: 'Edited through a legacy client' } });
  expect(legacy.content.widthMeters).toBe(15);
  const cleared = await h.app.save('manager', { id: original.id, expectedRevision: 3, note: 'Explicitly clear the reference scale', content: { ...legacy.content, widthMeters: null } });
  expect(cleared.content.widthMeters).toBeNull();
  h.deny();
  await expect(h.app.save('manager', { id: original.id, expectedRevision: 4, note: 'Denied scale change', content: { ...content, widthMeters: 10 } })).rejects.toMatchObject({ code: 'locator_denied' });
});

test('metric scale rejects invalid metadata and never turns a reference length into surveyed placement', async () => {
  const h = harness(), content = demonstration();
  for (const widthMeters of [0, -.1, .099, 10001, NaN, Infinity, '10', {}]) {
    expect(() => validContent({ ...content, widthMeters })).toThrow(LocatorError);
  }
  for (const widthMeters of [.1, 10000, null]) expect(validContent({ ...content, widthMeters }).widthMeters).toBe(widthMeters);
  expect(() => validContent({ ...content, widthMeters: 10, extra: true })).toThrow(LocatorError);
  const surveyed = { ...content, calibration: 'surveyed' as const, surveyNote: 'Existing evidence', components: [{ ...content.components[0], elevation: .2, assetId: 'asset-a', verification: 'surveyed' as const }] };
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Set provisional scale', content: { ...surveyed, widthMeters: 10 } });
  expect(saved.content.calibration).toBe('pending');
  expect(saved.content.components[0]).toMatchObject({ assetId: 'asset-a', elevation: .2, verification: 'provisional' });
});

test('assumed-width provenance is retained on legacy saves, cleared with scale, and cannot claim a survey', async () => {
  const h = harness(), content = demonstration();
  h.references.assumedConveyorWidthMeters = async () => .52;
  expect((await h.app.context('manager')).assumedConveyorWidthMeters).toBe(.52);
  const scaleEstimate = { referenceWidthMeters: .52, referenceComponentId: content.components[0].id };
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Approximate width reference', content: { ...content, widthMeters: 26, scaleEstimate, calibration: 'surveyed', surveyNote: 'This is still only an estimate' } });
  expect(saved.content).toMatchObject({ widthMeters: 26, scaleEstimate, calibration: 'pending' });
  const legacy = await h.app.save('manager', { id: saved.id, expectedRevision: 1, note: 'Legacy save', content });
  expect(legacy.content.scaleEstimate).toEqual(scaleEstimate);
  const cleared = await h.app.save('manager', { id: saved.id, expectedRevision: 2, note: 'Clear scale', content: { ...content, widthMeters: null } });
  expect(cleared.content.scaleEstimate).toBeNull();
  for (const invalid of [{ referenceWidthMeters: 0, referenceComponentId: 'belt' }, { ...scaleEstimate, extra: true }]) expect(() => validContent({ ...content, widthMeters: 26, scaleEstimate: invalid })).toThrow(LocatorError);
  await expect(h.app.save('manager', { id: '', expectedRevision: 0, note: 'Missing scale', content: { ...content, scaleEstimate } })).rejects.toMatchObject({ code: 'invalid_locator' });
});

test('physical profiles survive legacy roller saves and reject incompatible body edits', async () => {
  const h = harness(), content = demonstration();
  const roller = { ...content.components[0], kind: 'roller-conveyor' as const, rollerGroups: [{ rollerCount: 8, motorRoller: 3 }], rollerDimensions: { diameter: .01, length: .03 } };
  const original = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Explicit roller measurements', content: { ...content, components: [roller] } });
  const { rollerDimensions, rollerGroups, ...legacy } = roller;
  const changed = await h.app.save('manager', { id: original.id, expectedRevision: 1, note: 'Legacy label edit', content: { ...content, components: [{ ...legacy, label: 'Retained physical profile' }] } });
  expect(changed.content.components[0]).toMatchObject({ rollerDimensions, rollerGroups });
  expect(h.revisions[0].scene.content.components[0]).toEqual(roller);
  await expect(h.app.save('manager', { id: original.id, expectedRevision: 2, note: 'Body too narrow', content: { ...content, components: [{ ...legacy, depth: .02 }] } })).rejects.toMatchObject({ code: 'invalid_locator' });
  for (const profile of [null, { diameter: 0, length: .03 }, { diameter: .1, length: .03 }, { diameter: .01, length: .5 }, { diameter: .01, length: .03, extra: true }])
    expect(() => validContent({ ...content, components: [{ ...roller, rollerDimensions: profile }] })).toThrow(LocatorError);
  expect(() => validContent({ ...content, components: [{ ...roller, kind: 'motor', rollerGroups: undefined }] })).toThrow(LocatorError);
  const belt = await h.app.save('manager', { id: original.id, expectedRevision: 2, note: 'Explicit belt conversion', content: { ...content, components: [{ ...legacy, kind: 'conveyor' }] } });
  expect(belt.content.components[0]).not.toHaveProperty('rollerDimensions');
});

test('context exposes configured metric defaults without applying them to existing scenes', async () => {
  const h = harness(), content = demonstration();
  const defaults = { conveyorLengthMeters: 1, conveyorWidthMeters: .52, conveyorBodyHeightMeters: .1, conveyorSurfaceHeightMeters: .65, rollerDiameterMeters: .05, rollerLengthMeters: .45 };
  h.references.templateDefaults = async () => defaults;
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Existing geometry', content });
  expect((await h.app.context('manager')).templateDefaults).toEqual(defaults);
  expect((await h.app.detail('manager', saved.id)).scene.content).toEqual(content);
});

test('five eight-roller groups persist within one component and one immutable scene revision', async () => {
  const h = harness(), content = demonstration();
  const roller = { ...content.components[0], kind: 'roller-conveyor' as const, rollerGroups: Array.from({ length: 5 }, () => ({ rollerCount: 8, motorRoller: null })) };
  const saved = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'One transport section with five drive groups', content: { ...content, components: [roller] } });
  const detail = await h.app.detail('manager', saved.id);
  expect(detail.scene.content.components).toHaveLength(1);
  expect(detail.scene.content.components[0]).toEqual(roller);
  expect(detail.scene.content.components[0].rollerGroups?.reduce((total, group) => total + group.rollerCount, 0)).toBe(40);
  expect(h.revisions).toHaveLength(1);
});

test('grown curve dimensions and spacing-derived groups round trip without replacing history', async () => {
  const h = harness(), content = demonstration();
  content.widthMeters = 20;
  content.components = [{ ...content.components[0], kind: 'roller-curve', width: .05, depth: .08, height: .005,
    rollerGroups: [{ rollerCount: 8, motorRoller: 3 }], rollerDimensions: { diameter: .005, length: .02 } }];
  const first = await h.app.save('manager', { id: '', expectedRevision: 0, note: 'Initial curve', content });
  const edited = structuredClone(first.content);
  Object.assign(edited.components[0], { width: .1, depth: .16, rollerGroups: [{ rollerCount: 16, motorRoller: 3 }] });
  const second = await h.app.save('manager', { id: first.id, expectedRevision: 1, note: 'Grow at constant pitch', content: edited });
  expect((await h.app.detail('manager', second.id)).scene.content.components[0]).toMatchObject({
    width: .1, depth: .16, rollerGroups: [{ rollerCount: 16, motorRoller: 3 }], rollerDimensions: { diameter: .005, length: .02 } });
  expect(h.revisions[0].scene.content.components[0]).toMatchObject({ width: .05, depth: .08, rollerGroups: [{ rollerCount: 8, motorRoller: 3 }] });
});
