import type { Pool } from 'pg';
import { PgLocator, type LocatorLookups } from '../src/modules/asset-locator/adapters/postgres/store';
import { runSiteOperation, type SiteTransaction } from '../src/persistence/site-operation';
import { demonstration, type Scene } from '../src/modules/asset-locator/domain/locator';
jest.mock('../src/persistence/site-operation', () => ({ runSiteOperation: jest.fn(), SiteAccessDeniedError: class extends Error {
  } }));
const tx = { context: { organizationId: 'org', siteId: 'site', userId: 'actor' }, query: jest.fn(async () => ({ rows: [] })) } as unknown as SiteTransaction;
const work = jest.fn(async () => true);
const lookups: LocatorLookups = { allowed: jest.fn(async () => true), profile: jest.fn(async () => 'administrator'), asset: async () => null, assets: async () => [], problems: async () => ({ items: [], coverage: [] }) };
beforeEach(() => { jest.clearAllMocks(); (runSiteOperation as jest.Mock).mockImplementation(async (_pool, _request, callback) => callback(tx)); (lookups.profile as jest.Mock).mockResolvedValue('administrator'); (lookups.allowed as jest.Mock).mockResolvedValue(true); });
test.each(['administrator', 'team-leader', 'task-force'])('current %s profile and grant permit scoped locator operations', async (profile) => { (lookups.profile as jest.Mock).mockResolvedValue(profile); const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, lookups); await expect(store.run('actor', 'locator.read', work)).resolves.toBe(true); expect(runSiteOperation).toHaveBeenCalledWith(expect.anything(), { organizationId: 'org', siteId: 'site', userId: 'actor', permissions: ['locator.read'] }, expect.any(Function)); });
test('technician stays denied even if a stale locator grant remains', async () => { (lookups.profile as jest.Mock).mockResolvedValue('technician'); const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, lookups); await expect(store.run('actor', 'locator.read', work)).rejects.toBeInstanceOf(Error); expect(work).not.toHaveBeenCalled(); });
test('a revoked grant cannot be overridden by a permitted profile', async () => { (lookups.allowed as jest.Mock).mockResolvedValue(false); const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, lookups); await expect(store.run('actor', 'locator.manage', work)).rejects.toBeInstanceOf(Error); expect(work).not.toHaveBeenCalled(); });
test.each(['team-leader', 'task-force', 'technician'])('%s cannot mutate with stale Locator manager grants', async profile => {
  (lookups.profile as jest.Mock).mockResolvedValue(profile);
  const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, lookups);
  await expect(store.run('actor', 'locator.manage', work)).rejects.toBeInstanceOf(Error);
  expect(work).not.toHaveBeenCalled();
});
test.each(['administrator', 'team-leader', 'task-force'])('%s capability reflects its current profile as well as the grant', async profile => {
  (lookups.profile as jest.Mock).mockResolvedValue(profile);
  const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, lookups);
  await expect(store.run('actor', 'locator.read', async transaction => transaction.canManage)).resolves.toBe(profile === 'administrator');
});
test('Administrator remains read-only when only its current manager grant is revoked', async () => {
  (lookups.allowed as jest.Mock).mockImplementation(async (_tx, _actor, permission) => permission === 'locator.read');
  const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, lookups);
  await expect(store.run('actor', 'locator.read', async transaction => transaction.canManage)).resolves.toBe(false);
  await expect(store.run('actor', 'locator.manage', work)).rejects.toBeInstanceOf(Error);
  expect(work).not.toHaveBeenCalled();
});

test('reference uploads use the existing scoped management lock and audit only safe content identity', async () => {
  lookups.audit = jest.fn(async () => undefined);
  const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, lookups);
  await store.run('actor', 'locator.manage', transaction => transaction.recordReference!('a'.repeat(64), '2026-12-04T12:00:00.000Z'));
  expect(tx.query).toHaveBeenCalledWith("SELECT pg_advisory_xact_lock(hashtext('iop-locator'),hashtext($1))", ['org:site']);
  expect(lookups.audit).toHaveBeenCalledWith(tx, { subjectType: 'locator-reference', id: 'a'.repeat(64), action: 'created', revision: 1, beforeRevision: 0, state: 'available', beforeState: '', occurredAt: '2026-12-04T12:00:00.000Z' });
});

