import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { LocatorController } from '../src/host/locator-controller';
import { configureApplication } from '../src/host/application';
import { PLATFORM_RUNTIME } from '../src/host/runtime';
import { Locator, type Store, type Transaction } from '../src/modules/asset-locator/application/locator';
import { demonstration, LocatorError, type Scene } from '../src/modules/asset-locator/domain/locator';
import { type ComponentType, type ComponentTypeDefinition } from '../src/modules/asset-locator/domain/component-types';

const definition: ComponentTypeDefinition = { code: 'FX', name: 'Fixture equipment', nameDe: 'Testgerät', kind: 'equipment', source: 'Synthetic test catalog', sourcePage: 3 };
function fixture() {
  const types = new Map<string, ComponentType>(), scenes = new Map<string, Scene>();
  let canManage = true, sequence = 0;
  const tx: Transaction = {
    canManage, componentTypes: async () => [...types.values()].map(type => structuredClone(type)),
    saveComponentType: async type => { types.set(type.id, structuredClone(type)); },
    scenes: async () => [...scenes.values()], get: async id => scenes.get(id) ?? null,
    save: async scene => { scenes.set(scene.id, structuredClone(scene)); }, history: async () => [],
    asset: async () => null, assets: async () => [], problems: async () => ({ items: [], coverage: [] }),
  };
  const store: Store = { run: async (_actor, permission, work) => {
    if (!canManage && permission === 'locator.manage') throw new LocatorError('locator_denied');
    tx.canManage = canManage; return work(tx);
  } };
  const app = new Locator(store, { list: async () => [], bytes: async () => new Uint8Array(), components: async () => [] }, [], () => `fixture-${++sequence}`, () => '2026-12-06T12:00:00.000Z');
  const create = (code = 'FX') => app.saveComponentType('admin', { ...definition, code, id: '', expectedRevision: 0 });
  return { app, types, tx, create, deny: () => { canManage = false; } };
}
test('a saved type is immediately listed in context; revisions preserve stable identity', async () => {
  const h = fixture(), type = await h.create();
  expect((await h.app.context('admin')).componentTypes).toEqual([type]);
  const { revision, ...fields } = type;
  const changed = await h.app.saveComponentType('admin', { ...fields, expectedRevision: revision, name: 'Revised fixture' });
  expect(changed).toMatchObject({ id: type.id, revision: 2, name: 'Revised fixture' });
  await expect(h.app.saveComponentType('admin', { ...fields, expectedRevision: revision })).rejects.toMatchObject({ code: 'locator_conflict' });
  await expect(h.create()).rejects.toMatchObject({ code: 'locator_conflict' });
  expect((await h.app.componentTypes('admin')).types).toEqual([changed]);
});
test('exact source abbreviation case remains distinct', async () => {
  const h = fixture(); await h.create('fx'); await h.create('FX');
  expect(h.types.size).toBe(2);
});
test('import returns the same exact-code order before and after a sorted persistence read', async () => {
  const h = fixture(); await h.create('ZZ');
  const request = { types: [{ ...definition, code: 'AA' }] };
  const first = await h.app.importComponentTypes('admin', request);
  expect(first.types.map(type => type.code)).toEqual(['AA', 'ZZ']);
  expect(await h.app.importComponentTypes('admin', request)).toEqual(first);
});
test('bounded atomic import is idempotent and detects all conflicts before writes', async () => {
  const h = fixture(), types = [definition, { ...definition, code: 'FY' }];
  const original = await h.app.importComponentTypes('admin', { types });
  expect(await h.app.importComponentTypes('admin', { types })).toEqual(original);
  await expect(h.app.importComponentTypes('admin', { types: [{ ...definition, code: 'FZ' }, { ...definition, name: 'Conflicting name' }] })).rejects.toMatchObject({ code: 'locator_conflict' });
  expect(h.types.size).toBe(2);
  await expect(h.app.importComponentTypes('admin', { types: [definition, definition] })).rejects.toMatchObject({ code: 'invalid_locator' });
  await expect(h.app.importComponentTypes('admin', { types: [] })).rejects.toMatchObject({ code: 'invalid_locator' });
});
test.each([{ code: '' }, { code: 'FX\n' }, { kind: 'unknown' }, { sourcePage: 0 }, { name: ' ' }, { unknown: true }])('invalid type fields are rejected: %j', async invalid => {
  const h = fixture();
  await expect(h.app.importComponentTypes('admin', { types: [{ ...definition, ...invalid }] })).rejects.toMatchObject({ code: 'invalid_locator' });
  expect(h.types.size).toBe(0);
});
test('catalog writes require current management even through a stale-capability store', async () => {
  const h = fixture(); h.tx.canManage = false;
  h.deny();
  await expect(h.create()).rejects.toMatchObject({ code: 'locator_denied' });
  await expect(h.app.importComponentTypes('admin', { types: [definition] })).rejects.toMatchObject({ code: 'locator_denied' });
  expect((await h.app.componentTypes('reader')).types).toEqual([]);
});
test('saved scene type links survive reload, duplication-compatible identities and legacy omission; unknown scoped types fail', async () => {
  const h = fixture(), type = await h.create(), content = demonstration();
  content.components[0].componentTypeId = type.id;
  const first = await h.app.save('admin', { id: '', expectedRevision: 0, note: 'Create typed scene', content });
  const legacy = structuredClone(first.content);
  delete legacy.components[0].componentTypeId;
  const second = await h.app.save('admin', { id: first.id, expectedRevision: 1, note: 'Legacy client edit', content: legacy });
  expect((await h.app.detail('admin', second.id)).scene.content.components[0].componentTypeId).toBe(type.id);
  second.content.components[0].componentTypeId = 'foreign-type';
  await expect(h.app.save('admin', { id: second.id, expectedRevision: 2, note: 'Foreign type', content: second.content })).rejects.toMatchObject({ code: 'invalid_locator' });
  second.content.components[0].componentTypeId = '';
  expect((await h.app.save('admin', { id: second.id, expectedRevision: 2, note: 'Clear type explicitly', content: second.content })).content.components[0].componentTypeId).toBe('');
});
test('capacity is checked before any import write', async () => {
  const h = fixture();
  for (let n = 0; n < 500; n++) h.types.set(`id-${n}`, { ...definition, code: `FX${n}`, id: `id-${n}`, revision: 1 });
  await expect(h.create()).rejects.toMatchObject({ code: 'locator_capacity' });
  await expect(h.app.importComponentTypes('admin', { types: [definition] })).rejects.toMatchObject({ code: 'locator_capacity' });
  expect(h.types.size).toBe(500);
});
test('HTTP catalog endpoints round-trip definitions, reject malformed bodies and deny revoked writers', async () => {
  const h = fixture();
  const module = await Test.createTestingModule({ controllers: [LocatorController], providers: [{ provide: PLATFORM_RUNTIME, useValue: { locator: h.app, actor: async () => 'admin' } }] }).compile();
  const app = module.createNestApplication({ logger: false }); configureApplication(app); await app.init();
  try {
    const api = () => request(app.getHttpServer());
    const created = await api().post('/api/v1/locator/save-component-type').send({ ...definition, id: '', expectedRevision: 0 }).expect(201);
    expect(created.body).toMatchObject({ code: 'FX', revision: 1 });
    const list = await api().post('/api/v1/locator/component-types').send({}).expect(201);
    expect(list.body.types).toEqual([created.body]);
    await api().post('/api/v1/locator/import-component-types').send({ types: [definition] }).expect(201);
    await api().post('/api/v1/locator/component-types').send({ scope: 'foreign' }).expect(400);
    await api().post('/api/v1/locator/import-component-types').send({ types: [{ ...definition, name: 'Conflict' }] }).expect(409);
    h.deny();
    await api().post('/api/v1/locator/save-component-type').send({ ...definition, id: '', expectedRevision: 0 }).expect(403);
    await api().post('/api/v1/locator/import-component-types').send({ types: [definition] }).expect(403);
    await api().post('/api/v1/locator/component-types').send({}).expect(201);
  } finally { await app.close(); }
});
