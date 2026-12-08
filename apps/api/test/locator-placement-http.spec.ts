import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { LocatorController } from '../src/host/locator-controller';
import { configureApplication } from '../src/host/application';
import { PLATFORM_RUNTIME } from '../src/host/runtime';
import { Locator, type Store, type Transaction } from '../src/modules/asset-locator/application/locator';
import { demonstration } from '../src/modules/asset-locator/domain/locator';
import { AssetError } from '../src/modules/assets/domain/assets';

test.each([false, true])('scene registration crosses HTTP without a separate registry commit; asset conflict=%s', async conflict => {
  const content = demonstration(), save = jest.fn(); content.components[0].assetId = 'pending-asset';
  const registration = { componentId: content.components[0].id, request: { key: 'stable-request' } };
  const registerAsset = jest.fn(async input => { expect(input).toEqual(registration.request); if (conflict) throw new AssetError('asset_conflict');
    return { id: 'canonical-asset', code: 'CODE', name: 'Equipment', status: 'unverified', locationId: '' }; });
  const tx = { canManage: true, scenes: async () => [], save, registerAsset,
    asset: async () => ({ id: 'canonical-asset', status: 'unverified' }) } as unknown as Transaction;
  const locator = new Locator({ run: async (_actor, _permission, work) => work(tx) },
    { list: async () => [], bytes: async () => new Uint8Array(), components: async () => [] }, [], () => 'scene', () => '2026-12-08T12:00:00Z');
  const module = await Test.createTestingModule({ controllers: [LocatorController], providers: [{ provide: PLATFORM_RUNTIME,
    useValue: { locator, actor: async () => 'actor' } }] }).compile();
  const app = module.createNestApplication({ logger: false }); configureApplication(app); await app.init();
  try {
    const response = await request(app.getHttpServer()).post('/api/v1/locator/save')
      .send({ id: '', expectedRevision: 0, note: 'Commit prepared link', content, registrations: [registration] }).expect(conflict ? 409 : 201);
    expect(registerAsset).toHaveBeenCalledTimes(1);
    if (conflict) { expect(response.body.code).toBe('asset_conflict'); expect(save).not.toHaveBeenCalled(); }
    else { expect(response.body.content.components[0].assetId).toBe('canonical-asset'); expect(save).toHaveBeenCalledTimes(1); }
  } finally { await app.close(); }
});

test('duplicate point save returns a specific sanitized HTTP 409 before persistence', async () => {
  const save = jest.fn(), content = demonstration();
  content.components = [content.components[0], { ...content.components[0], id: 'another-point' }]
    .map(component => ({ ...component, assetId: 'same-asset' }));
  const tx = { canManage: true, scenes: async () => [], save,
    asset: async () => ({ id: 'same-asset', status: 'unverified' }) } as unknown as Transaction;
  const store: Store = { run: async (_actor, permission, work) => {
    expect(permission).toBe('locator.manage'); return work(tx);
  } };
  const locator = new Locator(store, { list: async () => [], bytes: async () => new Uint8Array(), components: async () => [] }, [], () => 'scene', () => '2026-12-07T12:00:00Z');
  const module = await Test.createTestingModule({ controllers: [LocatorController], providers: [{ provide: PLATFORM_RUNTIME,
    useValue: { locator, actor: async () => 'verified-actor' } }] }).compile();
  const app = module.createNestApplication({ logger: false }); configureApplication(app); await app.init();
  try {
    const response = await request(app.getHttpServer()).post('/api/v1/locator/save')
      .send({ id: '', expectedRevision: 0, note: 'Invalid duplicate', content }).expect(409);
    expect(response.body.code).toBe('locator_asset_already_placed');
    expect(JSON.stringify(response.body)).not.toContain('same-asset');
    expect(save).not.toHaveBeenCalled();
  } finally { await app.close(); }
});