test('the persistence adapter rejects duplicate claims under the site lease before any write or Audit', async () => {
  const content = demonstration(); content.components[0].assetId = 'claimed-asset';
  const existing: Scene = { id: 'existing', revision: 1, authorId: 'actor', createdAt: 'now', updatedAt: 'now', content };
  const audit = jest.fn(async () => undefined);
  (tx.query as jest.Mock).mockImplementation(async (sql: string) => ({ rows: sql.startsWith('SELECT snapshot FROM asset_locator.scenes') ? [{ snapshot: existing }] : [] }));
  const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, { ...lookups, audit });
  const candidate = { ...existing, id: 'another-scene' };
  await expect(store.run('actor', 'locator.manage', transaction => transaction.save(candidate, { scene: candidate, actorId: 'actor', note: 'Duplicate', at: 'now' })))
    .rejects.toMatchObject({ code: 'locator_asset_already_placed' });
  const queries = (tx.query as jest.Mock).mock.calls.map(([sql]) => sql as string);
  expect(queries[1]).toContain('pg_advisory_xact_lock(');
  expect(queries[2]).toContain('SELECT snapshot FROM asset_locator.scenes WHERE organization_id=$1 AND site_id=$2');
  expect(queries.some(sql => /^(INSERT|UPDATE)/.test(sql))).toBe(false);
  expect(audit).not.toHaveBeenCalled();
});

test('the persistence adapter saves a renamed legacy link without replacing its component or asset identity', async () => {
  const content = demonstration(); content.components[0].assetId = 'claimed-asset';
  const existing: Scene = { id: 'existing', revision: 1, authorId: 'actor', createdAt: 'now', updatedAt: 'now', content };
  const duplicate = { ...existing, id: 'legacy-duplicate' }, audit = jest.fn(async () => undefined);
  (tx.query as jest.Mock).mockImplementation(async (sql: string) => ({ rows: sql.startsWith('SELECT snapshot FROM asset_locator.scenes')
    ? [{ snapshot: existing }, { snapshot: duplicate }] : [] }));
  const renamed = structuredClone(existing); renamed.revision = 2; renamed.content.components[0].label = 'Updated component name';
  const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, { ...lookups, audit });
  await store.run('actor', 'locator.manage', transaction => transaction.save(renamed, { scene: renamed, actorId: 'actor', note: 'Rename retained link', at: 'now' }));
  const insert = (tx.query as jest.Mock).mock.calls.find(([sql]) => sql.startsWith('INSERT INTO asset_locator.placements'));
  expect(insert?.[1]).toEqual(['org', 'site', existing.id, 2, content.components[0].id, 'claimed-asset']);
  expect(audit).toHaveBeenCalledTimes(1);
  expect(existing.content.components[0].label).toBe(content.components[0].label);
});

test('component catalog queries pin site predicates and use the management lock with safe audit metadata', async () => {
  const type = { id: 'fixture-type', revision: 1, code: 'FX', name: 'Fixture equipment', nameDe: '', kind: 'equipment' as const, source: 'Synthetic test', sourcePage: 3 };
  (tx.query as jest.Mock).mockImplementation(async (sql: string) => ({ rows: sql.startsWith('SELECT snapshot FROM asset_locator.component_types') ? [{ snapshot: type }] : sql.startsWith('INSERT INTO asset_locator.component_types') ? [{ id: type.id }] : [] }));
  lookups.audit = jest.fn(async () => undefined);
  const store = new PgLocator({} as Pool, { organizationId: 'org', siteId: 'site' }, lookups);
  expect(await store.run('actor', 'locator.read', transaction => transaction.componentTypes!())).toEqual([type]);
  expect(tx.query).toHaveBeenCalledWith(expect.stringContaining('WHERE organization_id=$1 AND site_id=$2'), ['org', 'site', 501]);
  await store.run('actor', 'locator.manage', transaction => transaction.saveComponentType!(type, 0, '2026-12-06T12:00:00Z'));
  expect(tx.query).toHaveBeenCalledWith(expect.stringContaining('WHERE component_types.revision=$7 RETURNING id'), ['org', 'site', type.id, 1, 'FX', JSON.stringify(type), 0]);
  expect(lookups.audit).toHaveBeenCalledWith(tx, expect.objectContaining({ subjectType: 'locator-component-type', id: type.id, revision: 1, beforeRevision: 0, state: 'available' }));
  (tx.query as jest.Mock).mockResolvedValue({ rows: [] });
  await expect(store.run('actor', 'locator.manage', transaction => transaction.saveComponentType!(type, 0, '2026-12-06T12:00:00Z'))).rejects.toMatchObject({ code: 'locator_conflict' });
});
