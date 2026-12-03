import { mkdtemp, writeFile, mkdir, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { PrivateReferences } from '../src/modules/asset-locator/adapters/files/references';
import { demonstration } from '../src/modules/asset-locator/domain/locator';
let root: string;
beforeEach(async () => { root = await mkdtemp(join(tmpdir(), 'locator-reference-test-')); await mkdir(join(root, 'org', 'site'), { recursive: true }); });
afterEach(async () => { await rm(root, { recursive: true, force: true }); });
async function fixture() { const bytes = Buffer.from('89504e470d0a1a0a0000000d494844520000000200000003', 'hex'), sha256 = createHash('sha256').update(bytes).digest('hex'), directory = join(root, 'org', 'site'); const reference = { id: sha256, sha256, name: 'Diagram', group: 'Group', sourcePath: 'External/Diagram.png', width: 2, height: 3, bytes: bytes.length, importedAt: '2026-10-14T12:00:00.000Z', kind: 'schematic' }; await writeFile(join(directory, sha256 + '.png'), bytes); await writeFile(join(directory, 'manifest.json'), JSON.stringify({ version: 1, organizationId: 'org', siteId: 'site', references: [reference] })); return { bytes, sha256, directory }; }
test('authorized adapter delivers original bytes and excludes foreign-scope manifests', async () => { const f = await fixture(); const catalog = new PrivateReferences(root, { organizationId: 'org', siteId: 'site' }); expect(await catalog.bytes(f.sha256)).toEqual(f.bytes); const foreign = new PrivateReferences(root, { organizationId: 'org', siteId: 'other' }); expect(await foreign.list()).toEqual([]); await expect(foreign.bytes(f.sha256)).rejects.toMatchObject({ code: 'locator_missing' }); await writeFile(join(f.directory, 'manifest.json'), JSON.stringify({ version: 1, organizationId: 'foreign', siteId: 'site', references: [] })); await expect(catalog.list()).rejects.toMatchObject({ code: 'locator_reference_unavailable' }); });
test('tampered PNGs and symlink replacements cannot be served', async () => {
  const f = await fixture(), catalog = new PrivateReferences(root, { organizationId: 'org', siteId: 'site' });
  const target = join(f.directory, f.sha256 + '.png'), bad = Buffer.from(f.bytes);
  bad[bad.length - 1] = 4; await writeFile(target, bad);
  await expect(catalog.bytes(f.sha256)).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  // File symlinks require elevated Windows privileges; Linux CI verifies this branch.
  if (process.platform !== 'win32') {
    await rm(target); await writeFile(join(root, 'outside.png'), f.bytes); await symlink(join(root, 'outside.png'), target);
    await expect(catalog.bytes(f.sha256)).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  }
  await expect(catalog.bytes('../outside')).rejects.toMatchObject({ code: 'locator_missing' });
});
test('private traces admit only provisional unlinked geometry with unknown elevation', async () => { const f = await fixture(), catalog = new PrivateReferences(root, { organizationId: 'org', siteId: 'site' }), component = demonstration().components[0]; const write = async (c: unknown) => writeFile(join(f.directory, 'traces.json'), JSON.stringify({ version: 1, organizationId: 'org', siteId: 'site', scenes: [{ referenceId: f.sha256, components: [c] }] })); await write(component); expect(await catalog.components(f.sha256)).toEqual([component]); await write({ ...component, assetId: 'inferred-asset' }); await expect(catalog.components(f.sha256)).rejects.toMatchObject({ code: 'locator_reference_unavailable' }); await write({ ...component, elevation: 0.2 }); await expect(catalog.components(f.sha256)).rejects.toMatchObject({ code: 'locator_reference_unavailable' }); });

test('an optional measurement assumption is scoped, bounded and cannot expose foreign or linked files', async () => {
  const f = await fixture(), catalog = new PrivateReferences(root, { organizationId: 'org', siteId: 'site' }), file = join(f.directory, 'measurements.json');
  expect(await catalog.assumedConveyorWidthMeters()).toBeUndefined();
  const input = { version: 1, organizationId: 'org', siteId: 'site', assumedConveyorWidthMeters: .52 };
  await writeFile(file, JSON.stringify(input));
  expect(await catalog.assumedConveyorWidthMeters()).toBe(.52);
  for (const invalid of [{ ...input, organizationId: 'foreign' }, { ...input, assumedConveyorWidthMeters: 0 }, { ...input, assumedConveyorWidthMeters: 11 }, { ...input, extra: true }]) {
    await writeFile(file, JSON.stringify(invalid));
    await expect(catalog.assumedConveyorWidthMeters()).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  }
  await writeFile(file, ' '.repeat(4097));
  await expect(catalog.assumedConveyorWidthMeters()).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  if (process.platform !== 'win32') {
    await rm(file); const outside = join(root, 'measurement-outside.json');
    await writeFile(outside, JSON.stringify(input)); await symlink(outside, file);
    await expect(catalog.assumedConveyorWidthMeters()).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  }
});

test('optional physical defaults are installation scoped and do not change legacy width assumptions', async () => {
  const f = await fixture(), catalog = new PrivateReferences(root, { organizationId: 'org', siteId: 'site' }), file = join(f.directory, 'template-defaults.json');
  expect(await catalog.templateDefaults()).toBeUndefined();
  const defaults = { conveyorLengthMeters: 1, conveyorWidthMeters: .52, conveyorBodyHeightMeters: .1, conveyorSurfaceHeightMeters: .65, rollerDiameterMeters: .05, rollerLengthMeters: .45 };
  const value = { version: 1, organizationId: 'org', siteId: 'site', defaults };
  await writeFile(file, JSON.stringify(value));
  expect(await catalog.templateDefaults()).toEqual(defaults);
  expect(await catalog.assumedConveyorWidthMeters()).toBeUndefined();
  for (const invalid of [{ ...value, organizationId: 'foreign' }, { ...value, extra: true }, { ...value, defaults: { ...defaults, rollerLengthMeters: .6 } }, { ...value, defaults: { ...defaults, conveyorSurfaceHeightMeters: .02 } }, { ...value, defaults: { ...defaults, rollerDiameterMeters: 0 } }]) {
    await writeFile(file, JSON.stringify(invalid));
    await expect(catalog.templateDefaults()).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  }
  await writeFile(file, ' '.repeat(4097));
  await expect(catalog.templateDefaults()).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  if (process.platform !== 'win32') {
    await rm(file); const outside = join(root, 'physical-outside.json'); await writeFile(outside, JSON.stringify(value)); await symlink(outside, file);
    await expect(catalog.templateDefaults()).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  }
});
