import type { Asset, Context, Detail, Save, Scene, SearchResults, History, Component, ComponentKind, ModelPreview, ModelResult, Classification, Reference } from '../domain/models';
import { isRollerKind } from '../domain/models';
import { withTemplateDimensions } from './template-dimensions';
import type { MetricScale } from '../domain/measurements';
import type { TemplateDefaults } from '../domain/models';
import type { EquipmentLocationRequest, EquipmentLocations } from '../domain/models';
import type { ComponentType, ComponentTypeDefinition, SaveComponentType } from '../domain/models';
import { defaultBeltLayout } from '../domain/multi-belt';
import { configureCircularCurve } from './circular-curve';
import { defaultJunctionLayout } from '../domain/belt-junction';
import type { ReportedEquipment } from './asset-link-options';
/** Assets owns registration; the host supplies its authorized application adapter. */
export type RegisterAsset = (input: { key: string; code: string; type: string; locationId: string; source?: ReportedEquipment; assetId?: string }) => Promise<{ asset: Asset; request?: unknown }>;
export interface Gateway {
  componentTypes?(): Promise<{ types: ComponentType[] }>;
  saveComponentType?(input: SaveComponentType): Promise<ComponentType>;
  importComponentTypes?(types: ComponentTypeDefinition[]): Promise<{ types: ComponentType[] }>;
  locateEquipment?(input: EquipmentLocationRequest): Promise<EquipmentLocations>;
  uploadReference?(input: { name: string; group: string; bytes: Uint8Array }): Promise<Reference>;
  context(): Promise<Context>;
  query(input: {
    search: string;
    group: string;
  }): Promise<{
    scenes: Scene[];
    total: number;
  }>;
  detail(id: string): Promise<Detail>;
  save(input: Save): Promise<Scene>;
  history(id: string, before?: number): Promise<History>;
  search(input: {
    search: string;
    unplacedOnly: boolean;
  }): Promise<SearchResults>;
  bootstrap(): Promise<{
    created: number;
    referenceCount: number;
  }>;
  classification(assetId: string): Promise<Classification>;
  locate(assetId: string): Promise<SearchResults>;
  modelPreview(): Promise<{ models: ModelPreview[] }>;
  applyModel(input: { id: string; expectedRevision: number }): Promise<ModelResult>;
}
export class LocatorApplication {
  constructor(private readonly gateway: Gateway, private readonly ids: () => string) { }
  context() { return this.gateway.context(); }
  componentTypes() { return this.gateway.componentTypes?.() ?? Promise.reject(new Error('Component catalog is unavailable.')); }
  saveComponentType(input: SaveComponentType) { return this.gateway.saveComponentType?.(input) ?? Promise.reject(new Error('Component catalog is unavailable.')); }
  importComponentTypes(types: ComponentTypeDefinition[]) { return this.gateway.importComponentTypes?.(types) ?? Promise.reject(new Error('Component catalog is unavailable.')); }
  uploadReference(input: { name: string; group: string; bytes: Uint8Array }) {
    if (!this.gateway.uploadReference) throw new Error('Reference image upload is unavailable.');
    return this.gateway.uploadReference(input);
  }
  query(search = '', group = '') { return this.gateway.query({ search, group }); }
  detail(id: string) { return this.gateway.detail(id); }
  save(input: Save) { return this.gateway.save(input); }
  history(id: string, before?: number) { return this.gateway.history(id, before); }
  search(search: string, unplacedOnly = false) { return this.gateway.search({ search, unplacedOnly }); }
  bootstrap() { return this.gateway.bootstrap(); }
  classification(assetId: string) { return this.gateway.classification(assetId); }
  locate(assetId: string) { return this.gateway.locate(assetId); }
  locateEquipment(input: EquipmentLocationRequest) {
    if (!this.gateway.locateEquipment) return Promise.reject(new Error('Equipment location is unavailable.'));
    return this.gateway.locateEquipment(input);
  }
  modelPreview() { return this.gateway.modelPreview(); }
  applyModel(id: string, expectedRevision: number) { return this.gateway.applyModel({ id, expectedRevision }); }
  component(kind: ComponentKind, catalog: Context['componentCatalog'], at?: {
    x: number;
    y: number;
  }, physical?: { defaults?: TemplateDefaults; scale?: MetricScale }): Component { const template = catalog.find(c => c.kind === kind); if (!template)
    throw new Error('Unknown reusable component.');
    const component = withTemplateDimensions({ id: this.ids(), kind, ...(isRollerKind(kind) ? { rollerGroups: [] } : {}), ...(kind === 'tapered-roller-curve' ? { rollerCount: 16 } : {}), label: kind === 'belt-junction' ? 'Belt junction' : kind === 'tapered-roller-curve' ? 'Belt-driven tapered roller curve' : kind === 'multi-belt' ? 'Multi-belt conveyor' : kind === 'roller-conveyor' ? 'Motorized roller conveyor' : kind === 'roller-curve' ? 'Motorized roller curve' : kind === 'roller-s-curve' ? 'Motorized roller S-curve' : kind.charAt(0).toUpperCase() + kind.slice(1), x: at?.x ?? 0.5, y: at?.y ?? 0.5, elevation: null, rotation: 0, width: template.width, depth: template.depth, height: template.height, assetId: '', verification: 'provisional' as const, note: '' }, physical?.defaults, physical?.scale);
    if (kind === 'roller-curve' && physical?.scale) return configureCircularCurve(component, physical.scale);
    if (kind === 'belt-junction') return { ...component, junctionLayout: { ...defaultJunctionLayout } };
    return kind === 'multi-belt' ? { ...component, beltLayout: defaultBeltLayout(component.depth) } : component;
  }
  newId() { return this.ids(); }
}
