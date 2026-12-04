import { mkdtemp, writeFile, mkdir, rm, symlink, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { PrivateReferences } from '../src/modules/asset-locator/adapters/files/references';
import { demonstration } from '../src/modules/asset-locator/domain/locator';
import { pngDimensions } from '../src/modules/asset-locator/adapters/files/png-image';
const uploadedPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGPQrdjyH4QBEm8EsY4rdf4AAAAASUVORK5CYII=', 'base64');
const uploadInput = { name: 'Updated area.png', group: 'Area', importedAt: '2026-12-04T12:00:00.000Z', bytes: uploadedPng };
let root: string;
beforeEach(async () => { root = await mkdtemp(join(tmpdir(), 'locator-reference-test-')); await mkdir(join(root, 'org', 'site'), { recursive: true }); });
afterEach(async () => { await rm(root, { recursive: true, force: true }); });
async function fixture() { const bytes = Buffer.from('89504e470d0a1a0a0000000d494844520000000200000003', 'hex'), sha256 = createHash('sha256').update(bytes).digest('hex'), directory = join(root, 'org', 'site'); const reference = { id: sha256, sha256, name: 'Diagram', group: 'Group', sourcePath: 'External/Diagram.png', width: 2, height: 3, bytes: bytes.length, importedAt: '2026-10-14T12:00:00.000Z', kind: 'schematic' }; await writeFile(join(directory, sha256 + '.png'), bytes); await writeFile(join(directory, 'manifest.json'), JSON.stringify({ version: 1, organizationId: 'org', siteId: 'site', references: [reference] })); return { bytes, sha256, directory }; }

test('uploaded PNGs publish immutable scoped references, preserve originals and retry by content identity', async () => {
  const original = await fixture(), catalog = new PrivateReferences(root, { organizationId: 'org', siteId: 'site' });
  const manifestFile = join(original.directory, 'manifest.json'), manifest = JSON.parse(await readFile(manifestFile, 'utf8'));
  await writeFile(manifestFile, JSON.stringify({ ...manifest, archiveName: 'Original source.zip', archiveSha256: 'e'.repeat(64), references: manifest.references.map((reference: object) => ({ ...reference, operatorNote: 'Retained source metadata' })) }));
  const added = await catalog.add(uploadInput);
  expect(added).toMatchObject({ name: uploadInput.name, width: 2, height: 1, bytes: uploadedPng.length, kind: 'schematic' });
  expect(await catalog.bytes(added.id)).toEqual(uploadedPng);
  expect(await catalog.bytes(original.sha256)).toEqual(original.bytes);
  expect(await catalog.list()).toHaveLength(2);
  expect(JSON.parse(await readFile(manifestFile, 'utf8'))).toMatchObject({ archiveName: 'Original source.zip', archiveSha256: 'e'.repeat(64) });
  expect(JSON.parse(await readFile(manifestFile, 'utf8')).references[0].operatorNote).toBe('Retained source metadata');
  expect(await catalog.add({ ...uploadInput, name: 'Another name.png' })).toEqual(added);
  expect(await readdir(original.directory)).toEqual(expect.arrayContaining(['manifest.json', original.sha256 + '.png', added.id + '.png']));
  expect((await readdir(original.directory)).filter(name => name.endsWith('.tmp'))).toEqual([]);
  expect(await new PrivateReferences(root, { organizationId: 'org', siteId: 'foreign' }).list()).toEqual([]);
});

test('invalid/truncated/checksum-tampered and oversized images cannot publish a reference', async () => {
  const catalog = new PrivateReferences(root, { organizationId: 'org', siteId: 'site' });
  const corrupt = Buffer.from(uploadedPng); corrupt[corrupt.length - 5] ^= 1;
  const recalculate = (bytes: Buffer, offset: number) => {
    const end = offset + 8 + bytes.readUInt32BE(offset); let crc = 0xffffffff;
    for (const byte of bytes.subarray(offset + 4, end)) { crc ^= byte; for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0); }
    bytes.writeUInt32BE((crc ^ 0xffffffff) >>> 0, end); return bytes;
  };
  const excessivePixels = Buffer.from(uploadedPng); excessivePixels.writeUInt32BE(16777217, 16); recalculate(excessivePixels, 8);
  const invalidChunk = Buffer.from(uploadedPng); invalidChunk[37] |= 0x80; recalculate(invalidChunk, 33);
  for (const bytes of [Buffer.from('not a PNG'), uploadedPng.subarray(0, 45), corrupt, excessivePixels, invalidChunk, Buffer.concat([uploadedPng, Buffer.from('trailing')]), Buffer.alloc(4194305)]) {
    await expect(catalog.add({ ...uploadInput, bytes })).rejects.toMatchObject({ code: 'invalid_locator' });
  }
  expect(pngDimensions(uploadedPng)).toEqual({ width: 2, height: 1 });
  expect(await catalog.list()).toEqual([]);
  expect(await readdir(join(root, 'org', 'site'))).toEqual([]);
});

test.each([250, 17])('catalog admission checks count and aggregate byte capacity before writing (%i entries)', async count => {
  const catalog = new PrivateReferences(root, { organizationId: 'org', siteId: 'site' }), directory = join(root, 'org', 'site');
  const references = Array.from({ length: count }, (_, index) => {
    const id = String(index).padStart(64, '0');
    return { id, sha256: id, name: 'Existing reference', group: '', sourcePath: 'Existing.png', width: 1, height: 1, bytes: count === 17 ? 4194304 : 100, importedAt: uploadInput.importedAt, kind: 'schematic' };
  });
  const manifest = JSON.stringify({ version: 1, organizationId: 'org', siteId: 'site', references });
  await writeFile(join(directory, 'manifest.json'), manifest);
  await expect(catalog.add(uploadInput)).rejects.toMatchObject({ code: 'locator_capacity' });
  expect(await readFile(join(directory, 'manifest.json'), 'utf8')).toBe(manifest);
  expect(await readdir(directory)).toEqual(['manifest.json']);
});

test('foreign manifests and linked scope directories cannot redirect upload writes', async () => {
  const directory = join(root, 'org', 'site'), catalog = new PrivateReferences(root, { organizationId: 'org', siteId: 'site' });
  await writeFile(join(directory, 'manifest.json'), JSON.stringify({ version: 1, organizationId: 'foreign', siteId: 'site', references: [] }));
  await expect(catalog.add(uploadInput)).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  const outside = join(root, 'outside'); await mkdir(outside);
  await rm(directory, { recursive: true });
  await symlink(outside, directory, process.platform === 'win32' ? 'junction' : 'dir');
  await expect(catalog.add(uploadInput)).rejects.toMatchObject({ code: 'locator_reference_unavailable' });
  expect(await readdir(outside)).toEqual([]);
});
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
