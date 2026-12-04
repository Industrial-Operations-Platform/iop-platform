import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LocatorController } from '../src/host/locator-controller';
import { configureApplication } from '../src/host/application';
import { PLATFORM_RUNTIME } from '../src/host/runtime';
import { Locator, type Store, type Transaction } from '../src/modules/asset-locator/application/locator';
import { PrivateReferences } from '../src/modules/asset-locator/adapters/files/references';
import { LocatorError } from '../src/modules/asset-locator/domain/locator';

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGPQrdjyH4QBEm8EsY4rdf4AAAAASUVORK5CYII=', 'base64');
describe('Private reference upload transport', () => {
  let app: INestApplication, root: string, actor = 'admin';
  const recorded = jest.fn(async () => undefined);
  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), 'locator-upload-http-'));
    const store: Store = { run: async (current, _permission, work) => {
      if (current !== 'admin') throw new LocatorError('locator_denied');
      return work({ canManage: true, recordReference: recorded } as unknown as Transaction);
    } };
    const locator = new Locator(store, new PrivateReferences(root, { organizationId: 'org', siteId: 'site' }), [], () => 'id', () => '2026-12-04T12:00:00.000Z');
    const module = await Test.createTestingModule({ controllers: [LocatorController], providers: [{ provide: PLATFORM_RUNTIME, useValue: { locator, actor: async () => actor } }] }).compile();
    app = module.createNestApplication({ logger: false }); configureApplication(app); await app.init();
  });
  afterAll(async () => { await app.close(); await rm(root, { recursive: true, force: true }); });
  afterEach(() => { actor = 'admin'; });
  const upload = () => request(app.getHttpServer()).post('/api/v1/locator/upload-reference').set('Content-Type', 'application/octet-stream')
    .set('X-IOP-Reference-Name', encodeURIComponent('Updated area.png')).set('X-IOP-Reference-Group', encodeURIComponent('Area group'));

  test('binary PNG upload returns scoped metadata and authenticated original bytes', async () => {
    const response = await upload().send(png).expect(201);
    expect(response.body).toMatchObject({ name: 'Updated area.png', group: 'Area group', width: 2, height: 1, kind: 'schematic' });
    expect(recorded).toHaveBeenCalledWith(response.body.id, '2026-12-04T12:00:00.000Z');
    const image = await request(app.getHttpServer()).get('/api/v1/locator/references/' + response.body.id).expect(200);
    expect(image.headers['content-type']).toBe('image/png'); expect(image.headers['cache-control']).toBe('private, no-store');
    expect(image.headers['x-content-type-options']).toBe('nosniff'); expect(image.body).toEqual(png);
    actor = 'reader';
    await upload().send(png).expect(403);
    await request(app.getHttpServer()).get('/api/v1/locator/references/' + response.body.id).expect(403);
  });

  test('malformed headers, media types, images and byte limits fail through bounded admission', async () => {
    await upload().set('X-IOP-Reference-Name', '%invalid').send(png).expect(400);
    await upload().set('X-IOP-Reference-Name', 'x'.repeat(161)).send(png).expect(400);
    await upload().send(Buffer.alloc(4194305)).expect(400);
    await upload().send(Buffer.alloc(5242881)).expect(413);
    await upload().send(Buffer.from('not an image')).expect(400);
    await request(app.getHttpServer()).post('/api/v1/locator/upload-reference').send({ name: 'not binary' }).expect(400);
  });
});
