import { expect, test } from '@playwright/test';
import { PerspectiveCamera, Vector3 } from 'three';
import { installDesktopConsistencyFixture } from './desktop-consistency-fixture';
import { familyDates, familyReport, familySelection } from '../test/fixtures/equipment-family';
import { equipmentLocations } from '../test/fixtures/equipment-location';
import { german } from '../src/localization/de';
import { identity, darkIdentity } from '../src/design/identity';
import type { ReportRequest } from '../src/features/analysis/domain/models';
import { hoverTopView } from './locator-pointer';

for (const scenario of [{ width: 1440, language: 'en', appearance: 'light' }, { width: 390, language: 'de', appearance: 'dark' }]) {
  test(`integrated charts and real 3D analysis at ${scenario.width}px`, async ({ page }, info) => {
    test.setTimeout(60_000); // Includes both sphere floor cuts, camera movement and analytical drilldowns.
    const t = (value: string) => scenario.language === 'de' ? german[value] ?? value : value;
    await page.setViewportSize({ width: scenario.width, height: 1050 });
    await page.addInitScript(value => {
      localStorage.setItem('iop.language', value.language); localStorage.setItem('iop.appearance', value.appearance);
    }, scenario);
    await installDesktopConsistencyFixture(page);
    const errors: string[] = [], writes: string[] = [];
    let includeIdle = false;
    let duplicateMotor = false;
    let clustered = false;
    let locationReads = 0;
    const reports: ReportRequest[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error' && /THREE.WebGLProgram|VALIDATE_STATUS|Shader Error/.test(message.text())) errors.push(message.text());
    });
    page.on('request', request => { if (/\/locator\/(save|bootstrap|apply-model|upload-reference)/.test(request.url())) writes.push(request.url()); });
    await page.route('**/api/v1/analytics/availability', route => route.fulfill({ json: { dates: familyDates, latestDate: '2026-11-08', revision: 'r1', siteTimeZone: 'Europe/Zurich' } }));
    await page.route('**/api/v1/analytics/report', route => {
      const request: ReportRequest = route.request().postDataJSON(); reports.push(request);
      return route.fulfill({ json: familyReport(request) });
    });
    await page.route('**/api/v1/analytics/equipment-search', route => route.fulfill({ json: {
      values: familySelection.filters!.equipment.map(code => ({ code, sector: 'Hall A', area: 'Area A' })), more: false,
    } }));
    await page.route('**/api/v1/locator/locate-equipment', route => {
      locationReads++;
      expect(route.request().postDataJSON()).toEqual({ sector: 'Hall A', area: 'Area A', codes: familySelection.filters!.equipment });
      const locations = structuredClone(equipmentLocations(includeIdle));
      if (!duplicateMotor) locations.equipment.find(item => item.code === '=ZONE-M1')!.placements.splice(1);
      locations.scenes[0].content.components = [...locations.scenes[0].content.components, { ...locations.scenes[0].content.components[1],
        id: 'unreported-sensor', label: 'Registered unreported sensor', assetId: 'asset-unreported',
        kind: 'photoelectric-sensor', x: .85, width: .02, depth: .004, height: .016, rotation: 90 }];
      if (clustered) for (const scene of locations.scenes) for (const component of scene.content.components) {
        const index = ['Sensor S1', 'Motor M1', 'Idle sensor'].indexOf(component.id);
        if (index >= 0) Object.assign(component, { x: .478 + index * .022, elevation: .03,
          width: component.kind === 'motor' ? .012 : .008, depth: .014, height: .016 });
      }
      return route.fulfill({ json: locations });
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
    const palette = scenario.appearance === 'dark' ? darkIdentity : identity;
    const action = page.getByRole('dialog', { name: t('Equipment action'), exact: true });
    await expect(data.getByRole('heading', { name: t('Equipment frequency'), exact: true })).toBeVisible();
    await expect(spatial.locator('.locator-analysis-panel')).toHaveCount(0);
    expect(locationReads).toBe(0);
    await page.screenshot({ path: info.outputPath('data-first.png') });
    await expect(data.getByRole('table')).toHaveCount(0);
    const charts = await data.getByRole('heading').allTextContents();
    expect(charts.indexOf(t('Combined family activity over time'))).toBe(charts.indexOf(t('Equipment alarm time')) + 1);
    const initialPlot = spatial.locator('.analysis-spatial-comparison .analysis-plot').first();
    const beforeChoice = reports.length;
    await initialPlot.locator(`svg path[fill="${palette.chartFrequency}"]`).first().click({ force: true });
    await expect(action).toContainText('=ZONE-S1');
    expect(locationReads).toBe(0);
    expect(reports.length).toBe(beforeChoice);
    await action.screenshot({ path: info.outputPath('equipment-action-dialog.png') });
    await action.getByRole('button', { name: t('Cancel'), exact: true }).click();
    await expect(modes.getByRole('button', { name: t('Data only'), exact: true })).toHaveAttribute('aria-pressed', 'true');
    expect(reports.length).toBe(beforeChoice);
    await initialPlot.locator(`svg path[fill="${palette.chartFrequency}"]`).first().click({ force: true });
    await action.getByRole('button', { name: t('Locate in 3D model'), exact: true }).click();
    await expect(modes.getByRole('button', { name: t('Data and model'), exact: true })).toHaveAttribute('aria-pressed', 'true');
    const model = spatial.locator('.locator-analysis-panel');
    const modelCanvas = model.locator('.locator-canvas');
    const captureSurface = async (name: string) => {
      const view = model.locator('.locator-scene-canvas');
      await view.evaluate(element => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 110));
      await view.screenshot({ path: info.outputPath(name) });
    };
    const headingBox = await model.getByRole('heading', { name: t('3D analysis model'), exact: true }).boundingBox();
    await expect(modelCanvas.locator('canvas')).toBeVisible();
    const canvasBox = (await modelCanvas.boundingBox())!;
    expect(canvasBox.y - headingBox!.y).toBeLessThan(100);
    if (scenario.width < 1100) expect(canvasBox.y).toBeLessThan((await data.boundingBox())!.y);
    for (const group of ['Move view', 'Orbit view', 'Zoom view', 'View presets']) {
      await expect(model.getByRole('group', { name: t(group), exact: true })).toContainText(t(group));
    }
    for (const group of await model.locator('.locator-camera-group').all()) {
      const boundary = (await group.boundingBox())!;
      for (const control of await group.locator('button, select').all()) {
        const box = (await control.boundingBox())!;
        expect(box.x + box.width).toBeLessThanOrEqual(boundary.x + boundary.width + 1);
      }
    }
    const canvas = modelCanvas.locator('canvas'), initialModel = await canvas.screenshot();
    await expect(model.getByRole('combobox', { name: t('Visualization'), exact: true })).toHaveValue('both');
    await expect(model.getByRole('note', { name: t('Analytical heat scale') })).toContainText(t('Frequency'));
    await expect(model.getByRole('note', { name: t('Analytical heat scale') })).toContainText(t('Alarm minutes'));
    await expect(model.getByRole('heading', { name: '=ZONE-S1', exact: true })).toBeVisible();
    await expect(model.getByRole('button', { name: t('Focus selected component'), exact: true })).toBeEnabled();
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await model.getByRole('combobox', { name: t('View preset'), exact: true }).selectOption('top');
    await hoverTopView(page, canvas, [-20, 3.4, 0]);
    await expect(model.getByRole('tooltip')).toContainText('=ZONE-S1');
    await expect(model.getByRole('tooltip')).toContainText(t('Frequency: {0} · Alarm minutes: {1}').replace('{0}', '6').replace('{1}', '0'));
    await hoverTopView(page, canvas, [-21.3, 4.75, 0]);
    await expect(model.getByRole('tooltip')).toContainText('=ZONE-S1');
    await model.locator('.locator-scene-canvas').screenshot({ path: info.outputPath('dual-metric-hover.png') });
    // Hit only the outer neutral track, beyond the registered sensor's physical body.
    await hoverTopView(page, canvas, [36.3, 1.346, 0]);
    await expect(model.getByRole('tooltip')).toContainText('Registered unreported sensor');
    await expect(model.getByRole('tooltip')).toContainText(t('No selected analytical data'));
    await expect(model.getByRole('tooltip')).not.toContainText(t('Frequency: {0} · Alarm minutes: {1}').replace('{0}', '0').replace('{1}', '0'));
    await page.mouse.down(); await page.mouse.up();
    await model.getByRole('button', { name: t('Focus selected component'), exact: true }).click();
    await model.locator('.locator-scene-canvas').screenshot({ path: info.outputPath('registered-missing-data-rings.png') });
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await model.getByRole('combobox', { name: t('View preset'), exact: true }).selectOption('top');
    await hoverTopView(page, canvas, [20, 3.4, 0]);
    await expect(model.getByRole('tooltip')).toContainText('=ZONE-M1');
    await expect(model.getByRole('tooltip')).toContainText(t('Frequency: {0} · Alarm minutes: {1}').replace('{0}', '4').replace('{1}', '20'));
    await page.mouse.down(); await page.mouse.up();
    await expect(model.getByRole('heading', { name: '=ZONE-M1', exact: true })).toBeVisible();
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await model.getByRole('button', { name: t('Focus selected component'), exact: true }).click();
    await expect(model.getByRole('tooltip')).toHaveCount(0);
    await model.locator('.locator-scene-canvas').scrollIntoViewIfNeeded();
    await model.locator('.locator-scene-canvas').screenshot({ path: info.outputPath('dual-metric-selection.png') });
    await model.getByRole('button', { name: t('Pan right'), exact: true }).click();
    expect((await canvas.screenshot()).equals(initialModel)).toBe(false);
    await model.getByRole('button', { name: t('Rotate up'), exact: true }).click();
    await modelCanvas.evaluate(element => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 160));
    await page.screenshot({ path: info.outputPath('model-first-controls.png') });
    await model.getByText(t('Equipment location details'), { exact: true }).click();
    const table = model.getByRole('table', { name: t('Selected equipment · physical coverage and measures'), exact: true });
    await expect(table.locator('tbody tr')).toHaveCount(3);
    await expect(model.locator('.locator-canvas canvas')).toBeVisible();
    await table.getByRole('button', { name: '=ZONE-S1', exact: true }).click();
    await expect(model.getByRole('heading', { name: '=ZONE-S1', exact: true })).toBeVisible();
    await expect(model.getByRole('button', { name: t('Focus selected component'), exact: true })).toBeEnabled();
    const visualization = model.getByRole('combobox', { name: t('Visualization'), exact: true });
    expect(await visualization.locator('option').allTextContents()).toEqual([t('Dual rings'), t('Frequency surface'), t('Alarm-time surface'), t('Frequency spheres'), t('Alarm-time spheres')]);
    const readsBeforeSurface = locationReads;
    for (const metric of ['frequency-spheres', 'seconds-spheres']) {
      await visualization.selectOption(metric);
      await expect(canvas).toBeVisible();
      await expect(model.getByRole('heading', { name: '=ZONE-S1', exact: true })).toBeVisible();
      const share = model.locator('.locator-analysis-selection').getByText(metric === 'frequency-spheres' ? '60%' : '0%', { exact: true });
      await expect(share).toBeVisible();
      await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
      await model.getByRole('combobox', { name: t('View preset'), exact: true }).selectOption('top');
      await expect(model.getByRole('note', { name: t('Analytical heat scale') })).toContainText(t('Relative intensity'));
      await captureSurface(`${metric}-distant-overview.png`);
      await hoverTopView(page, canvas, [-20, 1.32, 0]);
      await expect(model.getByRole('tooltip')).toContainText('=ZONE-S1');
      await expect(model.getByRole('tooltip')).toContainText(t('Share of selected total'));
      await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
      await model.getByRole('button', { name: t('Focus selected component'), exact: true }).click();
      await captureSurface(`${metric}-focused.png`);
      await model.locator('.locator-heat-legend').screenshot({ path: info.outputPath(`${metric}-legend.png`) });
      // Both fixture sources are centered at y=2.2; their 3.2-radius clouds cross the floor.
      const sourceX = metric === 'frequency-spheres' ? -20 : 20;
      if (metric === 'seconds-spheres') await table.getByRole('button', { name: '=ZONE-M1', exact: true }).click();
      await model.getByRole('button', { name: t('Focus selected component'), exact: true }).click();
      const base = model.getByRole('checkbox', { name: t('Show base plane'), exact: true });
      await base.uncheck();
      const preset = model.getByRole('combobox', { name: t('View preset'), exact: true });
      await preset.selectOption('front');
      await expect(preset).toHaveValue('front');
      const bounds = (await canvas.boundingBox())!;
      const front = new PerspectiveCamera(45, bounds.width / bounds.height, .1, 1500);
      front.position.set(sourceX, 2.2, 45); front.lookAt(sourceX, 2.2, 0); front.updateMatrixWorld();
      const points = [-.65, .3].map(y => {
        const point = new Vector3(sourceX, y, 0).project(front);
        return [(point.x + 1) / 2, (point.y + 1) / 2];
      });
      const pixels = await canvas.evaluate((element, points) => {
        // Read immediately after a synchronous render, before WebGL clears its drawing buffer.
        window.dispatchEvent(new Event('resize'));
        const gl = (element as HTMLCanvasElement).getContext('webgl2')!;
        return points.map(([x, y]) => {
          const pixel = new Uint8Array(4);
          gl.readPixels(Math.floor(x * gl.drawingBufferWidth), Math.floor(y * gl.drawingBufferHeight), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          return [...pixel].slice(0, 3);
        });
      }, points);
      const background = palette.canvas.slice(1).match(/../g)!.map(channel => parseInt(channel, 16));
      expect(pixels[0].every((channel, index) => Math.abs(channel - background[index]) <= 2), JSON.stringify(pixels)).toBe(true);
      expect(pixels[1][0] - pixels[1][1], JSON.stringify(pixels)).toBeGreaterThan(10);
      await captureSurface(`${metric}-front-floor-cut.png`);
      await preset.selectOption('bottom');
      await expect(base).not.toBeChecked();
      await captureSurface(`${metric}-below-floor.png`);
      await base.check();
      await table.getByRole('button', { name: '=ZONE-S1', exact: true }).click();
    }
    expect(locationReads).toBe(readsBeforeSurface);
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await model.getByRole('combobox', { name: t('View preset'), exact: true }).selectOption('top');
    await visualization.selectOption('frequency');
    await hoverTopView(page, canvas, [-20, 15.28, 0]);
    await expect(model.getByRole('tooltip')).toContainText('=ZONE-S1');
    await expect(model.getByRole('tooltip')).toContainText(t('Frequency: {0} · Alarm minutes: {1}').replace('{0}', '6').replace('{1}', '0'));
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await captureSurface('frequency-surface.png');
    // A chart preview identifies the peak above the terrain and restores the
    // explicitly chosen component without replacing the canvas or issuing reads.
    await table.getByRole('button', { name: '=ZONE-M1', exact: true }).click();
    await expect(model.getByRole('combobox', { name: t('Equipment placement'), exact: true })).toHaveCount(0);
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await captureSurface('surface-persistent-motor.png');
    const retainedCanvas = await canvas.elementHandle();
    const previewPlot = spatial.locator('.analysis-spatial-comparison .analysis-plot').first();
    const readsBeforePreview = locationReads, reportsBeforePreview = reports.length;
    await previewPlot.locator(`svg path[fill="${palette.chartFrequency}"]`).first().hover({ force: true });
    await expect(model.getByRole('heading', { name: '=ZONE-M1', exact: true })).toBeAttached();
    await expect(model.getByRole('combobox', { name: t('Equipment placement'), exact: true })).toHaveCount(0);
    expect(await canvas.evaluate((element, retained) => element === retained, retainedCanvas)).toBe(true);
    await page.screenshot({ path: info.outputPath('surface-chart-hover.png'), fullPage: true });
    await previewPlot.dispatchEvent('pointerleave');
    await captureSurface('surface-restored-motor.png');
    expect(locationReads).toBe(readsBeforePreview); expect(reports.length).toBe(reportsBeforePreview);
    await table.getByRole('button', { name: '=ZONE-S1', exact: true }).click();
    await model.getByRole('combobox', { name: t('Visualization'), exact: true }).selectOption('seconds');
    await expect(model.getByRole('note', { name: t('Analytical heat scale') })).toContainText('20');
    await expect(model.getByRole('note', { name: t('Analytical heat scale') })).not.toContainText(t('Outer ring: frequency. Inner ring: alarm time. Each arc shows its value relative to the selected maximum. Registered components retain empty rings for zero or unavailable data; hover for values. Gold outline: selected component.'));
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await model.getByRole('combobox', { name: t('View preset'), exact: true }).selectOption('top');
    await hoverTopView(page, canvas, [20, 15.28, 0]);
    await expect(model.getByRole('tooltip')).toContainText('=ZONE-M1');
    await expect(model.getByRole('tooltip')).toContainText(t('Frequency: {0} · Alarm minutes: {1}').replace('{0}', '4').replace('{1}', '20'));
    await page.mouse.down(); await page.mouse.up();
    await expect(model.getByRole('heading', { name: '=ZONE-M1', exact: true })).toBeVisible();
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await captureSurface('alarm-time-surface.png');
    await model.getByRole('button', { name: t('Focus selected component'), exact: true }).click();
    const presets = model.getByRole('combobox', { name: t('View preset'), exact: true });
    for (const value of ['isometric-front', 'isometric-front-right', 'front', 'left', 'isometric-back-left', 'top']) {
      await presets.selectOption(value);
      await expect(presets).toHaveValue(value);
    }
    await hoverTopView(page, canvas, [20, 15.28, 0], [20, 1.24, 0], 45);
    await expect(model.getByRole('tooltip')).toContainText('=ZONE-M1');
    await presets.selectOption('isometric-front');
    await captureSurface('focused-inclined-front.png');
    await model.getByRole('button', { name: t('Pan left'), exact: true }).click();
    await expect(presets).toHaveValue('');
    await presets.selectOption('isometric-front');
    await canvas.scrollIntoViewIfNeeded();
    const orbitBounds = (await canvas.boundingBox())!;
    await page.mouse.move(orbitBounds.x + orbitBounds.width / 2, orbitBounds.y + orbitBounds.height / 2);
    await page.mouse.down();
    await page.mouse.move(orbitBounds.x + orbitBounds.width / 2 + 30, orbitBounds.y + orbitBounds.height / 2 + 15);
    await page.mouse.up();
    await expect(presets).toHaveValue('');
    await presets.selectOption('isometric-front-right');
    await captureSurface('focused-isometric.png');
    await model.locator('.locator-camera-toolbar').scrollIntoViewIfNeeded();
    await model.locator('.locator-camera-toolbar').screenshot({ path: info.outputPath('grouped-camera-controls.png') });
    expect(locationReads).toBe(readsBeforeSurface);
    await model.locator('.locator-canvas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('spatial-analysis-active.png') });
    await modes.getByRole('button', { name: t('Model only'), exact: true }).click();
    await expect(data).toHaveCount(0);
    await expect(page.locator('.analysis-family-members')).toHaveCount(0);
    await expect(page.locator('.analysis-family-detail .iop-metric-grid')).toHaveCount(0);
    await expect(model.getByRole('combobox', { name: t('Visualization'), exact: true })).toHaveValue('seconds');
    await model.locator('.locator-canvas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('model-only.png') });
    await modes.getByRole('button', { name: t('Data and model'), exact: true }).click();
    // The actual chart opens a choice; locating focuses the model without filtering the family.
    const plot = spatial.locator('.analysis-spatial-comparison .analysis-plot').first();
    await plot.scrollIntoViewIfNeeded();
    await table.getByRole('button', { name: '=ZONE-M1', exact: true }).click();
    await plot.scrollIntoViewIfNeeded();
    await plot.locator(`svg path[fill="${palette.chartFrequency}"]`).first().click({ force: true });
    await expect(model.getByRole('heading', { name: '=ZONE-S1', exact: true })).toBeAttached();
    await action.getByRole('button', { name: t('Locate in 3D model'), exact: true }).click();
    await expect(model.getByRole('heading', { name: '=ZONE-S1', exact: true })).toBeVisible();
    await expect(page.locator('.analysis-family-detail')).toBeVisible();
    await plot.locator(`svg path[fill="${palette.chartFrequency}"]`).first().click({ force: true });
    await action.getByRole('button', { name: t('Analyze this equipment'), exact: true }).click();
    await expect(page.getByRole('heading', { name: t('Equipment detail') + ' · =ZONE-S1', exact: true })).toBeVisible();
    await page.getByRole('button', { name: t('Back to general analysis'), exact: true }).click();
    await expect(modes.getByRole('button', { name: t('Data and model'), exact: true })).toHaveAttribute('aria-pressed', 'true');
    duplicateMotor = true;
    await model.getByRole('button', { name: t('Refresh equipment locations'), exact: true }).click();
    await expect(model.getByText(t('Equipment with multiple placements has no analytical markers. Review its links in Asset Locator.'), { exact: true })).toBeVisible();
    await model.getByText(t('Equipment location details'), { exact: true }).click();
    await model.getByRole('combobox', { name: t('Visualization'), exact: true }).selectOption('seconds');
    await table.getByRole('button', { name: '=ZONE-M1', exact: true }).click();
    await expect(table.getByRole('row', { name: /=ZONE-M1/ }).locator('td')).toHaveText([t('Multiple placements require review'), '4', '20']);
    await expect(model.getByRole('note', { name: t('Analytical heat scale') })).not.toContainText('20');
    await model.screenshot({ path: info.outputPath('duplicate-placement-review.png') });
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
    duplicateMotor = false;
    await model.getByRole('button', { name: t('Refresh equipment locations'), exact: true }).click();
    await model.getByText(t('Equipment location details'), { exact: true }).click();
    await expect(table.getByRole('row', { name: /=ZONE-IDLE/ })).toContainText(t('Located'));
    const detail = page.locator('.analysis-family-detail');
    await detail.getByRole('combobox', { name: t('Inspect period'), exact: true }).selectOption('day');
    await detail.getByLabel(t('Family reporting day'), { exact: true }).fill('2026-11-04');
    await expect(table.getByRole('row', { name: /=ZONE-M1/ }).locator('td')).toHaveText([t('Located'), '0', '0']);
    await expect(model.getByRole('combobox', { name: t('Visualization'), exact: true })).toHaveValue('seconds');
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
    await expect(action).toContainText('=ZONE-S1');
    expect(locationReads).toBe(readsBeforeDrill);
    await action.getByRole('button', { name: t('Analyze this equipment'), exact: true }).click();
    await expect(page.getByRole('heading', { name: t('Equipment detail') + ' · =ZONE-S1', exact: true })).toBeVisible();
    await expect(page.locator('.analysis-spatial-comparison')).toHaveCount(0);
    expect(locationReads).toBe(readsBeforeDrill);
    await page.getByRole('button', { name: t('Back to general analysis'), exact: true }).click();
    await expect(detail).toBeVisible();
    await expect(data.getByRole('heading', { name: t('Equipment frequency'), exact: true })).toBeVisible();
    await expect(data.getByRole('table')).toHaveCount(0);
    await expect(page.getByRole('button', { name: t('Back to general analysis'), exact: true })).toHaveCount(0);
    clustered = true;
    await modes.getByRole('button', { name: t('Data and model'), exact: true }).click();
    await expect(model.locator('.locator-canvas canvas')).toBeVisible();
    await expect(model.getByRole('combobox', { name: t('Visualization'), exact: true })).toHaveValue('both');
    await model.getByText(t('Equipment location details'), { exact: true }).click();
    await table.getByRole('button', { name: '=ZONE-S1', exact: true }).click();
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await model.getByRole('combobox', { name: t('View preset'), exact: true }).selectOption('top');
    await hoverTopView(page, model.locator('.locator-canvas canvas'), [-3.5, 2.9, 0]);
    await expect(model.getByRole('tooltip')).toContainText('=ZONE-S1');
    await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
    await model.getByRole('button', { name: t('Focus selected component'), exact: true }).click();
    await model.locator('.locator-scene-canvas').scrollIntoViewIfNeeded();
    await model.locator('.locator-scene-canvas').screenshot({ path: info.outputPath('dual-progress-rings-clustered.png') });
    for (const metric of ['frequency', 'seconds', 'frequency-spheres', 'seconds-spheres']) {
      await visualization.selectOption(metric);
      await expect(canvas).toBeVisible();
      await model.getByRole('button', { name: t('Reset view'), exact: true }).click();
      await model.getByRole('button', { name: t('Focus selected component'), exact: true }).click();
      await captureSurface(`${metric}-surface-clustered.png`);
      await expect(model.getByRole('heading', { name: '=ZONE-S1', exact: true })).toBeVisible();
    }
    await canvas.evaluate(element => element.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
    await expect(model.getByRole('alert')).toContainText(t('3D rendering is unavailable on this device. Use the component list below to inspect the model.'));
    await expect(table.getByRole('row', { name: /=ZONE-S1/ })).toContainText('6');
    await visualization.selectOption('both');
    await expect(canvas).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]); expect(writes).toEqual([]);
  });
}
