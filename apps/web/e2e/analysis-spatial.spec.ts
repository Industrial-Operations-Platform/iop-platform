import { expect, test } from '@playwright/test';
import { installDesktopConsistencyFixture } from './desktop-consistency-fixture';
import { familyDates, familyReport, familySelection } from '../test/fixtures/equipment-family';
import { equipmentLocations } from '../test/fixtures/equipment-location';
import { german } from '../src/localization/de';
import { identity, darkIdentity } from '../src/design/identity';

for (const scenario of [{ width: 1440, language: 'en', appearance: 'light' }, { width: 390, language: 'de', appearance: 'dark' }]) {
  test(`integrated charts and real 3D analysis at ${scenario.width}px`, async ({ page }, info) => {
    const t = (value: string) => scenario.language === 'de' ? german[value] ?? value : value;
    await page.setViewportSize({ width: scenario.width, height: 1050 });
    await page.addInitScript(value => {
      localStorage.setItem('iop.language', value.language); localStorage.setItem('iop.appearance', value.appearance);
    }, scenario);
    await installDesktopConsistencyFixture(page);
    const errors: string[] = [], writes: string[] = [];
    let includeIdle = false;
    let locationReads = 0;
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (/\/locator\/(save|bootstrap|apply-model|upload-reference)/.test(request.url())) writes.push(request.url()); });
    await page.route('**/api/v1/analytics/availability', route => route.fulfill({ json: { dates: familyDates, latestDate: '2026-11-08', revision: 'r1', siteTimeZone: 'Europe/Zurich' } }));
    await page.route('**/api/v1/analytics/report', route => route.fulfill({ json: familyReport(route.request().postDataJSON()) }));
    await page.route('**/api/v1/analytics/equipment-search', route => route.fulfill({ json: {
      values: familySelection.filters!.equipment.map(code => ({ code, sector: 'Hall A', area: 'Area A' })), more: false,
    } }));
    await page.route('**/api/v1/locator/locate-equipment', route => {
      locationReads++;
      expect(route.request().postDataJSON()).toEqual({ sector: 'Hall A', area: 'Area A', codes: familySelection.filters!.equipment });
      return route.fulfill({ json: equipmentLocations(includeIdle) });
    });
    await page.goto('/');
    await page.getByRole('navigation', { name: t('Main navigation'), exact: true }).getByRole('button', { name: t('Data analysis'), exact: true }).click();
    await expect(page.locator('.analysis-filters summary')).toBeVisible();
    await page.getByRole('button', { name: t('Find equipment'), exact: true }).click();
    const dialog = page.getByRole('dialog', { name: t('Find equipment'), exact: true });
    await dialog.getByRole('searchbox').fill('=ZONE-');
    const prefix = dialog.getByRole('button', { name: t('Select prefix: {0}').replace('{0}', '=ZONE-'), exact: true });
    await expect(prefix).toBeEnabled(); await prefix.click();
    await expect(dialog.getByRole('button', { name: t('Open analysis with 3D model'), exact: true })).toHaveCount(0);
    await dialog.getByRole('button', { name: t('Open analysis ({0})').replace('{0}', '3'), exact: true }).click();
    const modes = page.getByRole('navigation', { name: t('Analysis view'), exact: true });
    await expect(modes.getByRole('button', { name: t('Data only'), exact: true })).toHaveAttribute('aria-pressed', 'true');
    const spatial = page.getByRole('region', { name: t('Equipment analysis views'), exact: true });
    const data = spatial.getByRole('region', { name: t('Analysis data'), exact: true });
    await expect(data.getByRole('heading', { name: t('Equipment frequency'), exact: true })).toBeVisible();
    await expect(spatial.locator('.locator-analysis-panel')).toHaveCount(0);
    expect(locationReads).toBe(0);
    await page.screenshot({ path: info.outputPath('data-first.png') });
    await modes.getByRole('button', { name: t('Data and model'), exact: true }).click();
    const model = spatial.locator('.locator-analysis-panel');
    await model.getByText(t('Equipment location details'), { exact: true }).click();
    const table = model.getByRole('table', { name: t('Selected equipment · physical coverage and measures'), exact: true });
    await expect(table.locator('tbody tr')).toHaveCount(3);
    await expect(model.locator('.locator-canvas canvas')).toBeVisible();
    await table.getByRole('button', { name: '=ZONE-S1', exact: true }).click();
    await expect(model.getByRole('heading', { name: '=ZONE-S1', exact: true })).toBeVisible();
    await expect(model.getByRole('button', { name: t('Focus selected component'), exact: true })).toBeEnabled();
    await model.getByRole('combobox', { name: t('Heat measure'), exact: true }).selectOption('seconds');
    await expect(model.getByRole('note', { name: t('Analytical heat scale') })).toContainText('20');
    await model.locator('.locator-canvas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('spatial-analysis-active.png') });
    await modes.getByRole('button', { name: t('Model only'), exact: true }).click();
    await expect(data).toHaveCount(0);
    await expect(page.locator('.analysis-family-members')).toHaveCount(0);
    await expect(page.locator('.analysis-family-detail .iop-metric-grid')).toHaveCount(0);
    await expect(model.getByRole('combobox', { name: t('Heat measure'), exact: true })).toHaveValue('seconds');
    await model.locator('.locator-canvas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('model-only.png') });
    await modes.getByRole('button', { name: t('Data and model'), exact: true }).click();
    // Click the actual ECharts bar; its event must focus the model without drilling the report.
    const plot = spatial.locator('.analysis-spatial-comparison .analysis-plot').first();
    await plot.scrollIntoViewIfNeeded();
    await table.getByRole('button', { name: '=ZONE-M1', exact: true }).click();
    await plot.scrollIntoViewIfNeeded();
    const palette = scenario.appearance === 'dark' ? darkIdentity : identity;
    await plot.locator(`svg path[fill="${palette.chartFrequency}"]`).first().click({ force: true });
    await expect(model.getByRole('heading', { name: '=ZONE-S1', exact: true })).toBeVisible();
    await expect(page.locator('.analysis-family-detail')).toBeVisible();
    await table.getByRole('button', { name: '=ZONE-M1', exact: true }).click();
    const placement = model.getByRole('combobox', { name: t('Equipment placement'), exact: true });
    await expect(placement).toHaveValue('');
    await placement.selectOption(JSON.stringify(['second-model', 'Motor M1']));
    await expect(model.getByRole('combobox', { name: t('Analysis scene'), exact: true })).toHaveValue('second-model');
    await model.locator('summary').filter({ hasText: t('Browse model components') }).click();
    await model.getByRole('combobox', { name: t('Model component'), exact: true }).selectOption('Sensor S1');
    await expect(model.getByRole('heading', { name: '=ZONE-M1', exact: true })).toHaveCount(0);
    // The second scene contains no registered placement for S1: selecting it must not invent a link.
    await expect(model).toContainText(t('No selected analytical equipment is linked to this component.'));
    await table.getByRole('button', { name: '=ZONE-IDLE', exact: true }).click();
    await expect(model.getByRole('heading', { name: '=ZONE-IDLE', exact: true })).toBeVisible();
    await expect(model.getByRole('button', { name: t('Focus selected component'), exact: true })).toBeDisabled();
    includeIdle = true;
    await model.getByRole('button', { name: t('Refresh equipment locations'), exact: true }).click();
    await model.getByText(t('Equipment location details'), { exact: true }).click();
    await expect(table.getByRole('row', { name: /=ZONE-IDLE/ })).toContainText(t('Located'));
    const detail = page.locator('.analysis-family-detail');
    await detail.getByRole('combobox', { name: t('Inspect period'), exact: true }).selectOption('day');
    await detail.getByLabel(t('Family reporting day'), { exact: true }).fill('2026-11-04');
    await expect(table.getByRole('row', { name: /=ZONE-M1/ }).locator('td')).toHaveText([t('Located'), '0', '0']);
    await expect(model.getByRole('combobox', { name: t('Heat measure'), exact: true })).toHaveValue('seconds');
    await expect(model.locator('.locator-canvas canvas')).toBeVisible();
    const overflow = await page.evaluate(() => ({ width: innerWidth, total: document.documentElement.scrollWidth,
      elements: [...document.querySelectorAll('.analysis-family-detail *')].filter(element => {
        const box = element.getBoundingClientRect(); return box.right > innerWidth + 1 && box.width > 0;
      }).slice(0, 15).map(element => ({ tag: element.tagName, class: element.className, width: element.getBoundingClientRect().width })) }));
    expect(overflow.total, JSON.stringify(overflow)).toBeLessThanOrEqual(scenario.width + 1);
    await spatial.screenshot({ path: info.outputPath('spatial-analysis.png') });
    await modes.getByRole('button', { name: t('Data only'), exact: true }).click();
    await expect(model).toHaveCount(0);
    await expect(data).toBeVisible();
    await expect(detail.getByRole('heading', { name: t('Equipment family detail'), exact: true })).toBeVisible();
    await detail.getByRole('combobox', { name: t('Inspect period'), exact: true }).selectOption('all');
    await expect(detail.getByRole('heading', { name: t('Combined family totals'), exact: true })).toBeVisible();
    const readsBeforeDrill = locationReads;
    const dataPlot = spatial.locator('.analysis-spatial-comparison .analysis-plot').first();
    await dataPlot.scrollIntoViewIfNeeded();
    const dataBars = dataPlot.locator(`svg path[fill="${palette.chartFrequency}"]`);
    await expect.poll(() => dataBars.evaluateAll(paths => Math.max(...paths.map(path => path.getBoundingClientRect().width)))).toBeGreaterThan(30);
    const leader = await dataBars.evaluateAll(paths => paths.reduce((best, path, index) =>
      path.getBoundingClientRect().width > paths[best].getBoundingClientRect().width ? index : best, 0));
    await dataBars.nth(leader).click({ force: true });
    await expect(page.getByRole('heading', { name: t('Equipment detail') + ' · =ZONE-S1', exact: true })).toBeVisible();
    await expect(page.locator('.analysis-spatial-comparison')).toHaveCount(0);
    expect(locationReads).toBe(readsBeforeDrill);
    expect(errors).toEqual([]); expect(writes).toEqual([]);
  });
}
