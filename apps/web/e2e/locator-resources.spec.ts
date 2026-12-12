import { expect, test, type Page } from "@playwright/test";
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { installDesktopConsistencyFixture } from "./desktop-consistency-fixture";
import { componentKinds, type Asset, type Reference, type Save, type Scene, type TemplateDefaults } from "../src/features/asset-locator/domain/models";
import type { ComponentType } from '../src/features/asset-locator/domain/models';
import type { SaveInput as RegisterAssetInput } from '../src/features/assets/domain/models';
import { hoverTopView } from './locator-pointer';

// Verify the native scrollbar requested for the editor, including in screenshots.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

async function installLocatorFixture(page: Page, canManage: boolean, appearance: 'light' | 'dark' = 'light', language: 'en' | 'de' = 'en', assumedConveyorWidthMeters?: number, templateDefaults?: TemplateDefaults) {
  const base = await installDesktopConsistencyFixture(page);
  const referenceRequests: string[] = [], searches: unknown[] = [];
  const saves: Save[] = [];
  const componentTypes: ComponentType[] = [];
  const registeredAssets: Asset[] = [];
  const uploadedReferences: Reference[] = [], referenceUploads: { name: string; group: string; bytes: number }[] = [];
  const uploadedImages = new Map<string, Buffer>();
  const scenes: Scene[] = Array.from({ length: 71 }, (_, index) => ({
    id: `area-${index}`, revision: 1, authorId: "admin", createdAt: "2026-10-20T12:00:00Z", updatedAt: "2026-10-20T12:00:00Z",
    content: { name: `Assembly area ${String(index).padStart(2, "0")}`, group: index === 70 ? "Packing" : "Assembly", locationId: "assembly", referenceId: `reference-${index}`, description: "Synthetic schematic", calibration: "pending", surveyNote: "", components: index ? [] : [
      { id: "sensor-a", kind: "sensor", label: "Guard sensor", x: .4, y: .4, elevation: null, rotation: 0, width: .02, depth: .02, height: .04, assetId: "", verification: "provisional", note: "" },
      { id: "conveyor-a", kind: "conveyor", label: "Assembly conveyor", x: .6, y: .6, elevation: null, rotation: 0, width: .2, depth: .04, height: .02, assetId: "", verification: "provisional", note: "" },
      { id: "curve-a", kind: "curve", label: "Quarter-turn conveyor", x: .25, y: .45, elevation: null, rotation: 0, width: .2, depth: .4, height: .02, assetId: "", verification: "provisional", note: "" },
      { id: "s-curve-a", kind: "s-curve", label: "S conveyor", x: .7, y: .3, elevation: null, rotation: 0, width: .3, depth: .25, height: .02, assetId: "", verification: "provisional", note: "" },
      { id: "motor-a", kind: "motor", label: "Drive A", x: .47, y: .6, elevation: -.1, rotation: 0, width: .05, depth: .05, height: .05, assetId: "", verification: "provisional", note: "" },
      { id: "motor-b", kind: "motor", label: "Drive B", x: .68, y: .6, elevation: -.15, rotation: 0, width: .05, depth: .05, height: .05, assetId: "", verification: "provisional", note: "" },
      { id: "beam-a", kind: "photoelectric-sensor", label: "Optical barrier", x: .6, y: .6, elevation: 0, rotation: 0, width: .05, depth: .01, height: .05, assetId: "", verification: "provisional", note: "" },
    ] },
  }));
  await page.route(/\/api\/v1\/locator\//, async route => {
    const path = new URL(route.request().url()).pathname;
    if (path.includes("/references/")) {
      referenceRequests.push(path);
      return route.fulfill({ contentType: "image/png", body: uploadedImages.get(path.split('/').at(-1)!) ?? Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==", "base64") });
    }
    if (path.endsWith('/upload-reference')) {
      const bytes = route.request().postDataBuffer()!, headers = route.request().headers();
      const name = decodeURIComponent(headers['x-iop-reference-name']), group = decodeURIComponent(headers['x-iop-reference-group']);
      referenceUploads.push({ name, group, bytes: bytes.length });
      const id = createHash('sha256').update(bytes).digest('hex'); uploadedImages.set(id, bytes);
      const reference: Reference = { id, sha256: id, name, group, sourcePath: 'Uploaded/' + name, width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), bytes: bytes.length, kind: 'schematic', importedAt: '2026-12-04T12:00:00.000Z' };
      uploadedReferences.push(reference); return route.fulfill({ json: reference });
    }
    const input = route.request().postDataJSON();
    if (path.endsWith('/component-types')) return route.fulfill({ json: { types: componentTypes } });
    if (path.endsWith('/save-component-type')) {
      const { expectedRevision, ...definition } = input;
      const saved = { ...definition, id: input.id || `type-${componentTypes.length + 1}`, revision: expectedRevision + 1 };
      const prior = componentTypes.findIndex(type => type.id === saved.id);
      if (prior < 0) componentTypes.push(saved); else componentTypes[prior] = saved;
      return route.fulfill({ json: saved });
    }
    if (path.endsWith('/import-component-types')) {
      for (const definition of input.types) if (!componentTypes.some(type => type.code === definition.code)) componentTypes.push({ ...definition, id: `type-${componentTypes.length + 1}`, revision: 1 });
      return route.fulfill({ json: { types: componentTypes } });
    }
    if (path.endsWith("/context")) return route.fulfill({ json: { componentTypes, canManage, canUploadReference: canManage, ...(templateDefaults ? { templateDefaults } : {}), ...(assumedConveyorWidthMeters === undefined ? {} : {assumedConveyorWidthMeters}), referenceDimensions: [...scenes.map(scene => ({ id: scene.content.referenceId, width: 4096, height: 2048 })), ...uploadedReferences.map(({ id, width, height }) => ({ id, width, height }))], references: canManage ? [...scenes.map(scene => ({ id: scene.content.referenceId, name: scene.content.name, group: scene.content.group, width: 4096, height: 2048, kind: "schematic" })), ...uploadedReferences] : [], locations: [{ id: "assembly", label: "Assembly", parentId: "" }], componentCatalog: componentKinds.map(kind => ({ kind, width: (kind === 'tapered-roller-curve' || kind === 'belt-junction') ? .12 : .2, depth: (kind === 'tapered-roller-curve' || kind === 'belt-junction') ? .12 : .04, height: .025 })), coordinateSystem: "image-local normalized", globalCalibration: "pending" } });
    if (path.endsWith("/query")) return route.fulfill({ json: { scenes, total: scenes.length } });
    if (path.endsWith("/detail")) {
      const scene = scenes.find(scene => scene.id === input.id);
      return route.fulfill({ json: { scene, assets: registeredAssets.filter(asset => scene?.content.components.some(component => component.assetId === asset.id)), problems: { items: [], coverage: [] } } });
    }
    if (path.endsWith("/save")) {
      saves.push(input);
      const content: Scene['content'] = structuredClone(input.content);
      for (const registration of input.registrations ?? []) {
        const request = registration.request as RegisterAssetInput;
        const id = request.id || 'registered-' + request.key;
        const asset = { id, ...request.content };
        const existing = registeredAssets.findIndex(value => value.id === id);
        if (existing >= 0) registeredAssets[existing] = asset; else registeredAssets.push(asset);
        content.components = content.components.map(component => component.id === registration.componentId ? { ...component, assetId: id } : component);
      }
      const index = scenes.findIndex(scene => scene.id === input.id);
      scenes[index] = { ...scenes[index], revision: scenes[index].revision + 1, content };
      return route.fulfill({ json: scenes[index] });
    }
    if (path.endsWith("/search")) {
      searches.push(input);
      const matches = registeredAssets.filter(asset => `${asset.code} ${asset.name}`.toLowerCase().includes(input.search.toLowerCase()));
      return route.fulfill({ json: { results: matches.slice(0, 200).map(asset => ({ asset, placements: scenes.flatMap(scene => scene.content.components.filter(component => component.assetId === asset.id).map(component => ({ sceneId: scene.id, sceneName: scene.content.name, componentId: component.id, label: component.label, verification: component.verification }))) })), problems: { items: [], coverage: [] }, total: matches.length, limit: 200 } });
    }
    throw new Error(`Unexpected Locator fixture request ${path}`);
  });
  await page.emulateMedia({ colorScheme: appearance, reducedMotion: "reduce" });
  await page.addInitScript(value => { localStorage.setItem("iop.language", value.language); localStorage.setItem("iop.appearance", value.appearance); }, { appearance, language });
  await page.goto("/");
  await page.getByRole("navigation", { name: language === 'de' ? 'Hauptnavigation' : 'Main navigation', exact: true }).getByRole("button", { name: "Asset Locator", exact: true }).click();
  return { ...base, referenceRequests, searches, saves, scenes, registeredAssets, referenceUploads };
}

async function appendDriveGroup(page: Page, count: number, language: 'en' | 'de') {
  const de = language === 'de', main = page.getByRole('main');
  const first = main.getByRole('combobox', { name: de ? 'Rollen je Gruppe 1' : 'Rollers in group 1', exact: true });
  if (await first.inputValue() === '') await first.selectOption(String(count));
  else {
    await main.getByRole('spinbutton', { name: de ? 'Rollenzahl für neue Gruppe' : 'Additional group size', exact: true }).fill(String(count));
    await main.getByRole('button', { name: de ? 'Rollenantriebsgruppe hinzufügen' : 'Add roller drive group', exact: true }).click();
  }
}

