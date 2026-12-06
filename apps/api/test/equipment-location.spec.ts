import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { LocatorController } from '../src/host/locator-controller';
import { configureApplication } from '../src/host/application';
import { PLATFORM_RUNTIME } from '../src/host/runtime';
import { Locator, type Transaction, type Store } from '../src/modules/asset-locator/application/locator';
import { demonstration, LocatorError, type Scene } from '../src/modules/asset-locator/domain/locator';
import { equipmentIdentity } from '../src/modules/assets/application/equipment-identity';

test('reviewed identity states suppress alias fallback and retired/invalid candidates never locate', () => {
  expect(equipmentIdentity('A', null, ['exact', 'exact'])).toEqual({ code: 'A', state: 'mapped', assetId: 'exact' });
  expect(equipmentIdentity('A', null, ['one', 'two']).state).toBe('ambiguous');
  expect(equipmentIdentity('A', null, []).state).toBe('unmapped');
  for (const status of ['pending', 'rejected']) expect(equipmentIdentity('A', {
    status, candidateIds: ['reviewed'], currentValidated: true,
  }, ['exact'])).toMatchObject({ state: status, assetId: '' });
  expect(equipmentIdentity('A', { status: 'pending', candidateIds: ['a', 'b'], currentValidated: true }, ['exact']).state).toBe('ambiguous');
  expect(equipmentIdentity('A', { status: 'approved', candidateIds: ['reviewed'], currentValidated: false }, ['exact']).assetId).toBe('');
  expect(equipmentIdentity('A', { status: 'approved', candidateIds: ['reviewed'], currentValidated: true }, ['exact']).assetId).toBe('reviewed');
});

describe('Equipment location read transport', () => {
  let app: INestApplication, denied = false;
  const equipment = jest.fn(async (input: { codes: string[] }) => input.codes.map(code => ({ code,
    state: code === 'A' || code === 'B' ? 'mapped' as const : 'unmapped' as const,
    assetId: code === 'A' || code === 'B' ? `asset-${code}` : '' })));
  const content = demonstration(); content.components[0].assetId = 'asset-A';
  const scene: Scene = { id: 'scene', revision: 3, authorId: 'actor', createdAt: '2026-12-05T12:00:00Z', updatedAt: '2026-12-05T12:00:00Z', content };
  const tx = { equipment, scenes: async () => [scene, { ...scene, id: 'other' }], canManage: false } as unknown as Transaction;
  beforeAll(async () => {
    const store: Store = { run: async (actor, permission, work) => {
      expect(actor).toBe('verified-actor'); expect(permission).toBe('locator.read');
      if (denied) throw new LocatorError('locator_denied');
      return work(tx);
    } };
    const locator = new Locator(store, { list: async () => [], bytes: async () => new Uint8Array(), components: async () => [] }, [], () => 'id', () => 'now');
    const module = await Test.createTestingModule({ controllers: [LocatorController], providers: [{ provide: PLATFORM_RUNTIME,
      useValue: { locator, actor: async () => 'verified-actor' } }] }).compile();
    app = module.createNestApplication({ logger: false }); configureApplication(app); await app.init();
  });
  afterAll(async () => { await app.close(); });
  afterEach(() => { denied = false; equipment.mockClear(); });
  const read = (body: object) => request(app.getHttpServer()).post('/api/v1/locator/locate-equipment').send(body);
  const input = { sector: 'Hall A', area: 'Area A', codes: ['A', 'B', 'C'] };
  test('returns all explicit placements, distinguishes unmapped and unplaced and does not require a writer', async () => {
    const response = await read(input).expect(201);
    expect(response.body.equipment.map((value: { placements: unknown[] }) => value.placements.length)).toEqual([2, 0, 0]);
    expect(response.body.equipment[1]).toMatchObject({ state: 'mapped', assetId: 'asset-B' });
    expect(response.body.equipment[2]).toMatchObject({ state: 'unmapped', assetId: '' });
    expect(response.body.scenes).toHaveLength(2);
    expect(response.body).not.toHaveProperty('references');
    expect(equipment).toHaveBeenCalledWith(input);
  });
  test('100 exact codes are admitted; duplicate/empty/oversized/extra input is rejected before lookup', async () => {
    await read({ ...input, codes: Array.from({ length: 100 }, (_, i) => `E${i}`) }).expect(201);
    equipment.mockClear();
    for (const body of [{ ...input, sourceId: 'foreign' }, { ...input, codes: [] }, { ...input, codes: ['A', 'A'] },
      { ...input, codes: Array.from({ length: 101 }, (_, i) => `E${i}`) }, { ...input, codes: ['A'.repeat(201)] }, { ...input, area: '' }])
      await read(body).expect(400);
    expect(equipment).not.toHaveBeenCalled();
  });
  test('current denial prevents identity reads and does not return partial scenes', async () => {
    denied = true; await read(input).expect(403); expect(equipment).not.toHaveBeenCalled();
  });
});
