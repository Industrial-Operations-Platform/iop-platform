import { HttpLocatorGateway } from '../src/features/asset-locator/adapters/http/gateway';
import { t, setLanguage } from '../src/localization/i18n';
import type { Save } from '../src/features/asset-locator/domain/models';

test('placement HTTP conflicts have actionable English and German feedback', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = jest.fn(async () => ({ ok: false, json: async () => ({ code: 'locator_asset_already_placed' }) })) as unknown as typeof fetch;
  try {
    await expect(new HttpLocatorGateway().save({} as Save)).rejects.toThrow('Each asset can be linked to only one point in this site.');
    setLanguage('de');
    const message = 'Each asset can be linked to only one point in this site. Remove its existing link and save that scene before linking it elsewhere.';
    expect(t(message)).toContain('Jedes Betriebsmittel darf an diesem Standort nur mit einem Punkt');
  } finally { globalThis.fetch = original; setLanguage('en'); }
});
