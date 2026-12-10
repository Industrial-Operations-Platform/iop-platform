import { LocatorError, exact, identifier, text, validComponent, validContent, demonstration, componentCatalog, type Scene, type SceneContent, type Revision, type Reference, type Asset, type Problems, type SaveScene, type Component } from '../domain/locator';
import type { ClassificationEvidenceSource } from './classification-evidence';
import { equipmentLocationRequest, type EquipmentLink, type EquipmentLocationRequest } from './equipment-location';
import { isTransportKind, isRollerKind, type TemplateDefaults } from '../domain/locator';
import { modelState, type ModelCandidate, type ModelPreview } from '../domain/model-preparation';
import { importTypes, saveType, type ComponentTypeStore } from './component-types';
import type { ComponentType } from '../domain/component-types';
import { assertUniqueAssetPlacements } from '../domain/placements';
import { componentTypeNames } from './asset-classification';
export interface ModelSource { list(): Promise<ModelCandidate[]>; }
export interface Transaction {
  classifyAsset?(id: string, classification: string, replace: boolean): Promise<void>;
  registerAsset?(request: unknown): Promise<Asset>;
  componentTypes?(): Promise<ComponentType[]>;
  saveComponentType?(value: ComponentType, beforeRevision: number, at: string): Promise<void>;
  recordReference?(id: string, at: string): Promise<void>;
  canManage: boolean;
  scenes(): Promise<Scene[]>;
  get(id: string): Promise<Scene | null>;
  save(scene: Scene, revision: Revision): Promise<void>;
  history(id: string, before: number): Promise<Revision[]>;
  asset(id: string): Promise<Asset | null>;
  assets(search: string): Promise<Asset[]>;
  problems(assetIds: string[]): Promise<Problems>;
  equipment?(input: EquipmentLocationRequest): Promise<EquipmentLink[]>;
}
export interface Store {
  run<T>(actor: string, permission: 'locator.read' | 'locator.manage', work: (tx: Transaction) => Promise<T>): Promise<T>;
}
export interface References {
  add?(input: { name: string; group: string; bytes: Uint8Array; importedAt: string }): Promise<Reference>;
  templateDefaults?(): Promise<TemplateDefaults | undefined>;
  assumedConveyorWidthMeters?(): Promise<number | undefined>;
  list(): Promise<Reference[]>;
  bytes(id: string): Promise<Uint8Array>;
  components(id: string): Promise<Component[]>;
}
export class Locator {
  constructor(private readonly store: Store, private readonly references: References, private readonly locations: readonly {
    id: string;
    label: string;
    parentId: string;
  }[], private readonly ids: () => string, private readonly now: () => string, private readonly models?: ModelSource, private readonly classificationEvidence?: ClassificationEvidenceSource) { }
  private typeStore(tx: Transaction): ComponentTypeStore {
    if (!tx.componentTypes || !tx.saveComponentType) throw new LocatorError('locator_reference_unavailable');
    return { componentTypes: () => tx.componentTypes!(), saveComponentType: (value, before, at) => tx.saveComponentType!(value, before, at) };
  }
  componentTypes(actor: string) {
    return this.store.run(actor, 'locator.read', async tx => ({ types: await tx.componentTypes?.() ?? [] }));
  }
  saveComponentType(actor: string, input: unknown) {
    return this.store.run(actor, 'locator.manage', async tx => {
      if (!tx.canManage) throw new LocatorError('locator_denied');
      return saveType(this.typeStore(tx), input, this.ids, this.now());
    });
  }
  importComponentTypes(actor: string, input: unknown) {
    exact(input, ['types']);
    return this.store.run(actor, 'locator.manage', async tx => {
      if (!tx.canManage) throw new LocatorError('locator_denied');
      return { types: await importTypes(this.typeStore(tx), input.types, this.ids, this.now()) };
    });
  }
  uploadReference(actor: string, input: { name: string; group: string; bytes: Uint8Array }) {
    return this.store.run(actor, 'locator.manage', async tx => {
      if (!tx.canManage) throw new LocatorError('locator_denied');
      const name = text(input.name, 160, true), group = text(input.group, 160);
      if (!(input.bytes instanceof Uint8Array) || input.bytes.length > 4194304 || input.bytes.length < 57) throw new LocatorError('invalid_locator');
      if (!this.references.add) throw new LocatorError('locator_reference_unavailable');
      const importedAt = this.now(), reference = await this.references.add({ name, group, bytes: input.bytes, importedAt });
      await tx.recordReference?.(reference.id, importedAt);
      return reference;
    });
  }
  context(actor: string) {
    return this.store.run(actor, 'locator.read', async (tx) => {
      const references = await this.references.list();
      const assumedConveyorWidthMeters = await this.references.assumedConveyorWidthMeters?.();
      const templateDefaults = await this.references.templateDefaults?.();
      return {
        ...(templateDefaults ? { templateDefaults } : {}),
        ...(assumedConveyorWidthMeters !== undefined ? { assumedConveyorWidthMeters } : {}),
        canManage: tx.canManage,
        canUploadReference: tx.canManage && !!this.references.add,
        references: tx.canManage ? references : [],
        referenceDimensions: references.filter(reference => reference.kind === 'schematic').map(({ id, width, height }) => ({ id, width, height })),
        locations: this.locations,
        componentCatalog,
        componentTypes: await tx.componentTypes?.() ?? [],
        coordinateSystem: 'image-local normalized: origin top-left; x right; y down; elevation unknown until surveyed',
        globalCalibration: 'pending' as const,
      };
    });
  }
  query(actor: string, input: {
    search: string;
    group: string;
  }) {
    exact(input, ['search', 'group']);
    const search = text(input.search, 160).toLowerCase(), group = text(input.group, 160);
    return this.store.run(actor, 'locator.read', async (tx) => { const scenes = await tx.scenes(); return { scenes: scenes.filter(s => (!group || s.content.group === group) && (!search || [s.content.name, s.content.group, s.content.description].some(v => v.toLowerCase().includes(search)))), total: scenes.length }; });
  }
  detail(actor: string, id: string) {
    identifier(id, true);
    return this.store.run(actor, 'locator.read', async (tx) => { const scene = await this.existing(tx, id), assetIds = [...new Set(scene.content.components.map(c => c.assetId).filter(Boolean))]; const assets: Asset[] = []; for (const id of assetIds) {
      const asset = await tx.asset(id);
      if (asset)
        assets.push(asset);
    } return { scene, assets, problems: await tx.problems(assetIds) }; });
  }
  async save(actor: string, input: SaveScene) {
    const changesReference = !!input && typeof input === 'object' && Object.hasOwn(input, 'referenceChange');
    const hasRegistrations = !!input && typeof input === 'object' && Object.hasOwn(input, 'registrations');
    exact(input, ['id', 'expectedRevision', 'note', 'content', ...(changesReference ? ['referenceChange'] : []), ...(hasRegistrations ? ['registrations'] : [])]);
    if (changesReference) {
      exact(input.referenceChange, ['fromReferenceId', 'keepComponents']);
      identifier(input.referenceChange.fromReferenceId);
      if (typeof input.referenceChange.keepComponents !== 'boolean') throw new LocatorError('invalid_locator');
    }
    const id = identifier(input.id), note = text(input.note, 2000, true), content = validContent(input.content);
    const registrations = hasRegistrations ? input.registrations : [];
    if (!Array.isArray(registrations) || registrations.length > content.components.length) throw new LocatorError('invalid_locator');
    const registering = new Set<string>();
    for (const registration of registrations) {
      exact(registration, ['componentId', 'request']);
      const componentId = identifier(registration.componentId, true);
      if (registering.has(componentId) || !content.components.some(component => component.id === componentId && component.assetId)) throw new LocatorError('invalid_locator');
      registering.add(componentId);
    }
    if (!Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 0 || (!id && input.expectedRevision !== 0))
      throw new LocatorError('invalid_locator');
    if (content.locationId && !this.locations.some(l => l.id === content.locationId))
      throw new LocatorError('invalid_locator');
    return this.store.run(actor, 'locator.manage', async (tx) => {
      if (!tx.canManage)
        throw new LocatorError('locator_denied');
      const previous = id ? await this.existing(tx, id) : null;
      if (previous && previous.revision !== input.expectedRevision)
        throw new LocatorError('locator_conflict');
      if (changesReference && (!previous || input.referenceChange!.fromReferenceId !== previous.content.referenceId || content.referenceId === previous.content.referenceId))
        throw new LocatorError('invalid_locator');
      if (previous && previous.content.referenceId !== content.referenceId && content.components.length && !changesReference)
        throw new LocatorError('invalid_locator');
      if (changesReference) {
        if (!input.referenceChange!.keepComponents && content.components.some(component => previous!.content.components.some(before => before.id === component.id))) throw new LocatorError('invalid_locator');
        content.calibration = 'pending'; content.surveyNote = '';
        content.components = content.components.map(component => ({ ...component, verification: 'provisional' }));
      }
      // Preserve optional template configuration omitted by an older client.
      const previousComponents = new Map(previous?.content.components.map(component => [component.id, component]));
      content.components = content.components.map(component => {
        const before = previousComponents.get(component.id);
        if (component.kind === 'roller-curve' && before?.kind === component.kind && component.circularCurve === undefined && before.circularCurve)
          component = { ...component, circularCurve: { ...before.circularCurve } };
        if (isTransportKind(component.kind) && before && isTransportKind(before.kind) && component.transportProfile === undefined && before.transportProfile)
          component = { ...component, transportProfile: { ...before.transportProfile } };
        if (component.kind === 'belt-junction' && before?.kind === component.kind && component.junctionLayout === undefined && before.junctionLayout !== undefined)
          return { ...component, junctionLayout: { ...before.junctionLayout } };
        return component.kind === 'multi-belt' && before?.kind === 'multi-belt' && component.beltLayout === undefined && before.beltLayout !== undefined
          ? { ...component, beltLayout: { ...before.beltLayout } } : component;
      });
      const types = await tx.componentTypes?.() ?? [];
      content.components = content.components.map(component => {
        const before = previousComponents.get(component.id);
        if (component.componentTypeId === undefined && before?.componentTypeId !== undefined) component.componentTypeId = before.componentTypeId;
        if (component.componentTypeId && !types.some(type => type.id === component.componentTypeId)) throw new LocatorError('invalid_locator');
        return component;
      });
      content.components = content.components.map(component => {
        const before = previousComponents.get(component.id);
        if (component.kind === 'tapered-roller-curve' && before?.kind === component.kind && component.rollerCount === undefined && before.rollerCount !== undefined)
          return { ...component, rollerCount: before.rollerCount };
        if (!isRollerKind(component.kind) || !before || !isRollerKind(before.kind)) return component;
        return {
          ...component,
          ...(component.rollerGroups === undefined && before.rollerGroups !== undefined ? { rollerGroups: before.rollerGroups.map(group => ({ ...group })) } : {}),
          ...(!component.circularCurve && component.rollerDimensions === undefined && before.rollerDimensions !== undefined ? { rollerDimensions: { ...before.rollerDimensions } } : {}),
        };
      });
      // Revalidate preserved optional fields against the edited body dimensions.
      content.components = content.components.map(validComponent);
      // An older client omits optional scale metadata; omission does not clear it.
      if (previous && previous.content.referenceId === content.referenceId && content.widthMeters === undefined && previous.content.widthMeters !== undefined)
        content.widthMeters = previous.content.widthMeters;
      if (content.scaleEstimate === undefined && previous?.content.scaleEstimate !== undefined) {
        content.scaleEstimate = previous.content.referenceId === content.referenceId && previous.content.widthMeters === content.widthMeters ? previous.content.scaleEstimate : null;
      }
      if (content.scaleEstimate && content.widthMeters == null) throw new LocatorError('invalid_locator');
      if (content.scaleEstimate) {
        content.calibration = 'pending';
        content.components = content.components.map(component => ({ ...component, verification: 'provisional' }));
      }
      if ((previous?.content.widthMeters ?? null) !== (content.widthMeters ?? null)) {
        content.calibration = 'pending';
        content.components = content.components.map(component => ({ ...component, verification: 'provisional' }));
      }
      if (content.referenceId && !(await this.references.list()).some(r => r.id === content.referenceId && r.kind === 'schematic'))
        throw new LocatorError('invalid_locator');
      for (const registration of registrations) {
        if (!tx.registerAsset) throw new LocatorError('locator_reference_unavailable');
        const asset = await tx.registerAsset(registration.request);
        content.components = content.components.map(component => component.id === registration.componentId ? { ...component, assetId: asset.id } : component);
      }
      for (const assetId of new Set(content.components.map(c => c.assetId).filter(Boolean))) {
        const asset = await tx.asset(assetId);
        if (!asset || asset.status === 'retired')
          throw new LocatorError('invalid_locator');
      }
      const at = this.now();
      const scene: Scene = { id: id || this.ids(), revision: (previous?.revision ?? 0) + 1, authorId: previous?.authorId ?? actor, createdAt: previous?.createdAt ?? at, updatedAt: at, content };
      await this.saveScene(tx, scene, { scene, actorId: actor, note, at });
      if (tx.classifyAsset) {
        for (const component of content.components.filter(component => component.assetId)) {
          const type = types.find(type => type.id === component.componentTypeId);
          const before = previousComponents.get(component.id);
          const changed = !before || before.assetId !== component.assetId || before.kind !== component.kind ||
            before.componentTypeId !== component.componentTypeId;
          await tx.classifyAsset(component.assetId, type?.name || componentTypeNames[component.kind], changed);
        }
      }
      return scene;
    });
  }
  bootstrap(actor: string) {
    return this.store.run(actor, 'locator.manage', async (tx) => {
      if (!tx.canManage)
        throw new LocatorError('locator_denied');
      const existing = await tx.scenes(), refs = await this.references.list();
      let created = 0;
      const add = async (id: string, content: SceneContent) => { if (existing.some(s => s.id === id))
        return; const at = this.now(), scene: Scene = { id, revision: 1, authorId: actor, createdAt: at, updatedAt: at, content }; await this.saveScene(tx, scene, { scene, actorId: actor, note: 'Created an explicitly provisional reference scene.', at }); created++; };
      await add('component-demonstration', demonstration());
      for (const ref of refs.filter(r => r.kind === 'schematic'))
        await add('reference-' + ref.id, { name: ref.name, group: ref.group, locationId: '', referenceId: ref.id, description: 'Imported source schematic. Trace conveyor components and explicitly link registered assets; physical scale, global alignment and sensor positions remain pending.', calibration: 'pending', surveyNote: '', components: await this.references.components(ref.id) });
      return { created, referenceCount: refs.length };
    });
  }
  history(actor: string, id: string, before = 2147483647) { identifier(id, true); if (!Number.isSafeInteger(before) || before < 1)
    throw new LocatorError('invalid_locator'); return this.store.run(actor, 'locator.read', async (tx) => { await this.existing(tx, id); const revisions = await tx.history(id, before); return { revisions: revisions.slice(0, 30), nextBefore: revisions.length > 30 ? revisions[29].scene.revision : 0 }; }); }
  search(actor: string, input: {
    search: string;
    unplacedOnly: boolean;
  }) {
    exact(input, ['search', 'unplacedOnly']);
    const search = text(input.search, 160);
    if (typeof input.unplacedOnly !== 'boolean')
      throw new LocatorError('invalid_locator');
    return this.store.run(actor, 'locator.read', async (tx) => { const scenes = await tx.scenes(), assets = await tx.assets(search); const results = assets.map(asset => ({ asset, placements: scenes.flatMap(s => s.content.components.filter(c => c.assetId === asset.id).map(c => ({ sceneId: s.id, sceneName: s.content.name, componentId: c.id, label: c.label, verification: c.verification }))) })).filter(r => !input.unplacedOnly || !r.placements.length); return { results, problems: await tx.problems(results.map(r => r.asset.id)), total: results.length, limit: 200 }; });
  }
  locate(actor: string, assetId: string) {
    identifier(assetId, true);
    return this.store.run(actor, 'locator.read', async tx => {
      const asset = await tx.asset(assetId);
      if (!asset) throw new LocatorError('locator_missing');
      const scenes = await tx.scenes();
      const placements = scenes.flatMap(scene => scene.content.components.filter(c => c.assetId === assetId).map(c => ({
        sceneId: scene.id, sceneName: scene.content.name, componentId: c.id, label: c.label, verification: c.verification,
      })));
      return { results: [{ asset, placements }], problems: await tx.problems([assetId]), total: 1, limit: 1 };
    });
  }
  locateEquipment(actor: string, input: EquipmentLocationRequest) {
    const request = equipmentLocationRequest(input);
    return this.store.run(actor, 'locator.read', async tx => {
      if (!tx.equipment) throw new LocatorError('locator_reference_unavailable');
      const links = await tx.equipment(request), scenes = await tx.scenes();
      const equipment = links.map(link => ({ ...link, placements: link.state === 'mapped' ? scenes.flatMap(scene =>
        scene.content.components.filter(component => component.assetId === link.assetId).map(component => ({
          sceneId: scene.id, sceneName: scene.content.name, componentId: component.id,
          label: component.label, verification: component.verification,
        }))) : [] }));
      const sceneIds = new Set(equipment.flatMap(item => item.placements.map(placement => placement.sceneId)));
      const selectedScenes = scenes.filter(scene => sceneIds.has(scene.id));
      const referenceIds = new Set(selectedScenes.map(scene => scene.content.referenceId));
      const referenceDimensions = (await this.references.list()).filter(reference => referenceIds.has(reference.id))
        .map(({ id, width, height }) => ({ id, width, height }));
      return { equipment, scenes: selectedScenes, referenceDimensions };
    });
  }
  async classification(actor: string, input: { assetId: string }) {
    exact(input, ['assetId']); const assetId = identifier(input.assetId, true);
    await this.store.run(actor, 'locator.manage', async tx => {
      if (!tx.canManage) throw new LocatorError('locator_denied');
      if (!await tx.asset(assetId)) throw new LocatorError('locator_missing');
    });
    // The contribution rechecks authorization on its own pinned transaction. Do not hold a pooled connection across it.
    return this.classificationEvidence ? this.classificationEvidence(actor, assetId) : {assetId, coverage: 'unmapped' as const, totalSources: 0, sources: []};
  }
  modelPreview(actor: string) {
    return this.store.run(actor, 'locator.manage', async tx => {
      if (!tx.canManage) throw new LocatorError('locator_denied');
      const candidates = await this.models?.list() ?? [], references = await this.references.list(), scenes = await tx.scenes();
      const models: ModelPreview[] = candidates.map(candidate => {
        const reference = references.find(r => r.id === candidate.referenceId && r.kind === 'schematic');
        if (!reference) throw new LocatorError('locator_reference_unavailable');
        const scene = scenes.find(s => s.id === 'reference-' + candidate.referenceId) ?? null;
        return { referenceId: candidate.referenceId, referenceName: reference.name, sceneId: scene?.id ?? '', expectedRevision: scene?.revision ?? 0,
          status: modelState(scene, candidate), componentCount: candidate.components.length,
          motors: candidate.components.filter(c => c.kind === 'motor').length,
          photoelectricSensors: candidate.components.filter(c => c.kind === 'photoelectric-sensor').length,
          conveyors: candidate.components.filter(c => c.kind === 'conveyor' || c.kind === 'curve' || c.kind === 's-curve').length };
      });
      return { models };
    });
  }
  applyModel(actor: string, input: { id: string; expectedRevision: number }) {
    exact(input, ['id', 'expectedRevision']); identifier(input.id, true);
    if (!Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 1) throw new LocatorError('invalid_locator');
    return this.store.run(actor, 'locator.manage', async tx => {
      if (!tx.canManage) throw new LocatorError('locator_denied');
      const scene = await this.existing(tx, input.id);
      if (scene.revision !== input.expectedRevision) throw new LocatorError('locator_conflict');
      const candidate = (await this.models?.list())?.find(m => m.referenceId === scene.content.referenceId);
      if (!candidate) throw new LocatorError('locator_reference_unavailable');
      const status = modelState(scene, candidate);
      if (status !== 'ready') return { sceneId: scene.id, revision: scene.revision, status };
      // Revalidate original reference integrity before committing any derived geometry.
      await this.references.bytes(candidate.referenceId);
      const at = this.now(), updated: Scene = { ...scene, revision: scene.revision + 1, updatedAt: at,
        content: { ...scene.content, components: structuredClone(candidate.components) } };
      await this.saveScene(tx, updated, { scene: updated, actorId: actor, note: 'Prepared provisional equipment geometry from the private schematic; labels, registered identity links and physical survey require review.', at });
      return { sceneId: updated.id, revision: updated.revision, status: 'applied' as const };
    });
  }
  reference(actor: string, id: string) {
    identifier(id, true);
    return this.store.run(actor, 'locator.manage', async (tx) => {
      if (!tx.canManage)
        throw new LocatorError('locator_denied');
      if (!(await this.references.list()).some(reference => reference.id === id))
        throw new LocatorError('locator_missing');
      return this.references.bytes(id);
    });
  }
  private async saveScene(tx: Transaction, scene: Scene, revision: Revision): Promise<void> {
    assertUniqueAssetPlacements(scene, await tx.scenes());
    await tx.save(scene, revision);
  }
  private async existing(tx: Transaction, id: string) { const scene = await tx.get(id); if (!scene)
    throw new LocatorError('locator_missing'); return scene; }
}
