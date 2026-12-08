import type { SiteMaterialAudit } from "../../../audit";
import type { Pool } from 'pg';
import { runSiteOperation, SiteAccessDeniedError, type SiteTransaction } from '../../../../persistence/site-operation';
import { LocatorError, locatorLimits, type Scene, type Revision, type Asset, type Problems } from '../../domain/locator';
import type { Store, Transaction } from '../../application/locator';
import type { EquipmentLink, EquipmentLocationRequest } from '../../application/equipment-location';
import { componentTypeLimit, type ComponentType } from '../../domain/component-types';
import { assertUniqueAssetPlacements } from '../../domain/placements';
export interface LocatorLookups {
  classifyAsset?(tx: SiteTransaction, id: string, classification: string, replace: boolean): Promise<void>;
  registerAsset?(tx: SiteTransaction, request: unknown): Promise<Asset>;
  audit?: SiteMaterialAudit;
  allowed(tx: SiteTransaction, actor: string, permission: string): Promise<boolean>;
  profile(tx: SiteTransaction, actor: string): Promise<string>;
  asset(tx: SiteTransaction, id: string): Promise<Asset | null>;
  assets(tx: SiteTransaction, search: string): Promise<Asset[]>;
  problems(tx: SiteTransaction, ids: string[]): Promise<Problems>;
  equipment?(tx: SiteTransaction, input: EquipmentLocationRequest): Promise<EquipmentLink[]>;
}
export class PgLocator implements Store {
  constructor(private readonly pool: Pool, private readonly scope: {
    organizationId: string;
    siteId: string;
  }, private readonly lookups: LocatorLookups) { }
  run<T>(actor: string, permission: 'locator.read' | 'locator.manage', work: (tx: Transaction) => Promise<T>): Promise<T> {
    return runSiteOperation(this.pool, { ...this.scope, userId: actor, permissions: [permission] }, async (tx) => {
      await tx.query("SELECT pg_advisory_xact_lock_shared(hashtext('iop-access'),hashtext($1))", [this.scope.organizationId]);
      const profile = await this.lookups.profile(tx, actor);
      if (!['administrator', 'team-leader', 'task-force'].includes(profile) ||
        (permission === 'locator.manage' && profile !== 'administrator') ||
        !(await this.lookups.allowed(tx, actor, permission)))
        throw new SiteAccessDeniedError();
      if (permission === 'locator.manage')
        await tx.query("SELECT pg_advisory_xact_lock(hashtext('iop-locator'),hashtext($1))", [this.scope.organizationId + ':' + this.scope.siteId]);
      return work(new PgLocatorTransaction(tx, profile === 'administrator' && await this.lookups.allowed(tx, actor, 'locator.manage'), this.lookups));
    });
  }
}
class PgLocatorTransaction implements Transaction {
  constructor(private readonly tx: SiteTransaction, readonly canManage: boolean, private readonly lookups: LocatorLookups) { }
  private get scope() { return [this.tx.context.organizationId, this.tx.context.siteId]; }
  async componentTypes(): Promise<ComponentType[]> {
    const result = await this.tx.query('SELECT snapshot FROM asset_locator.component_types WHERE organization_id=$1 AND site_id=$2 ORDER BY code COLLATE "C" LIMIT $3', [...this.scope, componentTypeLimit + 1]);
    if (result.rows.length > componentTypeLimit) throw new LocatorError('locator_capacity');
    return result.rows.map(row => row.snapshot as ComponentType);
  }
  async saveComponentType(value: ComponentType, beforeRevision: number, at: string): Promise<void> {
    const result = await this.tx.query('INSERT INTO asset_locator.component_types(organization_id,site_id,id,revision,code,snapshot) VALUES($1,$2,$3,$4,$5,$6::jsonb) ON CONFLICT(organization_id,site_id,id) DO UPDATE SET revision=EXCLUDED.revision,code=EXCLUDED.code,snapshot=EXCLUDED.snapshot WHERE component_types.revision=$7 RETURNING id', [...this.scope, value.id, value.revision, value.code, JSON.stringify(value), beforeRevision]);
    if (!result.rows.length) throw new LocatorError('locator_conflict');
    await this.lookups.audit?.(this.tx, { subjectType: 'locator-component-type', id: value.id, action: beforeRevision ? 'changed' : 'created', revision: value.revision, beforeRevision, state: 'available', beforeState: beforeRevision ? 'available' : '', occurredAt: at });
  }
  async recordReference(id: string, at: string): Promise<void> {
    await this.lookups.audit?.(this.tx, { subjectType: 'locator-reference', id, action: 'created', revision: 1, beforeRevision: 0, state: 'available', beforeState: '', occurredAt: at });
  }
  async scenes(): Promise<Scene[]> { const result = await this.tx.query('SELECT snapshot FROM asset_locator.scenes WHERE organization_id=$1 AND site_id=$2 ORDER BY id LIMIT $3', [...this.scope, locatorLimits.scenes + 1]); if (result.rows.length > locatorLimits.scenes || result.rows.reduce((bytes, row) => bytes + Buffer.byteLength(JSON.stringify(row.snapshot)), 0) > locatorLimits.siteSceneBytes)
    throw new LocatorError('locator_capacity'); return result.rows.map(r => r.snapshot as Scene); }
  async get(id: string): Promise<Scene | null> { const result = await this.tx.query('SELECT snapshot FROM asset_locator.scenes WHERE organization_id=$1 AND site_id=$2 AND id=$3', [...this.scope, id]); return (result.rows[0]?.snapshot as Scene) ?? null; }
  async save(scene: Scene, revision: Revision): Promise<void> {
    const scenes = await this.scenes(), prior = scenes.find(value => value.id === scene.id);
    assertUniqueAssetPlacements(scene, scenes);
    if (prior && scene.revision !== prior.revision + 1)
      throw new LocatorError('locator_conflict');
    if (!prior && scenes.length >= locatorLimits.scenes)
      throw new LocatorError('locator_capacity');
    const snapshot = JSON.stringify(scene);
    const bytes = Buffer.byteLength(snapshot);
    if (bytes > locatorLimits.sceneBytes || scenes.reduce((total, current) =>
      total + (current.id === scene.id ? 0 : Buffer.byteLength(JSON.stringify(current))), bytes) > locatorLimits.siteSceneBytes)
      throw new LocatorError('locator_capacity');
    await this.tx.query('INSERT INTO asset_locator.scenes(organization_id,site_id,id,revision,snapshot) VALUES($1,$2,$3,$4,$5::jsonb) ON CONFLICT(organization_id,site_id,id) DO UPDATE SET revision=EXCLUDED.revision,snapshot=EXCLUDED.snapshot', [...this.scope, scene.id, scene.revision, snapshot]);
    await this.tx.query('INSERT INTO asset_locator.revisions(organization_id,site_id,scene_id,revision,snapshot) VALUES($1,$2,$3,$4,$5::jsonb)', [...this.scope, scene.id, scene.revision, JSON.stringify(revision)]);
    await this.tx.query('UPDATE asset_locator.placements SET current=false WHERE organization_id=$1 AND site_id=$2 AND scene_id=$3 AND current', [...this.scope, scene.id]);
    for (const component of scene.content.components.filter(c => c.assetId))
      await this.tx.query('INSERT INTO asset_locator.placements(organization_id,site_id,scene_id,revision,component_id,asset_id,current) VALUES($1,$2,$3,$4,$5,$6,true)', [...this.scope, scene.id, scene.revision, component.id, component.assetId]);
    await this.lookups.audit?.(this.tx,{subjectType:"locator-scene",id:scene.id,action:scene.revision===1?"created":"changed",revision:scene.revision,beforeRevision:prior?.revision??0,state:scene.content.calibration,beforeState:prior?.content.calibration??"",occurredAt:revision.at});
  }
  async history(id: string, before: number): Promise<Revision[]> { const result = await this.tx.query('SELECT snapshot FROM asset_locator.revisions WHERE organization_id=$1 AND site_id=$2 AND scene_id=$3 AND revision<$4 ORDER BY revision DESC LIMIT 31', [...this.scope, id, before]); return result.rows.map(r => r.snapshot as Revision); }
  asset(id: string) { return this.lookups.asset(this.tx, id); }
  get classifyAsset() {
    const classify = this.lookups.classifyAsset;
    return classify ? async (id: string, classification: string, replace: boolean) => {
      if (!this.canManage) throw new LocatorError('locator_denied');
      await classify(this.tx, id, classification, replace);
    } : undefined;
  }
  registerAsset(request: unknown) {
    if (!this.canManage || !this.lookups.registerAsset) throw new LocatorError('locator_denied');
    return this.lookups.registerAsset(this.tx, request);
  }
  assets(search: string) { return this.lookups.assets(this.tx, search); }
  problems(ids: string[]) { return this.lookups.problems(this.tx, ids); }
  equipment(input: EquipmentLocationRequest) {
    if (!this.lookups.equipment) throw new LocatorError('locator_reference_unavailable');
    return this.lookups.equipment(this.tx, input);
  }
}
