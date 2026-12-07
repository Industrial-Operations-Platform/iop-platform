import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { LocatorController } from '../src/host/locator-controller';
import { configureApplication } from '../src/host/application';
import { PLATFORM_RUNTIME } from '../src/host/runtime';
import { Locator, type Store, type Transaction } from '../src/modules/asset-locator/application/locator';
import { demonstration } from '../src/modules/asset-locator/domain/locator';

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
