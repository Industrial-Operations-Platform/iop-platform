import { expect, test } from '@playwright/test';
import { installDesktopConsistencyFixture } from './desktop-consistency-fixture';
import { familyReport } from '../test/fixtures/equipment-family';
import { equipmentLocations } from '../test/fixtures/equipment-location';
import { german } from '../src/localization/de';
import type { ReportRequest } from '../src/features/analysis/domain/models';

for (const scenario of [
  { width: 1440, language: 'en', appearance: 'light' },
  { width: 390, language: 'de', appearance: 'dark' },
]) for (const errorCount of [1, 3]) {
  test(`progressive Error analysis with ${errorCount} errors and 3D at ${scenario.width}px`, async ({ page }, info) => {
    const t = (source: string) => scenario.language === 'de' ? german[source] ?? source : source;
    await page.setViewportSize({ width: scenario.width, height: 1050 });
    await page.addInitScript(value => {
      localStorage.setItem('iop.language', value.language);
      localStorage.setItem('iop.appearance', value.appearance);
    }, scenario);
    await installDesktopConsistencyFixture(page);
    const requests: ReportRequest[] = [], errors: string[] = [], writes: string[] = [];
    let locationReads = 0;
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => {
      if (/\/locator\//.test(request.url()) && request.method() !== 'GET' &&
          !request.url().endsWith('/locate-equipment')) writes.push(request.url());
    });
    await page.route('**/api/v1/analytics/availability', route => route.fulfill({ json: {
      dates: ['2026-11-02', '2026-11-03'], latestDate: '2026-11-03', revision: 'r1', siteTimeZone: 'Europe/Zurich',
    } }));
    await page.route('**/api/v1/analytics/report', route => {
      const selection: ReportRequest = route.request().postDataJSON(); requests.push(selection);
      const messages = [
        { key: 'Guard blocked', frequency: 6, seconds: 60, minutes: 1, records: 1 },
        { key: 'Communication lost', frequency: 4, seconds: 120, minutes: 2, records: 1 },
        { key: 'Motor protection', frequency: 2, seconds: 180, minutes: 3, records: 1 },
      ].slice(0, errorCount);
      const totals = messages.reduce((sum, row) => ({ key: '', frequency: sum.frequency + row.frequency,
        seconds: sum.seconds + row.seconds, minutes: sum.minutes + row.minutes, records: sum.records + row.records }),
      { key: '', frequency: 0, seconds: 0, minutes: 0, records: 0 });
      const key = { sector: 'Hall A', area: 'Area A', equipment: '=ZONE-S1', message: 'Guard blocked',
        type: '01', messageGroup: '001', frequency: '6', duration: '60' }[selection.dimension];
      const groups = selection.dimension === 'message' ? messages : [{ ...totals, key }];
      return route.fulfill({ json: { ...familyReport(selection), totals,
        groups, frequencyGroups: groups, durationGroups: groups, groupCount: groups.length,
        recordCount: totals.records, pageCount: 1,
        timeline: [{ ...totals, period: '2026-11-02' }],
        dates: ['2026-11-02', '2026-11-03'],
        options: { sector: ['Hall A'], area: ['Area A'], equipment: ['=ZONE-S1'], message: messages.map(row => row.key) },
      } });
    });
    await page.route('**/api/v1/locator/locate-equipment', route => {
      locationReads++;
      expect(route.request().postDataJSON()).toEqual({ sector: 'Hall A', area: 'Area A', codes: ['=ZONE-S1'] });
      const locations = equipmentLocations();
      return route.fulfill({ json: { ...locations, equipment: locations.equipment.filter(row => row.code === '=ZONE-S1') } });
    });
    await page.goto('/');
    await page.getByRole('navigation', { name: t('Main navigation'), exact: true })
      .getByRole('button', { name: t('Data analysis'), exact: true }).click();
    const templates = page.getByRole('navigation', { name: t('Analysis templates'), exact: true });
    const modes = page.getByRole('navigation', { name: t('Analysis view'), exact: true });
    await templates.getByRole('button', { name: t('Halle analysis'), exact: true }).click();
    await expect(modes).toHaveCount(0);
    for (const [value, view] of [['Hall A', 'Bereich analysis'], ['Area A', 'Equipment analysis'], ['=ZONE-S1', 'Error analysis']]) {
      await page.locator('.analysis-data summary').click();
      await page.locator('.analysis-data').getByRole('button', { name: value, exact: true }).click();
      await expect(templates.getByRole('button', { name: t(view), exact: true })).toHaveAttribute('aria-pressed', 'true');
    }
    await expect(modes.getByRole('button', { name: t('Data only'), exact: true })).toHaveAttribute('aria-pressed', 'true');
    const expectedFilters = { sector: ['Hall A'], area: ['Area A'], equipment: ['=ZONE-S1'] };
    await expect.poll(() => requests.at(-1)?.filters).toEqual(expectedFilters);
    expect(requests.at(-1)?.months).toEqual(['2026-11']);
    const spatial = page.getByRole('region', { name: t('Equipment analysis views'), exact: true });
    const data = spatial.getByRole('region', { name: t('Analysis data'), exact: true });
    const title = errorCount === 1 ? 'Error details' : 'Top 10 by frequency · Pareto';
    await expect(data.getByRole('heading', { name: t(title), exact: true })).toBeVisible();
    expect(locationReads).toBe(0);
    await expect(spatial.locator('.locator-analysis-panel')).toHaveCount(0);
    const beforeModes = requests.length;
    await modes.getByRole('button', { name: t('Data and model'), exact: true }).click();
    const model = spatial.locator('.locator-analysis-panel');
    const canvas = model.locator('.locator-canvas canvas');
    await expect(canvas).toBeVisible();
    await expect(model.getByRole('heading', { name: '=ZONE-S1', exact: true })).toBeVisible();
    await expect(model.getByRole('button', { name: t('Focus selected component'), exact: true })).toBeEnabled();
    await expect(data.getByRole('heading', { name: t(title), exact: true })).toBeVisible();
    if (scenario.width < 1100) expect((await canvas.boundingBox())!.y).toBeLessThan((await data.boundingBox())!.y);
    await model.getByRole('combobox', { name: t('Visualization'), exact: true }).selectOption('seconds');
    await canvas.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('error-data-and-model.png') });
    await canvas.screenshot({ path: info.outputPath('error-model-detail.png') });
    await modes.getByRole('button', { name: t('Model only'), exact: true }).click();
    await expect(data).toHaveCount(0);
    await expect(page.locator('.analysis-error-detail, .analysis-charts, .analysis-data')).toHaveCount(0);
    await expect(canvas).toBeVisible();
    await expect(model.getByRole('combobox', { name: t('Visualization'), exact: true })).toHaveValue('seconds');
    await page.screenshot({ path: info.outputPath('error-model-only.png') });
    await modes.getByRole('button', { name: t('Data and model'), exact: true }).click();
    await expect(data.getByRole('heading', { name: t(title), exact: true })).toBeVisible();
    await expect(model.getByRole('combobox', { name: t('Visualization'), exact: true })).toHaveValue('seconds');
    await modes.getByRole('button', { name: t('Data only'), exact: true }).click();
    await expect(model).toHaveCount(0);
    await expect(data.getByRole('heading', { name: t(title), exact: true })).toBeVisible();
    expect(requests).toHaveLength(beforeModes);
    expect(locationReads).toBe(1);
    expect(requests.at(-1)?.filters).toEqual(expectedFilters);
    expect(requests.at(-1)?.months).toEqual(['2026-11']);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect(errors).toEqual([]); expect(writes).toEqual([]);
  });
}
