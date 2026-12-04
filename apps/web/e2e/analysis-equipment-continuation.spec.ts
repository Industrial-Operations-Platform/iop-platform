import { expect, test } from '@playwright/test';
import { installDesktopConsistencyFixture } from './desktop-consistency-fixture';
import { familyDates, familyReport, familySelection } from '../test/fixtures/equipment-family';
import type { ReportRequest } from '../src/features/analysis/domain/models';
import { german } from '../src/localization/de';

for (const scenario of [
  { width: 1440, language: 'en', appearance: 'light' },
  { width: 1280, language: 'de', appearance: 'light' },
  { width: 375, language: 'de', appearance: 'dark' },
  { width: 320, language: 'en', appearance: 'light' },
]) test(`continue or replace equipment analysis at ${scenario.width}px in ${scenario.language}`, async ({ page }, info) => {
  const translate = (source: string) => scenario.language === 'de' ? source.replace(source.trim(), german[source.trim()] ?? source.trim()) : source;
  const text = (source: string, count: number) => translate(source).replace('{0}', String(count));
  await page.setViewportSize({ width: scenario.width, height: 1000 });
  await page.addInitScript(value => { localStorage.setItem('iop.language', value.language); localStorage.setItem('iop.appearance', value.appearance); }, scenario);
  const fixture = await installDesktopConsistencyFixture(page), requests: ReportRequest[] = [], errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/v1/analytics/availability', route => route.fulfill({ json: { dates: familyDates, latestDate: '2026-11-08', revision: 'r1', siteTimeZone: 'Europe/Zurich' } }));
  await page.route('**/api/v1/analytics/report', route => {
    const request: ReportRequest = route.request().postDataJSON(); requests.push(request);
    return route.fulfill({ json: familyReport(request) });
  });
  await page.route('**/api/v1/analytics/equipment-search', route => {
    const search = route.request().postDataJSON().search.toLowerCase();
    return route.fulfill({ json: { values: familySelection.filters!.equipment.filter(code => code.toLowerCase().includes(search)).map(code => ({ code, sector: 'Hall A', area: 'Area A' })), more: false } });
  });
  await page.goto('/');
  await page.getByRole('navigation', { name: translate('Main navigation'), exact: true }).getByRole('button', { name: translate('Data analysis'), exact: true }).click();
  const find = page.getByRole('button', { name: translate('Find equipment'), exact: true });
  const dialog = page.getByRole('dialog', { name: translate('Find equipment'), exact: true }), input = dialog.getByRole('searchbox');
  const matching = dialog.getByRole('list', { name: translate('Matching equipment'), exact: true });
  const open = (count: number) => dialog.getByRole('button', { name: text('Open analysis ({0})', count), exact: true });
  await find.click(); await input.fill('=ZONE-S1');
  await matching.getByRole('checkbox').check(); await open(1).click();
  const panel = page.locator('.analysis-filter-panel');
  const showFilters = async () => { if (!(await panel.evaluate(node => node.hasAttribute('open')))) await panel.locator('summary').click(); };
  await showFilters();
  await page.getByRole('combobox', { name: translate('Meldetext') + translate(' filter'), exact: true }).selectOption('No matches');
  const numeric = page.getByRole('group', { name: translate('Numeric filters'), exact: true });
  const frequency = numeric.getByRole('combobox', { name: translate('Frequency') + translate(' filter'), exact: true });
  const duration = numeric.getByRole('combobox', { name: translate('Duration (seconds)') + translate(' filter'), exact: true });
  await frequency.fill('7'); await duration.fill('120');
  const apply = page.getByRole('button', { name: translate('Apply filters'), exact: true });
  await expect(apply).toBeEnabled(); await apply.click();
  await expect.poll(() => requests.at(-1)?.filters?.duration).toEqual(['120']);
  const months = requests.at(-1)!.months;
  await find.click();
  await expect(dialog.getByRole('button', { name: text('Add to current selection ({0})', 1), exact: true })).toHaveAttribute('aria-pressed', 'true');
  await input.fill('=ZONE-');
  await expect(matching.getByRole('checkbox')).toHaveCount(3);
  await expect(matching.getByRole('checkbox').first()).toBeChecked();
  await matching.getByRole('checkbox').nth(1).check();
  await dialog.screenshot({ path: info.outputPath('equipment-continue-selection.png') });
  await open(2).click();
  await expect.poll(() => requests.at(-1)?.filters).toEqual({ sector: ['Hall A'], area: ['Area A'], equipment: ['=ZONE-S1', '=ZONE-M1'], message: ['No matches'], frequency: ['7'], duration: ['120'] });
  expect(requests.at(-1)?.months).toEqual(months);
  await showFilters();
  const equipment = page.getByRole('combobox', { name: translate('Betriebsmittelkennzeichen') + translate(' filter'), exact: true });
  await expect(equipment.locator('option:checked')).toHaveText(text('{0} selected', 2));
  await expect(frequency).toHaveValue('7'); await expect(duration).toHaveValue('120');
  const left = await frequency.boundingBox(), right = await duration.boundingBox();
  expect(left!.y).toBeCloseTo(right!.y, 0); expect(left!.height).toBeCloseTo(right!.height, 0);
  expect(left!.width).toBeCloseTo(right!.width, 0);
  expect(await panel.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  await panel.screenshot({ path: info.outputPath('equipment-set-numeric-filters.png') });
  await find.click(); await dialog.getByRole('button', { name: translate('Start a new selection'), exact: true }).click();
  await expect(input).toHaveValue(''); await expect(open(0)).toBeDisabled();
  await input.fill('=ZONE-IDLE'); await matching.getByRole('checkbox').check(); await open(1).click();
  await expect.poll(() => requests.at(-1)?.filters).toEqual({ sector: ['Hall A'], area: ['Area A'], equipment: ['=ZONE-IDLE'] });
  expect(requests.at(-1)?.months).toEqual(months);
  await showFilters();
  await expect(equipment).toHaveValue('=ZONE-IDLE');
  const beforeCancel = requests.length;
  await find.click(); await dialog.getByRole('button', { name: translate('Start a new selection'), exact: true }).click();
  await input.fill('=ZONE-M1'); await matching.getByRole('checkbox').check(); await input.press('Escape');
  await expect(dialog).toHaveCount(0); expect(requests.length).toBe(beforeCancel);
  expect(requests.at(-1)?.filters?.equipment).toEqual(['=ZONE-IDLE']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
});
