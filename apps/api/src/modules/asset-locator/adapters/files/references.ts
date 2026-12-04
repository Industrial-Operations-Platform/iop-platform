import { readFile, lstat, realpath, mkdir, writeFile, rename, unlink } from 'node:fs/promises';
import { resolve, join, sep } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { LocatorError, validComponent, validTemplateDefaults, exact, type TemplateDefaults, type Component, type Reference } from '../../domain/locator';
import type { References } from '../../application/locator';
import { pngDimensions } from './png-image';
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
/** Only scoped content-addressed PNG files under an operator-owned private directory. */
export class PrivateReferences implements References {
  private readonly directory: string;
  constructor(private readonly root: string, private readonly scope: {
    organizationId: string;
    siteId: string;
  }) {
    if (![scope.organizationId, scope.siteId].every(v => /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(v)))
      throw new LocatorError('invalid_locator');
    this.directory = resolve(root, scope.organizationId, scope.siteId);
  }
  /** Caller holds the existing organization/site Locator management lock. */
  async add(input: { name: string; group: string; bytes: Uint8Array; importedAt: string }): Promise<Reference> {
    const dimensions = pngDimensions(input.bytes), sha256 = createHash('sha256').update(input.bytes).digest('hex');
    let temporary = '';
    try {
      await mkdir(this.root, { recursive: true });
      let directory = await realpath(this.root);
      for (const segment of [this.scope.organizationId, this.scope.siteId]) {
        const next = join(directory, segment);
        try { const info = await lstat(next); if (!info.isDirectory() || info.isSymbolicLink()) throw new Error(); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; await mkdir(next, { mode: 0o700 }); }
        if (await realpath(next) !== next) throw new Error();
        directory = next;
      }
      const { references, metadata } = await this.catalog(), existing = references.find(reference => reference.id === sha256);
      if (existing) { await this.bytes(existing.id); return existing; }
      if (references.length >= 250 || references.reduce((sum, reference) => sum + reference.bytes, input.bytes.length) > 67108864) throw new LocatorError('locator_capacity');
      const reference: Reference = { id: sha256, sha256, name: input.name, group: input.group, sourcePath: 'Uploaded/' + input.name,
        ...dimensions, bytes: input.bytes.length, importedAt: input.importedAt, kind: 'schematic' };
      const manifest = JSON.stringify({ ...metadata, version: 1, ...this.scope, references: [...(Array.isArray(metadata.references) ? metadata.references : references), reference] });
      if (Buffer.byteLength(manifest) > 1048576) throw new LocatorError('locator_capacity');
      const image = join(this.directory, sha256 + '.png');
      try { await writeFile(image, input.bytes, { flag: 'wx', mode: 0o600 }); }
      catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
        const info = await lstat(image);
        if (!info.isFile() || info.isSymbolicLink() || info.size !== input.bytes.length || !(await readFile(image)).equals(Buffer.from(input.bytes))) throw new Error();
      }
      temporary = join(this.directory, '.manifest-' + randomUUID() + '.tmp');
      await writeFile(temporary, manifest, { flag: 'wx', mode: 0o600 });
      await rename(temporary, join(this.directory, 'manifest.json')); temporary = '';
      return reference;
    } catch (error) {
      if (error instanceof LocatorError) throw error;
      throw new LocatorError('locator_reference_unavailable');
    } finally { if (temporary) await unlink(temporary).catch(() => undefined); }
  }
  async list(): Promise<Reference[]> { return (await this.catalog()).references; }
  private async catalog(): Promise<{ metadata: Record<string, unknown>; references: Reference[] }> {
    let content: string;
    try {
      const path = join(this.directory, 'manifest.json');
      const info = await lstat(path);
      if (!info.isFile() || info.isSymbolicLink() || info.size > 1048576)
        throw new Error();
      content = await readFile(path, 'utf8');
    }
    catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT')
        return { metadata: {}, references: [] };
      throw new LocatorError('locator_reference_unavailable');
    }
    try {
      const value = JSON.parse(content);
      if (value.version !== 1 || value.organizationId !== this.scope.organizationId || value.siteId !== this.scope.siteId || !Array.isArray(value.references) || value.references.length > 250)
        throw new Error();
      const refs = value.references as Reference[];
      for (const r of refs)
        if (!r || !/^[a-f0-9]{64}$/.test(r.id) || r.id !== r.sha256 || typeof r.name !== 'string' || r.name.length > 160 || typeof r.group !== 'string' || r.group.length > 160 || typeof r.sourcePath !== 'string' || r.sourcePath.length > 1000 || !Number.isSafeInteger(r.width) || !Number.isSafeInteger(r.height) || r.width < 1 || r.height < 1 || r.width * r.height > 16777216 || !Number.isSafeInteger(r.bytes) || r.bytes < 24 || r.bytes > 4194304 || !['schematic', 'legend'].includes(r.kind) || !Number.isFinite(Date.parse(r.importedAt)))
          throw new Error();
      if (new Set(refs.map(r => r.id)).size !== refs.length)
        throw new Error();
      return { metadata: value, references: refs.map(r => ({ id: r.id, name: r.name, group: r.group, sourcePath: r.sourcePath, sha256: r.sha256, width: r.width, height: r.height, bytes: r.bytes, importedAt: r.importedAt, kind: r.kind })) };
    }
    catch {
      throw new LocatorError('locator_reference_unavailable');
    }
  }
  async templateDefaults(): Promise<TemplateDefaults | undefined> {
    try {
      const file = join(this.directory, 'template-defaults.json'), info = await lstat(file);
      const actual = await realpath(file), directory = await realpath(this.directory);
      if (!info.isFile() || info.isSymbolicLink() || info.size > 4096 || !actual.startsWith(directory + sep)) throw new Error();
      const value = JSON.parse(await readFile(file, 'utf8'));
      exact(value, ['version', 'organizationId', 'siteId', 'defaults']);
      if (value.version !== 1 || value.organizationId !== this.scope.organizationId || value.siteId !== this.scope.siteId) throw new Error();
      return validTemplateDefaults(value.defaults);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
      throw new LocatorError('locator_reference_unavailable');
    }
  }
  async assumedConveyorWidthMeters(): Promise<number | undefined> {
    try {
      const path = join(this.directory, 'measurements.json'), info = await lstat(path);
      const actual = await realpath(path), directory = await realpath(this.directory);
      if (!info.isFile() || info.isSymbolicLink() || info.size > 4096 || !actual.startsWith(directory + sep)) throw new Error();
      const value = JSON.parse(await readFile(path, 'utf8'));
      if (value.version !== 1 || value.organizationId !== this.scope.organizationId || value.siteId !== this.scope.siteId ||
        Object.keys(value).sort().join(',') !== 'assumedConveyorWidthMeters,organizationId,siteId,version' ||
        typeof value.assumedConveyorWidthMeters !== 'number' || !Number.isFinite(value.assumedConveyorWidthMeters) || value.assumedConveyorWidthMeters < .01 || value.assumedConveyorWidthMeters > 10) throw new Error();
      return value.assumedConveyorWidthMeters;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
      throw new LocatorError('locator_reference_unavailable');
    }
  }
  async components(id: string): Promise<Component[]> {
    try {
      const path = join(this.directory, 'traces.json'), info = await lstat(path);
      if (!info.isFile() || info.isSymbolicLink() || info.size > 4194304)
        throw new Error();
      const value = JSON.parse(await readFile(path, 'utf8'));
      if (value.version !== 1 || value.organizationId !== this.scope.organizationId || value.siteId !== this.scope.siteId || !Array.isArray(value.scenes) || value.scenes.length > 250)
        throw new Error();
      const entries = value.scenes.filter((s: {
        referenceId: string;
      }) => s.referenceId === id);
      if (entries.length > 1)
        throw new Error();
      if (!entries.length)
        return [];
      const raw = entries[0].components;
      if (!Array.isArray(raw) || raw.length > 1000)
        throw new Error();
      const components = raw.map(validComponent);
      if (new Set(components.map(c => c.id)).size !== components.length || components.some(c => c.assetId || c.verification !== 'provisional' || c.elevation !== null))
        throw new Error();
      return components;
    }
    catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT')
        return [];
      throw new LocatorError('locator_reference_unavailable');
    }
  }
  async bytes(id: string): Promise<Uint8Array> {
    if (!/^[a-f0-9]{64}$/.test(id))
      throw new LocatorError('locator_missing');
    const ref = (await this.list()).find(r => r.id === id);
    if (!ref)
      throw new LocatorError('locator_missing');
    try {
      const path = join(this.directory, id + '.png'), info = await lstat(path), actual = await realpath(path), directory = await realpath(this.directory);
      if (!info.isFile() || info.isSymbolicLink() || info.size !== ref.bytes || !actual.startsWith(directory + sep))
        throw new Error();
      const bytes = await readFile(path);
      if (!bytes.subarray(0, 8).equals(signature) || bytes.readUInt32BE(16) !== ref.width || bytes.readUInt32BE(20) !== ref.height || createHash('sha256').update(bytes).digest('hex') !== ref.sha256)
        throw new Error();
      return bytes;
    }
    catch {
      throw new LocatorError('locator_reference_unavailable');
    }
  }
}