for (const variant of [{ name: 'desktop', width: 1440, height: 1000, language: 'en' as const, appearance: 'light' as const }, { name: 'mobile', width: 390, height: 844, language: 'de' as const, appearance: 'dark' as const }]) {
  test(`Conveyor endpoint heights and legs persist on ${variant.name}`, async ({ page }, info) => {
    await page.setViewportSize(variant);
    const fixture = await installLocatorFixture(page, true, variant.appearance, variant.language);
    fixture.scenes[0].content.widthMeters = 40;
    const label = (en: string, de: string) => variant.language === 'de' ? de : en;
    const main = page.getByRole('main');
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    await main.getByRole('button', { name: /Assembly conveyor/ }).click();
    const start = label('Start surface height (-X)', 'Oberflaechenhoehe Anfang (-X)');
    const end = label('End surface height (+X)', 'Oberflaechenhoehe Ende (+X)');
    await main.getByRole('combobox', { name: start + ' ' + label('Unit', 'Einheit'), exact: true }).selectOption('m');
    await main.getByRole('spinbutton', { name: start, exact: true }).fill('1');
    await main.getByRole('combobox', { name: end + ' ' + label('Unit', 'Einheit'), exact: true }).selectOption('m');
    await main.getByRole('spinbutton', { name: end, exact: true }).fill('2');
    const count = main.getByRole('spinbutton', { name: label('Individual leg count', 'Anzahl einzelner Stuetzbeine'), exact: true });
    const save = main.getByRole('button', { name: label('Save scene revision', 'Szenenversion speichern'), exact: true });
    await main.getByLabel(label('Revision note', 'Versionsnotiz'), { exact: true }).fill('Incline the surface and configure five legs');
    await count.fill('3.5'); await expect(save).toBeDisabled();
    await count.fill('5'); await expect(save).toBeEnabled();
    await main.getByRole('button', { name: label('Focus selected component', 'Ausgewählte Komponente fokussieren'), exact: true }).click();
    await main.locator('.locator-canvas canvas').scrollIntoViewIfNeeded();
    await main.locator('.locator-model-pane').screenshot({ path: info.outputPath('inclined-conveyor-3d.png') });
    await main.locator('[data-tool="modify"]').screenshot({ path: info.outputPath('inclined-conveyor-editor.png') });
    await save.click(); await expect.poll(() => fixture.saves.length).toBe(1);
    const saved = fixture.saves[0].content.components.find(component => component.id === 'conveyor-a')!;
    expect(saved.transportProfile).toEqual({ startHeight: 1 / 12, endHeight: 2 / 12, legCount: 5 });
    expect(saved).toMatchObject({ x: .6, y: .6, width: .2, depth: .04 });
    await page.reload();
    await page.getByRole('navigation', { name: label('Main navigation', 'Hauptnavigation'), exact: true }).getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    await main.getByRole('button', { name: /Assembly conveyor/ }).click();
    await expect(count).toHaveValue('5');
    await expect(main.getByRole('spinbutton', { name: end, exact: true })).toHaveValue('2');
    await main.getByRole('checkbox', { name: label('Has legs', 'Mit Stuetzbeinen'), exact: true }).uncheck();
    await main.getByLabel(label('Revision note', 'Versionsnotiz'), { exact: true }).fill('Remove conveyor legs');
    await save.click(); await expect.poll(() => fixture.saves.length).toBe(2);
    expect(fixture.saves[1].content.components.find(component => component.id === 'conveyor-a')?.transportProfile?.legCount).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test(`Circular curve angle radius and spacing persist on ${variant.name}`, async ({ page }, info) => {
    await page.setViewportSize(variant);
    const fixture = await installLocatorFixture(page, true, variant.appearance, variant.language);
    fixture.scenes[0].content.widthMeters = 20;
    fixture.scenes[0].content.components = [{ id: 'curve-spacing', kind: 'roller-curve', label: 'Spacing curve',
      x: .5, y: .5, elevation: null, rotation: 0, width: .05, depth: .08, height: .005, assetId: '', note: '', verification: 'provisional',
      rollerGroups: [{ rollerCount: 8, motorRoller: 3 }, { rollerCount: 8, motorRoller: null }] }];
    const label = (en: string, de: string) => variant.language === 'de' ? de : en;
    const main = page.getByRole('main');
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    await main.getByRole('button', { name: /Spacing curve/ }).click();
    await main.getByRole('button', { name: label('Configure circular geometry', 'Kreisgeometrie konfigurieren'), exact: true }).click();
    const angle = main.getByRole('spinbutton', { name: label('Curve angle (degrees)', 'Kurvenwinkel (Grad)'), exact: true });
    const radius = main.getByRole('spinbutton', { name: label('Outer roller-tip radius', 'Radius bis zum \u00e4u\u00dferen Rollenende'), exact: true });
    const spacing = main.getByRole('spinbutton', { name: label('Roller center spacing', 'Rollenabstand Mitte zu Mitte'), exact: true });
    await angle.fill('360'); await radius.fill('1.2'); await radius.blur();
    await main.getByLabel(label('Revision note', 'Versionsnotiz'), { exact: true }).fill('Configure a circular curve by radius and sweep');
    const save = main.getByRole('button', { name: label('Save scene revision', 'Szenenversion speichern'), exact: true });
    await angle.fill('361'); await expect(save).toBeDisabled();
    await angle.fill('360'); await spacing.fill(''); await expect(save).toBeDisabled();
    await spacing.fill('10'); await spacing.blur(); await expect(save).toBeEnabled();
    await expect(angle).toHaveValue('360'); await expect(radius).toHaveValue('1.2');
    await expect(main.getByRole('spinbutton', { name: label('Length', 'L\u00e4nge'), exact: true })).toHaveCount(0);
    await main.getByRole('button', { name: label('Focus selected component', 'Ausgew\u00e4hlte Komponente fokussieren'), exact: true }).click();
    await main.getByRole('combobox', { name: label('View preset', 'Ansichtsvorlage'), exact: true }).selectOption('top');
    await main.locator('.locator-model-pane').screenshot({ path: info.outputPath('circular-curve-3d.png') });
    await angle.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('circular-curve-responsive.png'), fullPage: true });
    await save.click(); await expect.poll(() => fixture.saves.length).toBe(1);
    const saved = fixture.saves[0].content.components[0];
    expect(saved.circularCurve).toMatchObject({ angle: 360, outerRadius: .06 });
    expect(saved).not.toHaveProperty('rollerDimensions');
    const count = saved.rollerGroups!.reduce((sum, group) => sum + group.rollerCount, 0);
    const centerRadius = saved.circularCurve!.outerRadius - saved.circularCurve!.rollerLength / 2;
    expect(2 * centerRadius * 20 * Math.sin(Math.PI / count)).toBeCloseTo(.1, 2);
    expect(saved.rollerGroups?.[0].motorRoller).toBe(3);
    await page.reload();
    await page.getByRole('navigation', { name: label('Main navigation', 'Hauptnavigation'), exact: true }).getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    await main.getByRole('button', { name: /Spacing curve/ }).click();
    await expect(angle).toHaveValue('360'); await expect(radius).toHaveValue('1.2');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
  test(`Belt junction settings persist on ${variant.name}`, async ({ page }, info) => {
    await page.setViewportSize(variant);
    const fixture = await installLocatorFixture(page, true, variant.appearance, variant.language);
    fixture.scenes[0].content.components = [];
    const label = (en: string, de: string) => variant.language === 'de' ? de : en;
    const main = page.getByRole('main');
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    const focus = main.getByRole('combobox', { name: label('Tool focus', 'Werkzeugauswahl'), exact: true });
    await focus.selectOption('add');
    await main.locator('[data-tool="add"]').getByRole('combobox', { name: label('Template family', 'Vorlagenfamilie'), exact: true }).selectOption('belts');
    await main.locator('[data-tool="add"]').getByRole('combobox', { name: label('Component template', 'Komponentenvorlage'), exact: true }).selectOption('belt-junction');
    await main.getByRole('button', { name: label('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen'), exact: true }).click();
    await focus.selectOption('modify');
    const count = main.getByRole('spinbutton', { name: label('Belt count', 'Anzahl der Gurte'), exact: true });
    const save = main.getByRole('button', { name: label('Save scene revision', 'Szenenversion speichern'), exact: true });
    await main.getByLabel(label('Revision note', 'Versionsnotiz'), { exact: true }).fill('Configure adjacent junction belts');
    await count.fill('0'); await expect(save).toBeDisabled();
    await count.fill('12'); await expect(save).toBeEnabled();
    const angle = main.getByRole('spinbutton', { name: label('Junction angle', 'Anschlusswinkel'), exact: true });
    await angle.fill('-0.1'); await expect(save).toBeDisabled();
    await angle.fill('90.1'); await expect(save).toBeDisabled();
    await angle.fill('0'); await expect(save).toBeEnabled();
    const endpoint = variant.name === 'desktop' ? 0 : 90;
    await angle.fill(String(endpoint));
    await main.getByRole('combobox', { name: label('Junction side', 'Anschlussseite'), exact: true }).selectOption('right');
    await main.getByRole('button', { name: label('Focus selected component', 'Ausgewählte Komponente fokussieren'), exact: true }).click();
    await main.getByRole('combobox', { name: label('View preset', 'Ansichtsvorlage'), exact: true }).selectOption('top');
    await main.locator('.locator-canvas canvas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('belt-junction-responsive.png'), fullPage: true });
    await main.locator('.locator-model-pane').screenshot({ path: info.outputPath('belt-junction-3d.png') });
    await main.locator('[data-tool="modify"]').screenshot({ path: info.outputPath('belt-junction-editor.png') });
    await save.click(); await expect.poll(() => fixture.saves.length).toBe(1);
    const component = fixture.saves[0].content.components.at(-1)!;
    expect(component).toMatchObject({ kind: 'belt-junction', junctionLayout: { count: 12, angle: endpoint, side: 'right' }, assetId: '' });
    expect(component).not.toHaveProperty('rollerGroups');
    await page.reload();
    await page.getByRole('navigation', { name: label('Main navigation', 'Hauptnavigation'), exact: true }).getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    await main.getByRole('button', { name: 'Belt junction — ' + label('Belt junction', 'Gurtanschlussförderer'), exact: true }).click();
    await expect(count).toHaveValue('12');
    await expect(main.getByRole('spinbutton', { name: label('Junction angle', 'Anschlusswinkel'), exact: true })).toHaveValue(String(endpoint));
    await expect(main.getByRole('combobox', { name: label('Junction side', 'Anschlussseite'), exact: true })).toHaveValue('right');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
  test(`Tapered roller curve count persists on ${variant.name}`, async ({ page }, info) => {
    await page.setViewportSize(variant);
    const fixture = await installLocatorFixture(page, true, variant.appearance, variant.language);
    const label = (en: string, de: string) => variant.language === 'de' ? de : en;
    const main = page.getByRole('main');
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    const focus = main.getByRole('combobox', { name: label('Tool focus', 'Werkzeugauswahl'), exact: true });
    await focus.selectOption('add');
    await main.locator('[data-tool="add"]').getByRole('combobox', { name: label('Template family', 'Vorlagenfamilie'), exact: true }).selectOption('rollers');
    await main.locator('[data-tool="add"]').getByRole('combobox', { name: label('Component template', 'Komponentenvorlage'), exact: true }).selectOption('tapered-roller-curve');
    await main.getByRole('button', { name: label('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen'), exact: true }).click();
    await focus.selectOption('modify');
    const count = main.getByRole('spinbutton', { name: label('Roller count', 'Anzahl der Rollen'), exact: true });
    const save = main.getByRole('button', { name: label('Save scene revision', 'Szenenversion speichern'), exact: true });
    await main.getByLabel(label('Revision note', 'Versionsnotiz'), { exact: true }).fill('Configure 23 tapered rollers');
    await count.fill('0'); await expect(save).toBeDisabled();
    await count.fill('23'); await expect(save).toBeEnabled();
    await main.getByRole('button', { name: label('Focus selected component', 'Ausgewählte Komponente fokussieren'), exact: true }).click();
    await main.locator('.locator-canvas canvas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('tapered-curve-responsive.png'), fullPage: true });
    await main.locator('.locator-model-pane').screenshot({ path: info.outputPath('tapered-curve-3d.png') });
    await main.locator('[data-tool="modify"]').screenshot({ path: info.outputPath('tapered-curve-editor.png') });
    await save.click(); await expect.poll(() => fixture.saves.length).toBe(1);
    const component = fixture.saves[0].content.components.at(-1)!;
    expect(component).toMatchObject({ kind: 'tapered-roller-curve', rollerCount: 23, assetId: '' });
    expect(component).not.toHaveProperty('rollerGroups');
    await page.reload();
    await page.getByRole('navigation', { name: label('Main navigation', 'Hauptnavigation'), exact: true }).getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    await main.getByRole('button', { name: 'Belt-driven tapered roller curve — ' + label('Belt-driven tapered roller curve', 'Gurtgetriebene Kegelrollenkurve'), exact: true }).click();
    await expect(count).toHaveValue('23');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
  test(`Locator component hover shows registered codes and selected components on ${variant.name}`, async ({ page }, info) => {
    await page.setViewportSize(variant);
    const fixture = await installLocatorFixture(page, false, variant.appearance, variant.language);
    fixture.scenes[0].content.components[0].assetId = 'registered-sensor';
    fixture.registeredAssets.push({ id: 'registered-sensor', code: '=REGISTERED-S1', name: 'Guard sensor', locationId: 'assembly', status: 'unverified' });
    const main = page.getByRole('main');
    await main.locator('.locator-scene-card').first().click();
    const canvas = main.locator('.locator-canvas canvas');
    await expect(canvas).toBeVisible();
    await main.getByRole('combobox', { name: variant.language === 'de' ? 'Ansichtsvorlage' : 'View preset', exact: true }).selectOption('top');
    await hoverTopView(page, canvas, [-10, 2.2, -5]);
    await expect(main.getByRole('tooltip')).toContainText('=REGISTERED-S1');
    await expect(main.getByRole('tooltip')).toContainText('Guard sensor');
    const tooltip = (await main.getByRole('tooltip').boundingBox())!, host = (await canvas.boundingBox())!;
    expect(tooltip.x).toBeGreaterThanOrEqual(host.x); expect(tooltip.x + tooltip.width).toBeLessThanOrEqual(host.x + host.width);
    await main.locator('.locator-scene-canvas').screenshot({ path: info.outputPath('locator-component-hover.png') });
    await page.mouse.down(); await page.mouse.up();
    await expect(main.getByRole('button', { name: variant.language === 'de' ? 'Ausgewählte Komponente fokussieren' : 'Focus selected component', exact: true })).toBeEnabled();
    await expect(main.getByRole('tooltip')).toHaveCount(0);
    await main.locator('.locator-scene-canvas').screenshot({ path: info.outputPath('locator-selected-sensor.png') });
    const presets = main.getByRole('combobox', { name: variant.language === 'de' ? 'Ansichtsvorlage' : 'View preset', exact: true });
    await main.getByRole('button', { name: variant.language === 'de' ? 'Ausgewählte Komponente fokussieren' : 'Focus selected component', exact: true }).click();
    for (const value of ['isometric-front-left', 'front', 'right', 'isometric-back-right', 'top']) await presets.selectOption(value);
    await hoverTopView(page, canvas, [-10, 2.2, -5], [-10, 1.12, -5], 45);
    await expect(main.getByRole('tooltip')).toContainText('=REGISTERED-S1');
    await presets.selectOption('isometric-front-right');
    await main.locator('.locator-camera-toolbar').scrollIntoViewIfNeeded();
    await main.locator('.locator-camera-toolbar').screenshot({ path: info.outputPath('locator-grouped-camera-controls.png') });
    expect(fixture.saves).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
  test(`Persistent component catalog supports import, create, edit and scene selection on ${variant.name}`, async ({ page }, info) => {
    await page.setViewportSize(variant);
    const fixture = await installLocatorFixture(page, true, variant.appearance, variant.language), de = variant.language === 'de';
    const label = (en: string, german: string) => de ? german : en;
    const main = page.getByRole('main');
    const catalog = main.locator('details').filter({ has: page.locator(':scope > summary', { hasText: label('Component type catalog', 'Komponententypenkatalog') }) });
    await catalog.locator(':scope > summary').click();
    await catalog.getByText(label('Import component catalog', 'Komponentenkatalog importieren'), { exact: true }).click();
    const definition = { code: 'FX', name: 'Synthetic machine', nameDe: 'Testmaschine', kind: 'equipment', source: 'Synthetic catalog', sourcePage: 3 };
    await catalog.getByLabel(label('Component catalog JSON', 'Komponentenkatalog als JSON'), { exact: true }).setInputFiles({ name: 'fixture-catalog.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ types: [definition, { ...definition, code: 'fx' }] })) });
    await catalog.getByRole('button', { name: label('Import component types', 'Komponententypen importieren'), exact: true }).click();
    await expect(catalog.getByRole('row')).toHaveCount(3);
    await catalog.getByLabel(label('Abbreviation', 'Abkürzung'), { exact: true }).fill('NEW');
    await catalog.getByLabel(label('English name', 'Englische Bezeichnung'), { exact: true }).fill('New synthetic equipment');
    await catalog.getByLabel(label('German name', 'Deutsche Bezeichnung'), { exact: true }).fill('Neues Testgerät');
    await catalog.getByRole('button', { name: label('Save component type', 'Komponententyp speichern'), exact: true }).click();
    await expect(catalog.getByRole('row')).toHaveCount(4);
    await catalog.getByRole('button', { name: label('Edit component type', 'Komponententyp bearbeiten') + ': NEW', exact: true }).click();
    await catalog.getByLabel(label('English name', 'Englische Bezeichnung'), { exact: true }).fill('Revised synthetic equipment');
    await catalog.getByRole('button', { name: label('Save component type', 'Komponententyp speichern'), exact: true }).click();
    await expect(catalog.getByRole('cell', { name: 'Revised synthetic equipment', exact: true })).toBeVisible();
    await catalog.locator('.locator-catalog-table').evaluate(element => { element.scrollLeft = 0; });
    await catalog.screenshot({ path: info.outputPath('component-type-catalog.png') });
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    await main.getByRole('combobox', { name: label('Tool focus', 'Werkzeugauswahl'), exact: true }).selectOption('add');
    const add = main.locator('[data-tool="add"]');
    await add.getByLabel(label('Find component type', 'Komponententyp suchen'), { exact: true }).fill('NEW');
    await add.getByRole('combobox', { name: label('Catalog component type', 'Komponententyp aus Katalog'), exact: true }).selectOption({ label: label('NEW — Revised synthetic equipment', 'NEW — Neues Testgerät') });
    await add.getByRole('button', { name: label('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen'), exact: true }).click();
    await main.getByLabel(label('Revision note', 'Versionsnotiz'), { exact: true }).fill('Add explicitly classified synthetic equipment');
    await main.getByRole('button', { name: label('Save scene revision', 'Szenenversion speichern'), exact: true }).click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    expect(fixture.saves[0].content.components.at(-1)).toMatchObject({ componentTypeId: 'type-3', kind: 'equipment', label: 'NEW — Revised synthetic equipment', assetId: '', verification: 'provisional' });
    await page.reload();
    await page.getByRole('navigation', { name: label('Main navigation', 'Hauptnavigation'), exact: true }).getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await main.locator('.locator-scene-card').first().click();
    await expect(main.getByRole('button', { name: /NEW — Revised synthetic equipment/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath('component-type-reloaded.png'), fullPage: true });
  });
  test(`Multi-belt equipment configures independent belt widths and counts on ${variant.name}`, async ({ page }, info) => {
    await page.setViewportSize(variant);
    const defaults: TemplateDefaults = { conveyorLengthMeters: 1, conveyorWidthMeters: .52, conveyorBodyHeightMeters: .1, conveyorSurfaceHeightMeters: .65, rollerDiameterMeters: .05, rollerLengthMeters: .45 };
    const fixture = await installLocatorFixture(page, true, variant.appearance, variant.language, undefined, defaults), de = variant.language === 'de';
    fixture.scenes[0].content.widthMeters = 20;
    const label = (en: string, german: string) => de ? german : en, main = page.getByRole('main');
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    const focus = main.getByRole('combobox', { name: label('Tool focus', 'Werkzeugauswahl'), exact: true });
    await focus.selectOption('add');
    await main.locator('[data-tool="add"]').getByRole('combobox', { name: label('Component template', 'Komponentenvorlage'), exact: true }).selectOption('multi-belt');
    await main.getByRole('button', { name: label('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen'), exact: true }).click();
    await focus.selectOption('modify');
    const count = main.getByRole('spinbutton', { name: label('Belt count', 'Anzahl der Gurte'), exact: true });
    const width = main.getByRole('spinbutton', { name: label('Individual belt width', 'Breite je Gurt'), exact: true });
    const save = main.getByRole('button', { name: label('Save scene revision', 'Szenenversion speichern'), exact: true });
    await main.getByLabel(label('Revision note', 'Versionsnotiz'), { exact: true }).fill('Configure seven individually sized parallel belts');
    await count.fill('32'); await expect(save).toBeDisabled();
    await count.fill('7');
    await main.getByRole('combobox', { name: label('Individual belt width Unit', 'Breite je Gurt Einheit'), exact: true }).selectOption('cm');
    await width.fill('4');
    await main.getByRole('spinbutton', { name: label('Length', 'Länge'), exact: true }).fill('3');
    await expect(save).toBeEnabled();
    await main.getByRole('button', { name: label('Focus selected component', 'Ausgewählte Komponente fokussieren'), exact: true }).click();
    await main.getByRole('button', { name: label('Zoom in', 'Vergrößern'), exact: true }).click();
    await main.getByRole('button', { name: label('Zoom in', 'Vergrößern'), exact: true }).click();
    await main.locator('.locator-model-pane').screenshot({ path: info.outputPath('multi-belt-3d.png') });
    await main.locator('[data-tool="modify"]').screenshot({ path: info.outputPath('multi-belt-editor.png') });
    await save.click(); await expect.poll(() => fixture.saves.length).toBe(1);
    const component = fixture.saves[0].content.components.at(-1)!;
    expect(component).toMatchObject({ kind: 'multi-belt', beltLayout: { count: 7, width: .004 }, assetId: '', verification: 'provisional' });
    expect(component.depth).toBeCloseTo(.052); expect(component.width).toBeCloseTo(.15);
    await page.reload();
    await page.getByRole('navigation', { name: label('Main navigation', 'Hauptnavigation'), exact: true }).getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: label('Edit model', 'Modell bearbeiten'), exact: true }).click();
    await main.getByRole('button', { name: label('Multi-belt conveyor — Multi-belt conveyor', 'Multi-belt conveyor — Mehrgurtförderer'), exact: true }).click();
    await expect(main.getByRole('spinbutton', { name: label('Belt count', 'Anzahl der Gurte'), exact: true })).toHaveValue('7');
    await expect(main.getByRole('spinbutton', { name: label('Individual belt width', 'Breite je Gurt'), exact: true })).toHaveValue('4');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('Locator reserves preview space while a replacement image loads', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await installLocatorFixture(page, true);
  let release = () => {}, requested = false;
  const imageReady = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/v1/locator/references/reference-1', async route => {
    requested = true; await imageReady;
    await route.fulfill({ contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGPQrdjyH4QBEm8EsY4rdf4AAAAASUVORK5CYII=', 'base64') });
  });
  const main = page.getByRole('main');
  try {
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: 'Edit model', exact: true }).click();
    await main.getByRole('combobox', { name: 'Tool focus', exact: true }).selectOption('reference');
    const image = main.getByAltText('Reference image preview', { exact: true });
    await expect(image).toHaveJSProperty('naturalWidth', 1);
    await main.getByRole('combobox', { name: 'Private reference', exact: true }).selectOption('reference-1');
    await expect.poll(() => requested).toBe(true);
    const choose = main.getByRole('button', { name: 'Choose a PNG reference image', exact: true });
    const position = () => choose.evaluate(node => node.getBoundingClientRect().top - node.closest('.locator-reference-editor')!.getBoundingClientRect().top);
    const before = await position();
    release(); await expect(image).toHaveJSProperty('naturalWidth', 2);
    expect(await position()).toBeCloseTo(before, 0);
  } finally { release(); }
});

for (const scenario of [
  { name: 'desktop English', width: 1440, height: 1000, language: 'en', appearance: 'light' },
  { name: 'mobile German', width: 390, height: 844, language: 'de', appearance: 'dark' },
] as const) {
  test(`Locator updates private reference images and keeps icon actions fixed on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language), main = page.getByRole('main'), de = scenario.language === 'de';
    const original = structuredClone(fixture.scenes[0].content), png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGPQrdjyH4QBEm8EsY4rdf4AAAAASUVORK5CYII=', 'base64');
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    const focus = main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true });
    const reference = main.getByRole('combobox', { name: de ? 'Private Vorlage' : 'Private reference', exact: true });
    await main.locator('.locator-scene-card').first().click(); await button('Edit model', 'Modell bearbeiten').click();
    await focus.selectOption('reference');
    const file = main.locator('input[type=file][accept="image/png,.png"]');
    await file.setInputFiles({ name: 'Updated area.png', mimeType: 'image/png', buffer: png });
    await button('Cancel image preview', 'Bildvorschau abbrechen').click(); expect(fixture.referenceUploads).toHaveLength(0);
    await file.setInputFiles({ name: 'Updated area.png', mimeType: 'image/png', buffer: png });
    await button('Upload reference image', 'Referenzbild hochladen').click();
    await expect.poll(() => fixture.referenceUploads.length).toBe(1);
    expect(fixture.referenceUploads[0]).toEqual({ name: 'Updated area.png', group: original.group, bytes: png.length });
    const id = createHash('sha256').update(png).digest('hex'); await expect(reference).toHaveValue(id);
    expect(fixture.scenes[0].content).toEqual(original); expect(fixture.saves).toHaveLength(0);
    await button('Apply reference image', 'Referenzbild übernehmen').click();
    const footer = main.locator('.locator-editor-actions'), bounds = await footer.boundingBox();
    await main.getByRole('region', { name: de ? 'Komponenteneigenschaften' : 'Component properties' }).evaluate(node => { node.scrollTop = node.scrollHeight; });
    for (const name of [de ? 'Szenenversion speichern' : 'Save scene revision', de ? 'Entwurfsänderungen verwerfen' : 'Discard draft changes', de ? 'Komponente duplizieren' : 'Duplicate component', de ? 'Komponente aus dem Szenenentwurf entfernen' : 'Remove component from draft scene', de ? 'Modellbearbeitung schließen' : 'Close model editor']) {
      const action = footer.getByRole('button', { name, exact: true });
      try { await expect(action).toBeInViewport(); }
      catch (error) {
        const geometry = await main.locator('.locator-layout').evaluate(node => {
          const rect = (element: Element | null) => element?.getBoundingClientRect().toJSON();
          return { scrollY, viewport: { width: innerWidth, height: innerHeight }, documentHeight: document.documentElement.scrollHeight,
            layout: rect(node), inspector: rect(node.querySelector('.locator-inspector')), body: rect(node.querySelector('.locator-inspector-body')),
            footer: rect(node.querySelector('.locator-editor-actions')), header: rect(document.querySelector('.iop-top')),
            active: document.activeElement?.getAttribute('aria-label'), styles: { height: getComputedStyle(node).height, top: getComputedStyle(node).top } };
        });
        console.log('LOCATOR_GEOMETRY ' + JSON.stringify(geometry));
        await writeFile(info.outputPath('editor-geometry.json'), JSON.stringify(geometry, null, 2));
        await page.screenshot({ path: info.outputPath('locator-footer-failure.png') });
        throw error;
      }
      await expect(action).toHaveAttribute('title', name); expect(await action.innerText()).toBe('');
    }
    expect((await footer.boundingBox())!.y).toBeCloseTo(bounds!.y, 0);
    const tools = await main.locator('.locator-inspector').boundingBox(), model = await main.locator('.locator-model-pane').boundingBox();
    if (!de) expect(tools!.x + tools!.width).toBeLessThanOrEqual(model!.x); else expect(model!.y + model!.height).toBeLessThanOrEqual(tools!.y);
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Review the replacement reference image');
    await button('Save scene revision', 'Szenenversion speichern').click(); await expect.poll(() => fixture.saves.length).toBe(1);
    expect(fixture.saves[0]).toMatchObject({ referenceChange: { fromReferenceId: original.referenceId, keepComponents: true }, content: { referenceId: id, components: original.components } });
    await expect(reference).toHaveValue(id);
    await reference.selectOption(original.referenceId);
    await main.getByRole('combobox', { name: de ? 'Komponenten beim Bildwechsel' : 'Components on image replacement', exact: true }).selectOption('clear');
    await button('Apply reference image', 'Referenzbild übernehmen').click();
    await button('Discard draft changes', 'Entwurfsänderungen verwerfen').click(); await expect(reference).toHaveValue(id);
    await expect(button('Save scene revision', 'Szenenversion speichern')).toBeDisabled();
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-reference-fixed-actions.png') });
    expect(await main.getByRole('region', { name: de ? 'Komponenteneigenschaften' : 'Component properties' }).evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator suggests registered equipment while typing and saves exact links on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    fixture.registeredAssets.push(...Array.from({ length: 200 }, (_, index) => ({ id: `registered-${index}`, code: `VR-${String(index).padStart(3, '0')}`, name: `Drive ${index}`, locationId: 'assembly', status: 'unverified' })));
    const original = fixture.scenes[0].content.components[0]; original.assetId = 'registered-0';
    const untouched = structuredClone(fixture.scenes[0].content.components.slice(1));
    const main = page.getByRole('main'), de = scenario.language === 'de';
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    const input = main.getByRole('combobox', { name: de ? 'Verknüpfung mit registrierter Anlage' : 'Registered asset link', exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Edit model', 'Modell bearbeiten').click();
    await button('Guard sensor — sensor', 'Guard sensor — Sensor').click();
    await input.fill('VR');
    await expect(main.getByRole('option', { name: /^VR-/ })).toHaveCount(8);
    await expect(main.getByText(de ? 'Die ersten 8 Vorschläge werden angezeigt. Durch weitere Eingabe die Treffer eingrenzen.' : 'Showing the first 8 suggestions. Keep typing to narrow the matches.')).toBeVisible();
    await expect(button('Save scene revision', 'Szenenversion speichern')).toBeDisabled();
    await input.fill('VR-076');
    await expect(main.getByRole('option', { name: 'VR-076 — Drive 76', exact: true })).toBeVisible();
    await expect(main.getByRole('option', { name: 'VR-076 — Drive 76', exact: true })).toBeInViewport();
    await expect(input).toBeInViewport();
    await expect(main.getByRole('listbox')).toHaveAttribute('aria-busy', 'false');
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-equipment-suggestions.png') });
    await input.press('ArrowDown'); await input.press('Enter');
    await expect(input).toBeFocused(); await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(main.locator('.locator-asset-current')).toContainText('VR-076 — Drive 76');
    await input.fill('not-registered');
    await expect(main.getByText(de ? 'Kein verfügbares Betriebsmittel gefunden. Verknüpfte Kennzeichen sind ausgeblendet; das Kennzeichen für eine neue Suche genauer eingeben.' : 'No available equipment matches. Linked codes are hidden; refine the code to search again.')).toBeVisible();
    await expect(main.locator('.locator-asset-current')).toContainText('VR-076 — Drive 76');
    await input.fill('Drive 125');
    await main.getByRole('option', { name: 'VR-125 — Drive 125', exact: true }).click();
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Choose the exact registered equipment');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    expect(fixture.saves[0].content.components[0]).toEqual({ ...original, label: 'Drive 125', assetId: 'registered-125' });
    expect(fixture.saves[0].content.components.slice(1)).toEqual(untouched);
    await expect(main.locator('.locator-asset-current')).toContainText('VR-125 — Drive 125');
    await button('Unlink asset', 'Betriebsmittelzuordnung entfernen').click();
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Remove the equipment placement link');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(2);
    expect(fixture.saves[1].content.components[0].assetId).toBe('');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator preserves reported source links and hides placed codes on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    const de = scenario.language === 'de', main = page.getByRole('main'), requests: RegisterAssetInput[] = [];
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
    const source = { namespace: 'analytics', sourceId: 'daily-alarms', code: '=SENSOR-NEW', sector: 'Assembly', area: 'Line 1', departmentId: 'assembly', areaId: 'assembly-line1' };
    const sources = [source, { ...source, code: '=SENSOR-PLACED' }, { ...source, code: '=SENSOR-UNPLACED' }];
    fixture.registeredAssets.push({ id: 'placed', code: '=SENSOR-PLACED', name: '=SENSOR-PLACED', status: 'unverified', locationId: 'assembly' },
      { id: 'unplaced', code: '=SENSOR-UNPLACED', name: '=SENSOR-UNPLACED', status: 'unverified', locationId: 'assembly' });
    fixture.scenes[1].content.components.push({ ...fixture.scenes[0].content.components[0], id: 'already-placed', assetId: 'placed' });
    await page.route('**/api/v1/assets/equipment-catalog', route => {
      const input = route.request().postDataJSON(), candidates = sources.filter(source => source.code.includes(input.search));
      return route.fulfill({ json: { candidates, total: candidates.length, nextCursor: '', sources: ['daily-alarms'], sectors: ['Assembly'], areas: ['Line 1'] } });
    });
    await page.route('**/api/v1/locator/locate-equipment', route => {
      const input = route.request().postDataJSON();
      return route.fulfill({ json: { equipment: input.codes.map((code: string) => {
        const asset = fixture.registeredAssets.find(asset => asset.code === code);
        return { code, state: asset ? 'mapped' : 'unmapped', assetId: asset?.id ?? '', placements: [] };
      }), scenes: [], referenceDimensions: [] } });
    });
    await page.route('**/api/v1/assets/save', route => {
      const input: RegisterAssetInput = route.request().postDataJSON(); requests.push(input);
      const saved = { id: 'new-source-sensor', revision: 1, authorId: 'admin', authorName: 'Administrator', createdAt: '2026-12-07T10:00:00Z', updatedAt: '2026-12-07T10:00:00Z', content: input.content };
      fixture.registeredAssets.push({ id: saved.id, ...saved.content });
      return route.fulfill({ json: saved });
    });
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Edit model', 'Modell bearbeiten').click();
    await button('Guard sensor — sensor', 'Guard sensor — Sensor').click();
    await main.locator('summary', { hasText: de ? 'Anlagenzuordnung und Nachweise' : 'Asset link and evidence' }).click();
    const input = main.getByRole('combobox', { name: de ? 'Verknüpfung mit registrierter Anlage' : 'Registered asset link', exact: true });
    await input.fill('=SENSOR-');
    const option = main.getByRole('option', { name: '=SENSOR-NEW — Assembly / Line 1', exact: true });
    await expect(option).toBeVisible();
    await expect(main.getByRole('option', { name: /=SENSOR-PLACED/ })).toHaveCount(0);
    await expect(main.getByRole('option', { name: /=SENSOR-UNPLACED/ })).toBeVisible();
    await expect(button('Register and link asset', 'Betriebsmittel registrieren und verknüpfen')).toHaveCount(0);
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('reported-equipment-options.png') });
    await option.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('daily-alarms');
    expect(requests).toHaveLength(0);
    await dialog.getByRole('button', { name: de ? 'Abbrechen' : 'Cancel', exact: true }).click();
    await option.click();
    await dialog.screenshot({ path: info.outputPath('reported-equipment-confirmation.png') });
    await dialog.getByRole('button', { name: de ? 'Registrierung bestätigen' : 'Confirm registration', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    expect(requests).toHaveLength(0); expect(fixture.registeredAssets).toHaveLength(2);
    await expect(main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true })).toHaveValue(source.code);
    // The first link is still only a draft; it must nevertheless disappear for another component.
    await button('Drive A — motor', 'Drive A — Motor').click();
    await main.locator('summary', { hasText: de ? 'Anlagenzuordnung und Nachweise' : 'Asset link and evidence' }).click();
    await input.fill('=SENSOR-');
    await expect(main.getByRole('option', { name: /=SENSOR-UNPLACED/ })).toBeVisible();
    await expect(main.getByRole('option', { name: /=SENSOR-NEW/ })).toHaveCount(0);
    await expect(main.getByRole('option', { name: /=SENSOR-PLACED/ })).toHaveCount(0);
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Place explicitly selected reported equipment');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    const registration = fixture.saves[0].registrations![0].request as RegisterAssetInput;
    expect(registration.content).toMatchObject({ code: source.code, locationId: source.areaId, status: 'unverified', aliases: [
      { namespace: 'analytics', sourceId: source.sourceId, code: source.code, sector: source.sector, area: source.area, departmentId: '', areaId: '' },
      { namespace: 'site-equipment', sourceId: '', code: source.code, sector: '', area: '', departmentId: source.departmentId, areaId: source.areaId },
    ] });
    const canonicalId = 'registered-' + registration.key;
    expect(fixture.scenes[0].content.components[0].assetId).toBe(canonicalId);
    expect(fixture.saves[0].content.components[0].label).toBe(source.code);
    await button(`${source.code} — sensor`, `${source.code} — Sensor`).click();
    await main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true }).fill('Renamed reported sensor');
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Rename while retaining the analytical association');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(2);
    expect(fixture.saves[1].content.components[0]).toMatchObject({ id: 'sensor-a', label: 'Renamed reported sensor', assetId: canonicalId });
    expect(fixture.saves[1].registrations).toBeUndefined(); expect(requests).toHaveLength(0);
    expect(fixture.registeredAssets.find(asset => asset.id === canonicalId)).toMatchObject({ aliases: registration.content.aliases });
    await page.reload();
    await page.getByRole('navigation', { name: de ? 'Hauptnavigation' : 'Main navigation', exact: true }).getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await main.locator('.locator-scene-card').first().click();
    await button('Edit model', 'Modell bearbeiten').click();
    await button('Renamed reported sensor — sensor', 'Renamed reported sensor — Sensor').click();
    await expect(main.locator('.locator-asset-current')).toContainText(source.code);
    await expect(main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true })).toHaveValue('Renamed reported sensor');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator confirms missing asset registration and persists the exact link on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    const attempts: Save[] = [], writes: unknown[] = [], errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    fixture.registeredAssets.push({ id: 'retained-sensor', code: 'OLD', name: 'OLD', locationId: 'assembly', status: 'unverified' });
    fixture.scenes[0].content.components[0].assetId = 'retained-sensor';
    const untouched = structuredClone(fixture.scenes[0].content.components.slice(1));
    await page.route('**/api/v1/assets/save', route => { writes.push(route.request().postDataJSON()); return route.fulfill({ status: 500, json: {} }); });
    await page.route('**/api/v1/locator/save', route => {
      attempts.push(route.request().postDataJSON());
      return attempts.length === 1 ? route.fulfill({ status: 409, json: { code: 'locator_asset_already_placed' } }) : route.fallback();
    });
    const main = page.getByRole('main'), de = scenario.language === 'de';
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Edit model', 'Modell bearbeiten').click();
    await button('Guard sensor — sensor', 'Guard sensor — Sensor').click();
    const input = main.getByRole('combobox', { name: de ? 'Verknüpfung mit registrierter Anlage' : 'Registered asset link', exact: true });
    await input.fill('=SENSOR-NEW');
    const register = button('Register and link asset', 'Betriebsmittel registrieren und verknüpfen');
    await register.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText(de ? 'nur diesen Entwurf' : 'only this draft');
    await dialog.getByRole('button', { name: de ? 'Abbrechen' : 'Cancel', exact: true }).click();
    expect(writes).toHaveLength(0); expect(attempts).toHaveLength(0);
    await expect(main.locator('.locator-asset-current')).toContainText('OLD');
    await register.click();
    await dialog.screenshot({ path: info.outputPath('locator-registration-confirmation.png') });
    await dialog.getByRole('button', { name: de ? 'Registrierung bestätigen' : 'Confirm registration', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    expect(writes).toHaveLength(0); expect(attempts).toHaveLength(0); expect(fixture.registeredAssets).toHaveLength(1);
    const label = main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true });
    await expect(label).toHaveValue('=SENSOR-NEW');
    await expect(button('Refresh', 'Aktualisieren')).toBeDisabled();
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Link the confirmed new sensor');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect(main.getByRole('alert')).toContainText(de ? 'Jedes Betriebsmittel' : 'Each asset');
    await expect(label).toHaveValue('=SENSOR-NEW');
    expect(fixture.registeredAssets).toHaveLength(1); expect(fixture.saves).toHaveLength(0);
    await expect(button('Refresh', 'Aktualisieren')).toBeDisabled();
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    expect(attempts[0]).toEqual(attempts[1]); expect(writes).toHaveLength(0);
    const registration = fixture.saves[0].registrations![0].request as RegisterAssetInput;
    expect(registration).toMatchObject({ id: '', expectedRevision: 0, content: { code: '=SENSOR-NEW', name: '=SENSOR-NEW', type: 'sensor', locationId: 'assembly', status: 'unverified', aliases: [] } });
    const canonicalId = 'registered-' + registration.key;
    expect(fixture.scenes[0].content.components[0]).toMatchObject({ label: '=SENSOR-NEW', assetId: canonicalId });
    expect(fixture.saves[0].content.components.slice(1)).toEqual(untouched);
    await expect(button('Refresh', 'Aktualisieren')).toBeEnabled();
    await label.fill('Renamed guard sensor');
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Rename without registering again');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(2);
    expect(fixture.saves[1].registrations).toBeUndefined(); expect(writes).toHaveLength(0);
    await page.reload();
    await page.getByRole('navigation', { name: de ? 'Hauptnavigation' : 'Main navigation', exact: true }).getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await main.locator('.locator-scene-card').first().click();
    await button('Edit model', 'Modell bearbeiten').click();
    await button('Renamed guard sensor — sensor', 'Renamed guard sensor — Sensor').click();
    await expect(main.locator('.locator-asset-current')).toContainText('=SENSOR-NEW');
    await expect(label).toHaveValue('Renamed guard sensor'); await label.scrollIntoViewIfNeeded();
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-renamed-link-reloaded.png') });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(fixture.unexpectedRequests).toEqual([]); expect(errors).toEqual([]);
  });

  test(`Locator stages new component links and releases discarded codes on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    fixture.registeredAssets.push({ id: 'unplaced-existing', code: '=UNPLACED', name: 'Previously registered equipment', status: 'unverified', locationId: 'assembly' });
    const writes: unknown[] = [];
    await page.route('**/api/v1/assets/save', route => { writes.push(route.request().postDataJSON()); return route.fulfill({ status: 500, json: {} }); });
    const main = page.getByRole('main'), de = scenario.language === 'de';
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    const focus = main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true });
    const input = main.getByRole('combobox', { name: de ? 'Verknüpfung mit registrierter Anlage' : 'Registered asset link', exact: true });
    const add = async () => {
      await focus.selectOption('add');
      await main.getByRole('combobox', { name: de ? 'Vorlagenfamilie' : 'Template family', exact: true }).selectOption('sensors');
      await main.getByRole('combobox', { name: de ? 'Komponentenvorlage' : 'Component template', exact: true }).selectOption('sensor');
      await button('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen').click();
      await focus.selectOption('modify');
      await main.locator('summary', { hasText: de ? 'Anlagenzuordnung und Nachweise' : 'Asset link and evidence' }).click();
    };
    await main.locator('.locator-scene-card').first().click(); await button('Edit model', 'Modell bearbeiten').click();
    await add();
    await input.fill('=DRAFT-POINT');
    await button('Register and link asset', 'Betriebsmittel registrieren und verknüpfen').click();
    await page.getByRole('dialog').getByRole('button', { name: de ? 'Registrierung bestätigen' : 'Confirm registration', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(fixture.registeredAssets).toHaveLength(1); expect(fixture.saves).toHaveLength(0); expect(writes).toHaveLength(0);
    await add(); await input.fill('=DRAFT-POINT');
    await expect(main.getByRole('listbox')).toHaveAttribute('aria-busy', 'false');
    await expect(button('Register and link asset', 'Betriebsmittel registrieren und verknüpfen')).toHaveCount(0);
    await expect(main.getByRole('listbox').getByRole('option')).toHaveCount(0);
    await expect(button('Refresh', 'Aktualisieren')).toBeDisabled();
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('pending-component-link.png') });
    await button('Discard draft changes', 'Entwurfsänderungen verwerfen').click();
    await expect(button('Refresh', 'Aktualisieren')).toBeEnabled();
    expect(fixture.registeredAssets).toHaveLength(1); expect(fixture.saves).toHaveLength(0);
    await add(); await input.fill('=DRAFT-POINT');
    await expect(button('Register and link asset', 'Betriebsmittel registrieren und verknüpfen')).toBeVisible();
    await input.fill('=UNPLACED');
    await main.getByRole('option', { name: '=UNPLACED — Previously registered equipment', exact: true }).click();
    await main.getByRole('spinbutton', { name: 'X (0–1)', exact: true }).fill('0.613');
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Place the existing unplaced identity without registering again');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    expect(fixture.saves[0].registrations).toBeUndefined();
    expect(fixture.scenes[0].content.components.at(-1)).toMatchObject({ assetId: 'unplaced-existing', x: .613, label: 'Previously registered equipment' });
    expect(fixture.scenes[0].content.components).toHaveLength(8); expect(writes).toHaveLength(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test(`Locator creates five eight-roller groups within one component on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    const original = { ...fixture.scenes[0].content.components[1], kind: 'roller-conveyor' as const, label: 'One grouped section', x: .5, y: .5, width: .25, depth: .052,
      height: .05 / 6, elevation: .6 / 6, rollerGroups: [], rollerDimensions: { diameter: .05 / 6, length: .045 } };
    fixture.scenes[0].content = { ...fixture.scenes[0].content, widthMeters: 20, components: [original] };
    const main = page.getByRole('main'), de = scenario.language === 'de', errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    const number = (en: string, german: string) => main.getByRole('spinbutton', { name: de ? german : en, exact: true });
    const group = (index: number) => main.getByRole('combobox', { name: `${de ? 'Rollen je Gruppe' : 'Rollers in group'} ${index}`, exact: true });
    const motor = (index: number) => main.getByRole('combobox', { name: `${de ? 'Motorrolle' : 'Motor roller'} ${index}`, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('One grouped section — Motorized roller conveyor', 'One grouped section — Motorrollenförderer').click();
    await button('Edit model', 'Modell bearbeiten').click();
    await main.getByRole('combobox', { name: de ? 'Ansichtsvorlage' : 'View preset', exact: true }).selectOption('top');
    await button('Focus selected component', 'Ausgewählte Komponente fokussieren').click();
    const groups = number('Number of groups', 'Anzahl der Gruppen'), size = number('Rollers per group', 'Rollen pro Gruppe');
    await groups.fill('5'); await size.fill('8');
    await expect(main.getByRole('status', { name: de ? 'Vorschau der Gruppenaufteilung' : 'Group layout preview', exact: true })).toContainText('5 × 8 = 40');
    await expect(group(1)).toHaveValue('');
    await button('Apply group layout', 'Gruppenaufteilung anwenden').click();
    await expect(main.getByRole('combobox', { name: de ? /^Rollen je Gruppe / : /^Rollers in group / })).toHaveCount(5);
    await expect(group(5)).toHaveValue('8');
    for (let index = 1; index <= 5; index++) await expect(motor(index)).toHaveValue('');
    await motor(1).selectOption('3'); await motor(5).selectOption('2');
    await group(3).selectOption('6'); await expect(size).toHaveValue('');
    await group(3).selectOption('8'); await expect(size).toHaveValue('8');
    await size.fill('64'); await expect(button('Apply group layout', 'Gruppenaufteilung anwenden')).toBeDisabled();
    await expect(group(5)).toHaveValue('8');
    await size.fill('8');
    await groups.scrollIntoViewIfNeeded();
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-five-by-eight-groups.png') });
    await main.locator('.locator-canvas').screenshot({ path: info.outputPath('locator-single-grouped-section.png') });
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('One section with five groups of eight rollers');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    const saved = fixture.saves[0].content.components;
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ ...original, rollerGroups: Array.from({ length: 5 }, (_, index) => ({ rollerCount: 8, motorRoller: index === 0 ? 3 : index === 4 ? 2 : null })) });
    await expect(groups).toHaveValue('5'); await expect(size).toHaveValue('8');
    await expect(motor(5)).toHaveValue('2');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator organizes fields and moves with an arrow pad on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    const source = fixture.scenes[0].content.components[1];
    fixture.scenes[0].content = { ...fixture.scenes[0].content, widthMeters: 20, components: [{ ...source,
      kind: 'roller-conveyor', label: 'Editable rollers', x: .5, y: .5, width: .05, depth: .052, height: .05 / 6, elevation: .6 / 6,
      rollerGroups: [], rollerDimensions: { diameter: .05 / 6, length: .045 } }] };
    const main = page.getByRole('main'), de = scenario.language === 'de', errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    const number = (en: string, german: string) => main.getByRole('spinbutton', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Editable rollers — Motorized roller conveyor', 'Editable rollers — Motorrollenförderer').click();
    await button('Edit model', 'Modell bearbeiten').click();
    await main.getByRole('combobox', { name: de ? 'Ansichtsvorlage' : 'View preset', exact: true }).selectOption('top');
    await button('Focus selected component', 'Ausgewählte Komponente fokussieren').click();
    for (const [first, second] of [[number('Length', 'Länge'), number('Width', 'Breite')],
      [number('Height', 'Höhe'), number('Transport surface height', 'Transportoberkante')],
      [number('Position X', 'Position X'), number('Position Z', 'Position Z')]]) {
      const a = await first.boundingBox(), b = await second.boundingBox();
      expect(a!.y).toBeCloseTo(b!.y, 0);
      expect(a!.height).toBeCloseTo(b!.height, 0);
    }
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-organized-fields.png') });
    const count = main.getByRole('combobox', { name: de ? 'Rollen je Gruppe 1' : 'Rollers in group 1', exact: true });
    await count.selectOption('6');
    await expect(count).toBeFocused();
    const canvas = main.locator('.locator-canvas');
    const six = await canvas.screenshot();
    await count.press('ArrowDown'); await count.press('ArrowDown');
    await expect(count).toHaveValue('8');
    const eight = await canvas.screenshot();
    expect(eight.equals(six)).toBe(false);
    await expect(main.getByRole('combobox', { name: de ? 'Motorrolle 1' : 'Motor roller 1', exact: true })).toHaveValue('');
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-first-group-count.png') });
    const up = button('Move up', 'Nach oben verschieben'), down = button('Move down', 'Nach unten verschieben');
    const left = button('Move left', 'Nach links verschieben'), right = button('Move right', 'Nach rechts verschieben');
    await main.locator('.locator-movement-controls .locator-direction-pad').scrollIntoViewIfNeeded();
    const u = await up.boundingBox(), d = await down.boundingBox(), l = await left.boundingBox(), r = await right.boundingBox();
    expect(u!.x).toBeCloseTo(d!.x, 0); expect(l!.y).toBeCloseTo(r!.y, 0);
    expect(u!.y).toBeLessThan(l!.y); expect(d!.y).toBeGreaterThan(l!.y);
    expect(l!.x).toBeLessThan(u!.x); expect(r!.x).toBeGreaterThan(u!.x);
    expect(u!.width).toBeGreaterThanOrEqual(44); expect(u!.height).toBeGreaterThanOrEqual(44);
    await number('Movement step', 'Verschiebeschritt').fill('-1');
    for (const control of [up, down, left, right, button('Move higher', 'Höher verschieben'), button('Move lower', 'Tiefer verschieben')]) await expect(control).toBeDisabled();
    await number('Movement step', 'Verschiebeschritt').fill('10');
    await up.focus(); await up.press('Enter');
    await left.focus(); await left.press('Space');
    await button('Move higher', 'Höher verschieben').focus(); await button('Move higher', 'Höher verschieben').press('Enter');
    await expect(number('Position X', 'Position X')).toHaveValue('9.9');
    await expect(number('Position Z', 'Position Z')).toHaveValue('4.9');
    await expect(number('Elevation (unknown if empty)', 'Höhe (leer bedeutet unbekannt)')).toHaveValue('0.7');
    await main.locator('.locator-movement-controls .locator-direction-pad').scrollIntoViewIfNeeded();
    for (const control of [up, down, left, right]) await expect(control).toBeInViewport({ ratio: 1 });
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-movement-pad.png') });
    await expect(canvas).toBeInViewport();
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Choose group count and move with the pad');
    await expect(button('Save scene revision', 'Szenenversion speichern')).toBeInViewport();
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    const saved = fixture.saves[0].content.components[0];
    expect(saved.rollerGroups).toEqual([{ rollerCount: 8, motorRoller: null }]);
    expect(saved.x).toBeCloseTo(.495); expect(saved.y).toBeCloseTo(.49); expect(saved.elevation).toBeCloseTo(.7 / 6);
    await expect(count).toHaveValue('8');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator starts transport at scoped metric sizes on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const defaults = { conveyorLengthMeters: 1, conveyorWidthMeters: .52, conveyorBodyHeightMeters: .1, conveyorSurfaceHeightMeters: .65, rollerDiameterMeters: .05, rollerLengthMeters: .45 };
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language, undefined, defaults);
    fixture.scenes[0].content.widthMeters = 20;
    const original = structuredClone(fixture.scenes[0].content.components), main = page.getByRole('main'), de = scenario.language === 'de';
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    const number = (en: string, german: string) => main.getByRole('spinbutton', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Edit model', 'Modell bearbeiten').click();
    const focus = main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true });
    await focus.selectOption('add');
    await button('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen').click();
    await expect(number('Length', 'Länge')).toHaveValue('1');
    await expect(number('Width', 'Breite')).toHaveValue('0.52');
    await expect(number('Height', 'Höhe')).toHaveValue('10');
    await expect(number('Transport surface height', 'Transportoberkante')).toHaveValue('0.65');
    await focus.selectOption('add');
    await main.getByRole('combobox', { name: de ? 'Vorlagenfamilie' : 'Template family', exact: true }).selectOption('rollers');
    await button('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen').click();
    const label = main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true });
    await label.fill('Metric roller section');
    await expect(number('Roller diameter', 'Rollendurchmesser')).toHaveValue('5');
    await expect(number('Roller axial length', 'Axiale Rollenlänge')).toHaveValue('0.45');
    await expect(number('Transport surface height', 'Transportoberkante')).toHaveValue('0.65');
    await appendDriveGroup(page, 8, scenario.language);
    await main.getByRole('combobox', { name: de ? 'Motorrolle 1' : 'Motor roller 1', exact: true }).selectOption('3');
    await number('Roller diameter', 'Rollendurchmesser').fill('6');
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Review provisional physical defaults');
    await focus.selectOption('add');
    await expect(button('Save scene revision', 'Szenenversion speichern')).toBeDisabled();
    await focus.selectOption('modify');
    await number('Roller diameter', 'Rollendurchmesser').fill('4');
    await number('Roller axial length', 'Axiale Rollenlänge').fill('0.42');
    await main.getByRole('combobox', { name: de ? 'Ansichtsvorlage' : 'View preset', exact: true }).selectOption('top');
    await main.locator('.locator-inspector-body').evaluate(element => { element.scrollTop = 0; });
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-metric-template.png') });
    await number('Roller diameter', 'Rollendurchmesser').focus();
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-roller-measurements.png') });
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    const saved = fixture.saves[0].content.components;
    expect(saved.slice(0, 7)).toEqual(original);
    expect(saved[7]).toMatchObject({ kind: 'conveyor', width: .05 });
    expect(saved[7].depth).toBeCloseTo(.052);
    expect(saved[8]).toMatchObject({ kind: 'roller-conveyor', rollerGroups: [{ rollerCount: 8, motorRoller: 3 }] });
    expect(saved[8].rollerDimensions!.diameter).toBeCloseTo(.04 / 6);
    expect(saved[8].rollerDimensions!.length).toBeCloseTo(.042);
    await expect(number('Roller diameter', 'Rollendurchmesser')).toHaveValue('4');
    await expect(number('Roller axial length', 'Axiale Rollenlänge')).toHaveValue('0.42');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator folds tools without losing draft validation on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    fixture.scenes[0].content.widthMeters = 20;
    const original = structuredClone(fixture.scenes[0].content.components);
    const main = page.getByRole('main'), de = scenario.language === 'de', errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Edit model', 'Modell bearbeiten').click();
    const focus = main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true });
    const sections = main.locator('details[data-tool]'), canvas = main.locator('.locator-canvas');
    await expect(sections).toHaveCount(6);
    await expect(main.locator('details[data-tool][open]')).toHaveCount(1);
    await expect(focus).toHaveValue('components');
    await expect(main.locator('.locator-component-row').first()).toBeVisible();
    const initial = await canvas.boundingBox();
    await button('Collapse all tool sections', 'Alle Werkzeugbereiche zuklappen').click();
    await expect(main.locator('details[data-tool][open]')).toHaveCount(0);
    await expect(button('Collapse all tool sections', 'Alle Werkzeugbereiche zuklappen')).toBeDisabled();
    expect((await canvas.boundingBox())!.y).toBeCloseTo(initial!.y, 0);
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-folded-tools.png') });
    const add = main.locator('[data-tool="add"] > summary');
    await add.focus(); await add.press('Enter');
    await expect(main.locator('[data-tool="add"]')).toHaveAttribute('open', '');
    await button('Place on reference', 'Auf Vorlage platzieren').click();
    await button('Collapse all tool sections', 'Alle Werkzeugbereiche zuklappen').click();
    await expect(button('Cancel placement', 'Platzierung abbrechen')).toBeVisible();
    await button('Cancel placement', 'Platzierung abbrechen').click();
    await expect(button('Close model editor', 'Modellbearbeitung schließen')).toBeEnabled();
    await add.focus(); await add.press('Enter');
    await main.getByRole('combobox', { name: de ? 'Vorlagenfamilie' : 'Template family', exact: true }).selectOption('rollers');
    await button('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen').click();
    await expect(main.locator('[data-tool="modify"]')).toHaveAttribute('open', '');
    await expect(main.locator('[data-tool="add"]')).toHaveAttribute('open', '');
    await main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true }).fill('Folded roller draft');
    await appendDriveGroup(page, 7, scenario.language);
    await main.getByRole('combobox', { name: de ? 'Motorrolle 1' : 'Motor roller 1', exact: true }).selectOption('3');
    const length = main.getByRole('spinbutton', { name: de ? 'Länge' : 'Length', exact: true });
    await length.fill('-2');
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Save a folded roller draft');
    const before = await canvas.boundingBox();
    await focus.selectOption('filters');
    await expect(main.locator('details[data-tool][open]')).toHaveCount(1);
    await expect(length).toHaveCount(0);
    await expect(button('Save scene revision', 'Szenenversion speichern')).toBeDisabled();
    await button('Show only family: Motorized rollers', 'Nur Familie anzeigen: Motorrollen').click();
    const components = main.locator('[data-tool="components"] > summary');
    await components.focus(); await components.press('Space');
    await expect(main.locator('details[data-tool][open]')).toHaveCount(2);
    await expect(button('Folded roller draft — Motorized roller conveyor', 'Folded roller draft — Motorrollenförderer')).toBeVisible();
    await expect(main.locator('.locator-component-row')).toHaveCount(1);
    await components.press('Enter');
    await expect(main.locator('[data-tool="components"]')).not.toHaveAttribute('open');
    await focus.selectOption('modify');
    await expect(length).toHaveValue('-2');
    await expect(main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true })).toHaveValue('Folded roller draft');
    await length.fill('5');
    await main.getByRole('spinbutton', { name: de ? 'Breite' : 'Width', exact: true }).focus();
    await expect(canvas).toBeInViewport();
    const after = await canvas.boundingBox();
    expect(after!.y).toBeCloseTo(before!.y, 0);
    expect(after!.height).toBeCloseTo(before!.height, 0);
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-focused-tools.png') });
    await button('Collapse all tool sections', 'Alle Werkzeugbereiche zuklappen').click();
    await expect(button('Save scene revision', 'Szenenversion speichern')).toBeInViewport();
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    expect(fixture.saves[0].content.components.slice(0, 7)).toEqual(original);
    expect(fixture.saves[0].content.components[7]).toMatchObject({ kind: 'roller-conveyor', label: 'Folded roller draft', width: .25, rollerGroups: [{ rollerCount: 7, motorRoller: 3 }] });
    await focus.selectOption('components');
    await button('Folded roller draft — Motorized roller conveyor', 'Folded roller draft — Motorrollenförderer').click();
    await expect(main.locator('[data-tool="modify"]')).toHaveAttribute('open', '');
    await expect(length).toHaveValue('5');
    await expect(main.getByRole('combobox', { name: de ? 'Motorrolle 1' : 'Motor roller 1', exact: true })).toHaveValue('3');
    await button('Finish editing', 'Bearbeitung beenden').click();
    await expect(main.locator('.locator-component-row')).toHaveCount(8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator organizes component families and variants on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    const main = page.getByRole('main'), de = scenario.language === 'de', errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    const checkbox = (en: string, german: string) => main.getByRole('checkbox', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Quarter-turn conveyor — curve', 'Quarter-turn conveyor — Kurve').click();
    await button('Edit model', 'Modell bearbeiten').click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    const family = main.getByRole('combobox', { name: de ? 'Komponentenfamilie' : 'Component family', exact: true });
    const variant = main.getByRole('combobox', { name: de ? 'Wiederverwendbare Komponente' : 'Reusable component', exact: true });
    await expect(family).toHaveValue('belts');
    await family.selectOption('rollers');
    await expect(variant).toHaveValue('roller-curve');
    await appendDriveGroup(page, 6, scenario.language);
    await main.getByRole('combobox', { name: de ? 'Motorrolle 1' : 'Motor roller 1', exact: true }).selectOption('3');
    await variant.selectOption('roller-s-curve');
    await expect(main.getByRole('combobox', { name: de ? 'Motorrolle 1' : 'Motor roller 1', exact: true })).toHaveValue('3');
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-component-family-picker.png') });
    await main.getByRole('combobox', { name: de ? 'Vorlagenfamilie' : 'Template family', exact: true }).selectOption('rollers');
    await main.getByRole('combobox', { name: de ? 'Komponentenvorlage' : 'Component template', exact: true }).selectOption('roller-conveyor');
    await button('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen').click();
    await main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true }).fill('Added roller section');
    await button('Show only family: Motorized rollers', 'Nur Familie anzeigen: Motorrollen').click();
    await expect(main.locator('.locator-component-row')).toHaveCount(2);
    const rollerFilters = main.locator('.locator-family-filter').filter({ has: page.getByRole('checkbox', { name: de ? 'Motorrollen (2)' : 'Motorized rollers (2)', exact: true }) });
    await expect(checkbox('Motorized roller S-curve (1)', 'Motorrollen-S-Kurve (1)')).not.toBeVisible();
    await rollerFilters.locator('summary').click();
    await checkbox('Motorized roller S-curve (1)', 'Motorrollen-S-Kurve (1)').uncheck();
    await expect(checkbox('Motorized rollers (2)', 'Motorrollen (2)')).toHaveJSProperty('indeterminate', true);
    await checkbox('Motorized rollers (2)', 'Motorrollen (2)').check();
    await expect(main.locator('.locator-component-row')).toHaveCount(2);
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-component-family-filters.png') });
    await checkbox('Motorized rollers (2)', 'Motorrollen (2)').uncheck();
    await expect(main.locator('.locator-component-row')).toHaveCount(0);
    await expect(family).toHaveCount(0);
    await checkbox('Belt conveyors (2)', 'Bandförderer (2)').check();
    await expect(main.locator('.locator-component-row')).toHaveCount(2);
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Organize component families and preserve grouped curve identity');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    await expect(main.locator('.locator-component-row')).toHaveCount(2);
    await expect(checkbox('Belt conveyors (2)', 'Bandförderer (2)')).toBeChecked();
    await expect(checkbox('Motorized rollers (2)', 'Motorrollen (2)')).not.toBeChecked();
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-family-filters-after-save.png') });
    const saved = fixture.saves[0].content.components;
    expect(saved).toHaveLength(8);
    expect(saved.find(component => component.id === 'curve-a')).toMatchObject({ kind: 'roller-s-curve', width: .2, depth: .4, label: 'Quarter-turn conveyor', rollerGroups: [{ rollerCount: 6, motorRoller: 3 }] });
    expect(saved.find(component => component.label === 'Added roller section')).toMatchObject({ kind: 'roller-conveyor', rollerGroups: [] });
    await button('Finish editing', 'Bearbeitung beenden').click();
    await expect(main.locator('.locator-component-row')).toHaveCount(8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator keeps curved custom groups and dimensions visible on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    const original = fixture.scenes[0].content.components.find(component => component.id === 'conveyor-a')!;
    const corner = { ...original, kind: 'roller-curve' as const, label: 'Custom roller bend', x: .28, y: .5, width: .25, depth: .3, height: .02, rollerGroups: [] };
    const opposing = { ...corner, id: 'opposing-rollers', kind: 'roller-s-curve' as const, label: 'Opposing roller bends', x: .7,
      rollerGroups: [{ rollerCount: 6, motorRoller: 3 }, { rollerCount: 7, motorRoller: 2 }] };
    fixture.scenes[0].content = { ...fixture.scenes[0].content, widthMeters: 20, components: [corner, opposing] };
    const main = page.getByRole('main'), de = scenario.language === 'de', errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Custom roller bend — Motorized roller curve', 'Custom roller bend — Motorrollenkurve').click();
    await button('Edit model', 'Modell bearbeiten').click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    const canvas = main.locator('.locator-canvas'), inspector = main.getByRole('region', { name: de ? 'Komponenteneigenschaften' : 'Component properties', exact: true });
    await expect(canvas).toBeInViewport();
    expect(await inspector.evaluate(element => element instanceof HTMLElement ? element.offsetWidth - element.clientWidth : 0)).toBeGreaterThan(0);
    await appendDriveGroup(page, 6, scenario.language);
    const count = main.getByRole('spinbutton', { name: de ? 'Rollenzahl für neue Gruppe' : 'Additional group size', exact: true });
    await count.fill('0');
    await expect(button('Add roller drive group', 'Rollenantriebsgruppe hinzufügen')).toBeDisabled();
    for (const [index, size, motor] of [[1, 6, 3], [2, 11, 7], [3, 1, 1]]) {
      if (index !== 1) await appendDriveGroup(page, size, scenario.language);
      await main.getByRole('combobox', { name: `${de ? 'Motorrolle' : 'Motor roller'} ${index}`, exact: true }).selectOption(String(motor));
    }
    const type = main.getByRole('combobox', { name: de ? 'Wiederverwendbare Komponente' : 'Reusable component', exact: true });
    await type.selectOption('roller-s-curve');
    await expect(main.getByRole('combobox', { name: `${de ? 'Motorrolle' : 'Motor roller'} 2`, exact: true })).toHaveValue('7');
    await type.selectOption('roller-curve');
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    const before = await canvas.boundingBox();
    await inspector.hover(); await page.mouse.wheel(0, 1500);
    await expect.poll(() => inspector.evaluate(element => element.scrollTop)).toBeGreaterThan(100);
    const after = await canvas.boundingBox();
    expect(after!.y).toBeCloseTo(before!.y, 0);
    expect(after!.y + after!.height).toBeLessThanOrEqual(scenario.height);
    await expect(main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true })).toBeInViewport();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    await button('Configure circular geometry', 'Kreisgeometrie konfigurieren').click();
    const radius = main.getByRole('spinbutton', { name: de ? 'Radius bis zum \u00e4u\u00dferen Rollenende' : 'Outer roller-tip radius', exact: true });
    await radius.fill('3.4');
    await main.getByRole('spinbutton', { name: de ? 'Kurvenwinkel (Grad)' : 'Curve angle (degrees)', exact: true }).focus();
    await expect(radius).toHaveValue('3.4');
    await expect(main.getByRole('spinbutton', { name: de ? 'L\u00e4nge' : 'Length', exact: true })).toHaveCount(0);
    await expect(canvas).toBeInViewport();
    const resized = await canvas.boundingBox();
    expect(resized!.y).toBeCloseTo(before!.y, 0);
    await inspector.focus(); await inspector.press('End');
    await expect.poll(() => inspector.evaluate(element => element.scrollTop)).toBeGreaterThan(100);
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('filters');
    await main.getByRole('checkbox', { name: de ? 'Vorlagenbild anzeigen' : 'Show guide image', exact: true }).uncheck();
    await main.getByRole('combobox', { name: de ? 'Ansichtsvorlage' : 'View preset', exact: true }).selectOption('top');
    await button('Zoom in', 'Vergrößern').click();
    await button('Zoom in', 'Vergrößern').click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    await main.locator('.locator-layout').screenshot({ path: info.outputPath('locator-curved-rollers-editor.png') });
    await canvas.screenshot({ path: info.outputPath('locator-curved-rollers.png') });
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Custom groups and curved roller geometry');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    expect(fixture.saves[0].content.components[0]).toMatchObject({ kind: 'roller-curve', circularCurve: { angle: 90, rollerDiameter: .006 },
      rollerGroups: [{ rollerCount: 6, motorRoller: 3 }, { rollerCount: 11, motorRoller: 7 }, { rollerCount: 11, motorRoller: 1 }] });
    expect(fixture.saves[0].content.components[0].circularCurve!.outerRadius).toBeCloseTo(.17, 10);
    expect(fixture.saves[0].content.components[0].circularCurve!.rollerLength).toBeCloseTo(.06, 10);
    expect(fixture.saves[0].content.components[1]).toEqual(opposing);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator mixes motor rollers, belts and paired photoelectric optics on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    const original = fixture.scenes[0].content.components.find(component => component.id === 'conveyor-a')!;
    const belt = { ...original, x: .5, y: .45, width: .4, depth: .12, height: .06, elevation: 0 };
    const optics = { ...fixture.scenes[0].content.components.find(component => component.id === 'beam-a')!, x: .5, y: .45, width: .09, depth: .012, height: .04, elevation: .08, rotation: 90 };
    fixture.scenes[0].content.components = [belt, optics, { ...belt, id: 'unchanged-belt', label: 'Belt section', y: .75 }];
    const main = page.getByRole('main'), de = scenario.language === 'de', errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Assembly conveyor — conveyor', 'Assembly conveyor — Förderband').click();
    await button('Edit model', 'Modell bearbeiten').click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    await main.getByRole('combobox', { name: de ? 'Komponentenfamilie' : 'Component family', exact: true }).selectOption('rollers');
    await main.getByRole('combobox', { name: de ? 'Wiederverwendbare Komponente' : 'Reusable component', exact: true }).selectOption('roller-conveyor');
    await expect(button('Assembly conveyor — Motorized roller conveyor', 'Assembly conveyor — Motorrollenförderer')).toBeVisible();
    await expect(main.getByText(de ? 'Rollenzahl wählen, um die erste Gruppe anzulegen und die Vorschau zu aktualisieren.' : 'Choose a roller count to configure the first group and update the preview.', { exact: true })).toBeVisible();
    await appendDriveGroup(page, 8, scenario.language);
    const motor = (number: number) => main.getByRole('combobox', { name: `${de ? 'Motorrolle' : 'Motor roller'} ${number}`, exact: true });
    await expect(motor(1)).toHaveValue('');
    await motor(1).selectOption('4');
    await main.getByRole('spinbutton', { name: de ? 'Rollenzahl für neue Gruppe' : 'Additional group size', exact: true }).fill('10');
    await button('Add roller drive group', 'Rollenantriebsgruppe hinzufügen').click();
    await expect(motor(2)).toHaveValue('');
    await motor(2).selectOption('2');
    await motor(2).selectOption('');
    await expect(motor(2)).toHaveValue('');
    await motor(2).selectOption('2');
    await expect(main.getByRole('combobox', { name: `${de ? 'Rollen je Gruppe' : 'Rollers in group'} 1`, exact: true })).toHaveValue('8');
    await expect(main.getByRole('combobox', { name: `${de ? 'Rollen je Gruppe' : 'Rollers in group'} 2`, exact: true })).toHaveValue('10');
    await page.screenshot({ path: info.outputPath('locator-roller-drive-groups.png'), fullPage: true });
    await main.getByRole('checkbox', { name: de ? 'Vorlagenbild anzeigen' : 'Show guide image', exact: true }).uncheck();
    await main.getByRole('combobox', { name: de ? 'Ansichtsvorlage' : 'View preset', exact: true }).selectOption('top');
    await button('Zoom in', 'Vergrößern').click();
    await button('Zoom in', 'Vergrößern').click();
    // Keep the rollers neutral while inspecting the paired optics.
    await button('Optical barrier — Photoelectric sensor', 'Optical barrier — Lichtschranke').click();
    await main.locator('.locator-canvas canvas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('locator-rollers-optics-top.png'), fullPage: true });
    await button('Focus selected component', 'Ausgewählte Komponente fokussieren').click();
    await button('Zoom in', 'Vergrößern').click();
    await button('Zoom in', 'Vergrößern').click();
    await main.locator('.locator-canvas').screenshot({ path: info.outputPath('locator-optics-detail.png') });
    await button('Reset view', 'Ansicht zurücksetzen').click();
    await button('Zoom in', 'Vergrößern').click();
    await main.locator('.locator-canvas canvas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('locator-rollers-optics-perspective.png'), fullPage: true });
    await main.getByRole('combobox', { name: de ? 'Vorlagenfamilie' : 'Template family', exact: true }).selectOption('rollers');
    await main.getByRole('combobox', { name: de ? 'Komponentenvorlage' : 'Component template', exact: true }).selectOption('roller-conveyor');
    await button('Add reusable component at center', 'Wiederverwendbare Komponente mittig hinzufügen').click();
    await button('Show only family: Motorized rollers', 'Nur Familie anzeigen: Motorrollen').click();
    await expect(main.locator('.locator-component-row')).toHaveCount(2);
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Review motor rollers and paired optical paths');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    const saved = fixture.saves[0].content.components;
    expect(saved).toHaveLength(4);
    expect(saved.filter(component => component.kind === 'roller-conveyor').map(component => component.label)).toEqual(['Assembly conveyor', 'Motorized roller conveyor']);
    expect(saved.find(component => component.id === belt.id)).toEqual({ ...belt, kind: 'roller-conveyor', rollerGroups: [{ rollerCount: 8, motorRoller: 4 }, { rollerCount: 10, motorRoller: 2 }] });
    expect(saved.find(component => component.label === 'Motorized roller conveyor')?.rollerGroups).toEqual([]);
    expect(saved.find(component => component.id === 'unchanged-belt')?.kind).toBe('conveyor');
    expect(saved.find(component => component.id === optics.id)).toEqual(optics);
    await button('Finish editing', 'Bearbeitung beenden').click();
    await expect(main.locator('.locator-component-row')).toHaveCount(4);
    await button('Assembly conveyor — Motorized roller conveyor', 'Assembly conveyor — Motorrollenförderer').click();
    expect(await main.getByRole('combobox', { name: `${de ? 'Motorrolle' : 'Motor roller'} 1`, exact: true }).count()).toBe(0);
    await button('Edit model', 'Modell bearbeiten').click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    await expect(motor(1)).toHaveValue('4');
    await expect(motor(2)).toHaveValue('2');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(fixture.unexpectedRequests).toEqual([]); expect(errors).toEqual([]);
  });

  test(`Locator estimates dimensions from a scoped 52 cm belt width on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language, .52);
    const main = page.getByRole('main'), de = scenario.language === 'de';
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Assembly conveyor — conveyor', 'Assembly conveyor — Förderband').click();
    await expect(main.locator('.locator-identity').first()).toContainText('5.2 m');
    await expect(main.locator('.locator-identity').first()).toContainText('0.52 m');
    await expect(main.locator('.locator-identity').first()).toContainText('15.6 cm');
    await expect(main.getByText(de ? /Geschätzte Maße — angenommene Bandbreite:/ : /Estimated dimensions — assumed belt width:/)).toBeVisible();
    expect(fixture.saves).toHaveLength(0);
    await button('Edit model', 'Modell bearbeiten').click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    await expect(main.getByRole('spinbutton', { name: de ? 'Angenommene Bandbreite' : 'Assumed belt width', exact: true })).toHaveValue('0.52');
    await expect(main.getByRole('spinbutton', { name: de ? 'Länge' : 'Length', exact: true })).toHaveValue('5.2');
    await button('Apply metric scale', 'Maßstab anwenden').click();
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Estimate dimensions from an assumed 52 cm belt width');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    expect(fixture.saves[0].content.widthMeters).toBe(26);
    expect(fixture.saves[0].content.scaleEstimate).toEqual({ referenceWidthMeters: .52, referenceComponentId: 'conveyor-a' });
    expect(fixture.saves[0].content.components.find(component => component.id === 'conveyor-a')).toMatchObject({ width: .2, depth: .04, height: .02, x: .6, y: .6 });
    await expect(main.getByRole('button', { name: de ? 'Bearbeitung beenden' : 'Finish editing', exact: true })).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath('locator-assumed-belt-width.png'), fullPage: true });
    expect(fixture.unexpectedRequests).toEqual([]);
  });

  test(`Locator metric reference gives consistent m and cm dimensions on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    const main = page.getByRole('main'), de = scenario.language === 'de', errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Assembly conveyor — conveyor', 'Assembly conveyor — Förderband').click();
    await button('Edit model', 'Modell bearbeiten').click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    await main.getByRole('spinbutton', { name: de ? 'Bekannte Komponentenlänge' : 'Known component length', exact: true }).fill('3');
    await button('Apply metric scale', 'Maßstab anwenden').click();
    const length = main.getByRole('spinbutton', { name: de ? 'Länge' : 'Length', exact: true });
    const lengthUnit = main.getByRole('combobox', { name: de ? 'Länge Einheit' : 'Length Unit', exact: true });
    await expect(length).toHaveValue('3'); await expect(lengthUnit).toHaveValue('m');
    await expect(main.getByRole('spinbutton', { name: de ? 'Breite' : 'Width', exact: true })).toHaveValue('30');
    await expect(main.getByRole('combobox', { name: de ? 'Breite Einheit' : 'Width Unit', exact: true })).toHaveValue('cm');
    await expect(main.getByRole('spinbutton', { name: de ? 'Höhe' : 'Height', exact: true })).toHaveValue('9');
    await expect(main.locator('.locator-measurement-reference')).toContainText('15 m');
    await main.getByRole('checkbox', { name: de ? 'Vorlagenbild anzeigen' : 'Show guide image', exact: true }).uncheck();
    await main.getByRole('combobox', { name: de ? 'Ansichtsvorlage' : 'View preset', exact: true }).selectOption('top');
    await page.screenshot({ path: info.outputPath('locator-metric-reference.png'), fullPage: true });
    await length.fill('.35'); await expect(lengthUnit).toHaveValue('m');
    await button('Focus selected component', 'Ausgewählte Komponente fokussieren').click();
    await expect(length).toHaveValue('35'); await expect(lengthUnit).toHaveValue('cm');
    await length.fill('40'); await button('Move right', 'Nach rechts verschieben').click();
    await expect(length).toHaveValue('0.4'); await expect(lengthUnit).toHaveValue('m');
    await button('Move down', 'Nach unten verschieben').click();
    await button('Move higher', 'Höher verschieben').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Set a known 3 m reference and edit metric dimensions');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    const saved = fixture.saves[0].content;
    expect(saved.widthMeters).toBe(15); expect(saved.components).toHaveLength(7);
    const belt = saved.components.find(component => component.id === 'conveyor-a')!;
    expect(belt.width * 15).toBeCloseTo(.4, 10);
    expect((belt.x - .6) * 15).toBeCloseTo(.01, 10);
    expect((belt.y - .6) * 7.5).toBeCloseTo(.01, 10);
    expect(belt.elevation! * 4.5).toBeCloseTo(.01, 10);
    await button('Finish editing', 'Bearbeitung beenden').click();
    for (const value of ['0.4 m', '30 cm', '9 cm']) await expect(main.locator('.locator-identity').first()).toContainText(value);
    await expect(button('Apply metric scale', 'Maßstab anwenden')).toHaveCount(0);
    expect(fixture.unexpectedRequests).toEqual([]); expect(errors).toEqual([]);
  });

  test(`Locator component editing filters and positions motors below belts on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, true, scenario.appearance, scenario.language);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const main = page.getByRole('main'), de = scenario.language === 'de';
    const button = (en: string, german: string) => main.getByRole('button', { name: de ? german : en, exact: true });
    await main.locator('.locator-scene-card').first().click();
    await button('Edit model', 'Modell bearbeiten').click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('all');
    await button('Show only family: Motors', 'Nur Familie anzeigen: Motoren').click();
    await expect(main.locator('.locator-component-row')).toHaveCount(2);
    // Combine independent kinds without losing the motor-only starting point.
    await main.getByRole('checkbox', { name: de ? 'Bandförderer (3)' : 'Belt conveyors (3)', exact: true }).check();
    await expect(main.locator('.locator-component-row')).toHaveCount(5);
    await button('Show only family: Motors', 'Nur Familie anzeigen: Motoren').click();
    await button('Select all visible', 'Alle sichtbaren auswählen').click();
    await expect(main.locator('.locator-component-row input:checked')).toHaveCount(2);
    await button('Move lower', 'Tiefer verschieben').click();
    await main.getByRole('combobox', { name: de ? 'Ansichtsvorlage' : 'View preset', exact: true }).selectOption('bottom');
    await expect(main.getByRole('combobox', { name: de ? 'Ansichtsvorlage' : 'View preset', exact: true })).toHaveValue('bottom');
    await button('Focus selected components', 'Ausgewählte Komponenten fokussieren').click();
    await expect(main.getByRole('checkbox', { name: de ? 'Basisebene anzeigen' : 'Show base plane', exact: true })).not.toBeChecked();
    const canvas = main.locator('.locator-canvas canvas');
    await expect(canvas).toBeVisible();
    await canvas.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('locator-motors-bottom-view.png'), fullPage: true });
    // Ordinary list selection and Shift-click keep both selected identities.
    await button('Drive A — motor', 'Drive A — Motor').click();
    await button('Drive B — motor', 'Drive B — Motor').click({ modifiers: ['Shift'] });
    await expect(main.locator('.locator-component-row input:checked')).toHaveCount(2);
    await main.getByLabel(de ? 'Höhe für die Auswahl (-1 bis 1)' : 'Elevation for selection (-1 to 1)', { exact: true }).fill('-.25');
    await button('Apply elevation to selection', 'Höhe auf Auswahl anwenden').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath('locator-component-group-editor.png'), fullPage: true });
    await main.getByLabel(de ? 'Versionsnotiz' : 'Revision note', { exact: true }).fill('Position motors below the belts');
    await button('Save scene revision', 'Szenenversion speichern').click();
    await expect.poll(() => fixture.saves.length).toBe(1);
    expect(fixture.saves[0].content.components).toHaveLength(7);
    expect(fixture.saves[0].content.components.filter(component => component.kind === 'motor').map(component => component.elevation)).toEqual([-.25, -.25]);
    await expect(main.locator('.locator-component-row')).toHaveCount(2);
    await expect(main.locator('.locator-component-row input:checked')).toHaveCount(2);
    await expect(main.getByRole('checkbox', { name: de ? 'Basisebene anzeigen' : 'Show base plane', exact: true })).not.toBeChecked();
    await button('Finish editing', 'Bearbeitung beenden').click();
    await expect(main.locator('.locator-component-row')).toHaveCount(7);
    await expect(button('Select all visible', 'Alle sichtbaren auswählen')).toHaveCount(0);
    expect(fixture.unexpectedRequests).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("Locator overview keeps 71 private area references unloaded", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const fixture = await installLocatorFixture(page, true);
  const main = page.getByRole("main");
  await expect(main.locator(".locator-scene-card")).toHaveCount(71);
  await expect(main.locator(".locator-canvas canvas")).toHaveCount(1);
  await expect(main.locator("img")).toHaveCount(0);
  expect(fixture.referenceRequests).toEqual([]);
  expect(fixture.searches).toEqual([]);
  await expect(main.getByRole("button", { name: "Create scene", exact: true })).toBeVisible();
  await expect(main.getByRole("button", { name: "Synchronize imported reference scenes", exact: true })).toBeVisible();
  await expect(main.getByRole("button", { name: "Edit model", exact: true })).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("locator-lightweight-overview.png"), fullPage: true });
  expect(fixture.unexpectedRequests).toEqual([]);
});

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

for (const scenario of [
  { name: 'desktop English', width: 1440, height: 900, language: 'en', appearance: 'light', canManage: false },
  { name: 'mobile English', width: 390, height: 844, language: 'en', appearance: 'light', canManage: true },
  { name: 'mobile German dark', width: 390, height: 844, language: 'de', appearance: 'dark', canManage: false },
] as const) {
  test(`Locator return navigation preserves groups and sidebar retains the scene on ${scenario.name}`, async ({ page }, info) => {
    await page.setViewportSize(scenario);
    const fixture = await installLocatorFixture(page, scenario.canManage, scenario.appearance, scenario.language);
    const main = page.getByRole('main');
    const german = scenario.language === 'de';
    const group = main.getByRole('combobox', { name: german ? 'Vorlagengruppe' : 'Source group', exact: true });
    const search = main.getByLabel(german ? 'Szene suchen' : 'Scene search', { exact: true });
    const breadcrumb = main.getByRole('navigation', { name: german ? 'Navigationspfad' : 'Breadcrumb', exact: true });
    const back = main.getByRole('button', { name: german ? 'Zurück zur Übersicht' : 'Back to overview', exact: true });
    const all = main.getByRole('button', { name: german ? 'Alle Szenen' : 'All scenes', exact: true });
    const cards = main.locator('.locator-scene-card');
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await expect(cards).toHaveCount(71);
    await group.selectOption('Assembly');
    await search.fill('area 00');
    await expect(cards).toHaveCount(1);
    await cards.first().click();
    await expect(back).toBeVisible();
    await expect(main.locator('.locator-canvas canvas')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(back).toBeInViewport();
    await expect(all).toBeInViewport();
    await expect(breadcrumb.getByRole('button', { name: 'Assembly', exact: true })).toBeVisible();
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText('Assembly area 00');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath('locator-return-navigation.png') });
    await back.click();
    await expect(group).toHaveValue('Assembly');
    await expect(search).toHaveValue('area 00');
    await expect(cards).toHaveCount(1);
    await cards.first().click();
    await all.click();
    await expect(group).toHaveValue('');
    await expect(search).toHaveValue('');
    await expect(cards).toHaveCount(71);
    await group.selectOption('Packing');
    await expect(cards).toHaveCount(1);
    await cards.first().click();
    await expect(back).toBeVisible();
    await page.getByRole('navigation', { name: german ? 'Hauptnavigation' : 'Main navigation', exact: true }).getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await expect(back).toBeVisible();
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText('Assembly area 70');
    await expect(cards).toHaveCount(0);
    await back.click();
    await expect(group).toHaveValue('Packing');
    await expect(search).toHaveValue('');
    await expect(cards).toHaveCount(1);
    await cards.first().click();
    await all.click();
    await expect(group).toHaveValue('');
    await expect(search).toHaveValue('');
    await expect(cards).toHaveCount(71);
    await expect(back).toHaveCount(0);
    expect(fixture.referenceRequests).toEqual([]);
    expect(fixture.searches).toEqual([]);
    expect(fixture.unexpectedRequests).toEqual([]);
    expect(errors).toEqual([]);
  });
}

