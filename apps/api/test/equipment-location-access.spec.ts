import type { Pool } from 'pg';
import type { SiteTransaction } from '../src/persistence/site-operation';
import { composePlatformLocator } from '../src/host/locator-composition';
import { composeLocator } from '../src/modules/asset-locator/adapters/composition';
import { evaluateSiteAccess } from '../src/modules/users-rbac';
import { equipmentIdentities } from '../src/modules/assets/adapters/postgres/equipment-identities';

jest.mock('../src/modules/asset-locator/adapters/composition', () => ({ composeLocator: jest.fn(() => ({})) }));
jest.mock('../src/modules/users-rbac', () => ({ evaluateSiteAccess: jest.fn() }));
jest.mock('../src/modules/assets/adapters/postgres/equipment-identities', () => ({ equipmentIdentities: jest.fn(async () => []) }));

const input = { sector: 'Exact hall', area: 'Exact area', codes: ['Exact code'] };
const tx = { context: { organizationId: 'org', siteId: 'site', userId: 'actor' } } as SiteTransaction;
beforeEach(() => { jest.clearAllMocks(); jest.mocked(evaluateSiteAccess).mockResolvedValue({ allowed: true } as Awaited<ReturnType<typeof evaluateSiteAccess>>); });
function lookup(sourceId?: string) {
  composePlatformLocator({} as Pool, { organizationId: 'org', siteId: 'site', sourceId }, [], 'private');
  return jest.mocked(composeLocator).mock.calls[0][0].lookups.equipment!;
}
test.each(['assets.read', 'analytics.read'])('current %s denial prevents source identity reads', async permission => {
  jest.mocked(evaluateSiteAccess).mockImplementation(async (_tx, request) => ({ allowed: !request.permissions.includes(permission) }) as Awaited<ReturnType<typeof evaluateSiteAccess>>);
  await expect(lookup('server-source')(tx, input)).rejects.toBeInstanceOf(Error);
  expect(equipmentIdentities).not.toHaveBeenCalled();
});
test('uses only server-configured source and current scoped actor with both grants', async () => {
  await lookup('server-source')(tx, input);
  expect(equipmentIdentities).toHaveBeenCalledWith(tx, 'server-source', input);
  expect(evaluateSiteAccess).toHaveBeenCalledWith(tx, expect.objectContaining({ organizationId: 'org', siteId: 'site', userId: 'actor', permissions: ['analytics.read'] }));
});
test('missing source configuration is unavailable rather than a fabricated unmapped result', async () => {
  await expect(lookup()(tx, input)).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  expect(equipmentIdentities).not.toHaveBeenCalled();
});