for (const viewport of viewports) {
  for (const appearance of ['light', 'dark'] as const) {
    test(`Locator area hover names follow actual tiles in ${appearance} on ${viewport.name}`, async ({ page }, info) => {
      await page.setViewportSize(viewport);
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      const fixture = await installLocatorFixture(page, false, appearance);
      const main = page.getByRole('main');
      await expect(page.locator('.iop-ui').first()).toHaveAttribute('data-appearance', appearance);
      const canvas = main.locator('.locator-canvas canvas');
      await expect(canvas).toBeVisible();
      await main.getByRole('button', { name: 'Reset overview', exact: true }).click();
      await main.getByRole('combobox', { name: 'View preset', exact: true }).selectOption('top');
      await canvas.scrollIntoViewIfNeeded();
      const bounds = (await canvas.boundingBox())!;
      const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
      // The top camera sees row 3, column 5 at the center of the 11-column grid.
      const column = (100 / 11) * bounds.height / (2 * Math.hypot(80, 95, 105) * Math.tan(Math.PI / 8));
      const tooltip = page.getByRole('tooltip');
      await page.mouse.move(center.x, center.y);
      await expect(tooltip).toHaveText('Assembly area 38');
      await page.mouse.move(center.x - column, center.y);
      await expect(tooltip).toHaveText('Assembly area 37');
      await page.mouse.move(center.x - column / 2, center.y);
      await expect(tooltip).toHaveCount(0);
      // The rightmost tile exercises label containment close to the narrow edge.
      await page.mouse.move(center.x + column * 5, center.y);
      await expect(tooltip).toHaveText('Assembly area 43');
      const label = (await tooltip.boundingBox())!;
      expect(label.x).toBeGreaterThanOrEqual(bounds.x);
      expect(label.x + label.width).toBeLessThanOrEqual(bounds.x + bounds.width);
      expect(label.y + label.height).toBeLessThanOrEqual(bounds.y + bounds.height);
      await page.screenshot({ path: info.outputPath('locator-area-hover.png') });
      await canvas.dispatchEvent('pointercancel', { pointerId: 1, pointerType: 'mouse' });
      await expect(tooltip).toHaveCount(0);
      await page.mouse.move(center.x, center.y);
      await expect(tooltip).toHaveText('Assembly area 38');
      await page.mouse.move(bounds.x + 4, bounds.y + 4);
      await expect(tooltip).toHaveCount(0);
      await page.mouse.move(center.x, center.y);
      await expect(tooltip).toHaveText('Assembly area 38');
      await page.mouse.move(bounds.x - 2, bounds.y + 4);
      await expect(tooltip).toHaveCount(0);
      await page.mouse.move(center.x, center.y);
      await expect(tooltip).toHaveText('Assembly area 38');
      await canvas.dispatchEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
      await expect(tooltip).toHaveCount(0);
      await page.mouse.down();
      await page.mouse.move(center.x + 20, center.y + 20, { steps: 3 });
      await page.mouse.up();
      await expect(tooltip).toHaveCount(0);
      await expect(main.locator('.locator-scene-card')).toHaveCount(71);
      await main.getByRole('button', { name: 'Reset overview', exact: true }).click();
      await main.getByRole('combobox', { name: 'View preset', exact: true }).selectOption('top');
      await canvas.scrollIntoViewIfNeeded();
      const resetBounds = (await canvas.boundingBox())!;
      await page.mouse.move(resetBounds.x + resetBounds.width / 2, resetBounds.y + resetBounds.height / 2);
      await expect(tooltip).toHaveText('Assembly area 38');
      await page.mouse.down();
      await expect(tooltip).toHaveCount(0);
      await page.mouse.up();
      await expect(main.getByRole('button', { name: 'Back to overview', exact: true })).toBeVisible();
      await expect(tooltip).toHaveCount(0);
      expect(fixture.referenceRequests).toEqual([]);
      expect(fixture.unexpectedRequests).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

for (const viewport of viewports) {
  for (const canManage of [false, true]) {
    test(`Locator ${canManage ? "Administrator" : "read-only"} viewer keeps references private on ${viewport.name}`, async ({ page }, info) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        Object.defineProperty(window, "locatorWebglContexts", { value: 0, writable: true });
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof original>) {
          if (String(args[0]).startsWith("webgl")) Reflect.set(window, "locatorWebglContexts", Number(Reflect.get(window, "locatorWebglContexts")) + 1);
          return Reflect.apply(original, this, args);
        } as typeof original;
      });
      const fixture = await installLocatorFixture(page, canManage);
      const main = page.getByRole("main");
      await main.locator(".locator-scene-card").first().click();
      await expect(main.getByRole("button", { name: "Guard sensor — sensor", exact: true })).toBeVisible();
      const canvas = main.locator(".locator-canvas canvas");
      await expect(canvas).toBeVisible();
      await expect(main.locator("img")).toHaveCount(0);
      expect(fixture.referenceRequests).toEqual([]);
      const contexts = await page.evaluate(() => Number(Reflect.get(window, "locatorWebglContexts")));
      expect(contexts).toBeGreaterThan(0);
      await main.getByRole("button", { name: "Guard sensor — sensor", exact: true }).click();
      await expect(main.getByRole("button", { name: "Guard sensor — sensor", exact: true })).toHaveAttribute("aria-pressed", "true");
      await main.getByRole("button", { name: "Assembly conveyor — conveyor", exact: true }).click();
      expect(await page.evaluate(() => Number(Reflect.get(window, "locatorWebglContexts")))).toBe(contexts);
      expect(fixture.referenceRequests).toEqual([]);
      expect(fixture.searches).toEqual([]);
      await expect(main.getByRole("button", { name: "Edit model", exact: true })).toHaveCount(canManage ? 1 : 0);
      await expect(main.getByLabel("Revision note", { exact: true })).toHaveCount(0);
      await page.evaluate(() => new Promise<void>(resolve => {
        window.scrollTo(0, 0);
        requestAnimationFrame(() => resolve());
      }));
      await page.screenshot({ path: info.outputPath("locator-model-viewer.png"), fullPage: true });
      await canvas.evaluate(element => element.dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
      await expect(main.getByRole("alert")).toContainText("3D rendering is unavailable");
      await expect(main.locator(".locator-canvas canvas")).toHaveCount(0);
      await expect(main.locator("img")).toHaveCount(0);
      expect(fixture.referenceRequests).toEqual([]);
      await expect(main.getByRole("button", { name: "Assembly conveyor — conveyor", exact: true })).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: info.outputPath("locator-context-fallback.png"), fullPage: true });
      expect(fixture.unexpectedRequests).toEqual([]);
    });
  }

  test(`Locator Administrator loads references only while configuring on ${viewport.name}`, async ({ page }, info) => {
    await page.setViewportSize(viewport);
    const fixture = await installLocatorFixture(page, true);
    const main = page.getByRole("main");
    await main.locator(".locator-scene-card").first().click();
    await expect(main.getByRole("button", { name: "Guard sensor — sensor", exact: true })).toBeVisible();
    await expect(main.locator(".locator-canvas canvas")).toBeVisible();
    await expect(main.locator("img")).toHaveCount(0);
    expect(fixture.referenceRequests).toEqual([]);
    await main.getByRole("button", { name: "Edit model", exact: true }).click();
    await main.getByRole('combobox', { name: 'Tool focus', exact: true }).selectOption('all');
    await expect(main.getByLabel("Revision note", { exact: true })).toBeVisible();
    await expect.poll(() => fixture.referenceRequests.length).toBeGreaterThan(0);
    const canvas = main.locator(".locator-canvas canvas");
    await expect(canvas).toBeVisible();
    await page.screenshot({ path: info.outputPath("locator-administrator-editor.png"), fullPage: true });
    await canvas.evaluate(element => element.dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
    await expect(main.getByRole("alert")).toContainText("3D rendering is unavailable");
    const canvasHost = main.locator('.locator-scene-canvas');
    await expect(canvasHost).toBeHidden();
    expect(await canvasHost.evaluate(element => element.getBoundingClientRect().height)).toBe(0);
    const fallback = main.getByAltText("Private source schematic — historical reference only", { exact: true });
    await expect(fallback).toBeVisible();
    await expect.poll(() => fallback.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await fallback.scrollIntoViewIfNeeded();
    await expect(fallback).toBeInViewport({ ratio: .5 });
    expect((await fallback.boundingBox())!.height).toBeGreaterThan(0);
    await main.locator('.locator-model-pane').screenshot({ path: info.outputPath('locator-reference-fallback.png') });
    await main.getByRole("button", { name: "Finish editing", exact: true }).click();
    await expect(main.getByRole("button", { name: "Edit model", exact: true })).toBeVisible();
    await expect(main.getByLabel("Revision note", { exact: true })).toHaveCount(0);
    await expect(main.locator("img")).toHaveCount(0);
    await expect(main.locator(".locator-canvas canvas")).toBeVisible();
    const editingRequests = fixture.referenceRequests.length;
    await main.getByRole("button", { name: "Guard sensor — sensor", exact: true }).click();
    await expect(main.getByRole("button", { name: "Guard sensor — sensor", exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(fixture.referenceRequests).toHaveLength(editingRequests);
    expect(fixture.unexpectedRequests).toEqual([]);
  });
}

for (const variant of [{ width: 1440, height: 1000, language: 'en' as const, appearance: 'light' as const }, { width: 390, height: 844, language: 'de' as const, appearance: 'dark' as const }]) {
  test('Locator retains an unsaved filtered scene across section navigation on ' + variant.language, async ({ page }, info) => {
    await page.setViewportSize(variant);
    const fixture = await installLocatorFixture(page, true, variant.appearance, variant.language);
    const de = variant.language === 'de', main = page.getByRole('main');
    const navigation = page.getByRole('navigation', { name: de ? 'Hauptnavigation' : 'Main navigation', exact: true });
    let sceneReads = 0;
    page.on('request', request => { if (/\/locator\/(context|query|detail)$/.test(new URL(request.url()).pathname)) sceneReads++; });
    await main.locator('.locator-scene-card').first().click();
    await main.getByRole('button', { name: de ? 'Modell bearbeiten' : 'Edit model', exact: true }).click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('filters');
    await main.getByRole('button', { name: de ? 'Nur Familie anzeigen: Sensoren' : 'Show only family: Sensors', exact: true }).click();
    await main.getByRole('combobox', { name: de ? 'Werkzeugauswahl' : 'Tool focus', exact: true }).selectOption('components');
    await main.locator('.locator-component-row').getByRole('button', { name: /Guard sensor/ }).click();
    await main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true }).fill('Retained unsaved sensor');
    await main.getByRole('button', { name: de ? 'Ansicht nach rechts verschieben' : 'Pan right', exact: true }).click();
    const canvas = main.locator('.locator-scene-canvas');
    await canvas.screenshot({ path: info.outputPath('before-section-change.png') });
    const reads = sceneReads;
    await navigation.getByRole('button', { name: de ? 'Datenanalyse' : 'Data analysis', exact: true }).click();
    await expect(canvas).toBeHidden();
    await navigation.getByRole('button', { name: 'Asset Locator', exact: true }).click();
    await expect(main.getByLabel(de ? 'Bezeichnung' : 'Label', { exact: true })).toHaveValue('Retained unsaved sensor');
    await expect(main.locator('.locator-component-row')).toHaveCount(2);
    await expect(canvas.locator('canvas')).toBeVisible();
    await canvas.screenshot({ path: info.outputPath('after-section-return.png') });
    expect(sceneReads).toBe(reads);
    expect(fixture.saves).toEqual([]);
    const toolbar = main.locator('.locator-camera-toolbar');
    const centerOffsets = await toolbar.evaluate(element => {
      const host = element.getBoundingClientRect(), groups = Array.from(element.children).map(child => child.getBoundingClientRect());
      const rows = new Map<number, DOMRect[]>();
      for (const group of groups) { const y = Math.round(group.top); rows.set(y, [...(rows.get(y) ?? []), group]); }
      return [...rows.values()].map(row => Math.abs((Math.min(...row.map(r => r.left)) + Math.max(...row.map(r => r.right))) / 2 - (host.left + element.clientLeft + element.clientWidth / 2)));
    });
    expect(Math.max(...centerOffsets)).toBeLessThan(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
