export const componentKinds = ['conveyor', 'belt-junction', 'multi-belt', 'tapered-roller-curve', 'roller-conveyor', 'roller-curve', 'roller-s-curve', 'curve', 's-curve', 'junction', 'lift', 'motor', 'photoelectric-sensor', 'sensor', 'scanner', 'scale', 'cabinet', 'equipment'] as const;
export type ComponentKind = typeof componentKinds[number];
export type RollerKind = 'roller-conveyor' | 'roller-curve' | 'roller-s-curve';
export function isRollerKind(kind: ComponentKind): kind is RollerKind { return kind === 'roller-conveyor' || kind === 'roller-curve' || kind === 'roller-s-curve'; }
export function isTransportKind(kind: ComponentKind): boolean { return isRollerKind(kind) || kind === 'tapered-roller-curve' || kind === 'belt-junction' || kind === 'conveyor' || kind === 'multi-belt' || kind === 'curve' || kind === 's-curve'; }
export const rollerGroupLimits = { groups: 32, rollersPerGroup: 64, totalRollers: 256 } as const;
export interface RollerGroup { rollerCount: number; motorRoller: number | null }
export interface ScaleEstimate { referenceWidthMeters: number; referenceComponentId: string }
export interface TemplateDefaults {
  conveyorLengthMeters: number;
  conveyorWidthMeters: number;
  conveyorBodyHeightMeters: number;
  conveyorSurfaceHeightMeters: number;
  rollerDiameterMeters: number;
  rollerLengthMeters: number;
}
export interface RollerDimensions { diameter: number; length: number }
export interface Component {
  circularCurve?: CircularCurve;
  transportProfile?: TransportProfile;
  rollerCount?: number;
  junctionLayout?: { count: number; angle: number; side: 'left' | 'right' };
  beltLayout?: BeltLayout;
  componentTypeId?: string;
  rollerDimensions?: RollerDimensions;
  rollerGroups?: RollerGroup[];
  id: string;
  kind: ComponentKind;
  label: string;
  x: number;
  y: number;
  elevation: number | null;
  rotation: number;
  width: number;
  depth: number;
  height: number;
  assetId: string;
  verification: 'provisional' | 'surveyed';
  note: string;
}
/** All lengths use normalized scene-width units; radius ends at the outer roller tip. */
export interface CircularCurve { angle: number; outerRadius: number; rollerLength: number; rollerDiameter: number }
export interface TransportProfile { startHeight: number; endHeight: number; legCount: number }
export interface Content {
  widthMeters?: number | null;
  scaleEstimate?: ScaleEstimate | null;
  name: string;
  group: string;
  locationId: string;
  referenceId: string;
  description: string;
  calibration: 'pending' | 'surveyed';
  surveyNote: string;
  components: Component[];
}
export interface BeltLayout { count: number; width: number }
export interface Scene {
  id: string;
  revision: number;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  content: Content;
}
export interface Reference {
  id: string;
  name: string;
  group: string;
  sourcePath: string;
  sha256: string;
  width: number;
  height: number;
  bytes: number;
  importedAt: string;
  kind: 'schematic' | 'legend';
}
export type ReferenceDimensions = Pick<Reference, 'id' | 'width' | 'height'>;
export interface Asset {
  id: string;
  code: string;
  name: string;
  locationId: string;
  status: string;
}
export interface Problem {
  assetId: string;
  kind: 'handover' | 'maintenance';
  id: string;
  title: string;
  status: string;
  recordedAt: string;
}
export interface Problems {
  items: Problem[];
  coverage: {
    kind: 'handover' | 'maintenance';
    status: 'available' | 'not-authorized' | 'unavailable';
  }[];
}
export interface Context {
  componentTypes?: ComponentType[];
  canUploadReference?: boolean;
  templateDefaults?: TemplateDefaults;
  assumedConveyorWidthMeters?: number;
  canManage: boolean;
  references: Reference[];
  referenceDimensions: ReferenceDimensions[];
  locations: {
    id: string;
    label: string;
    parentId: string;
  }[];
  componentCatalog: {
    kind: ComponentKind;
    width: number;
    depth: number;
    height: number;
  }[];
  coordinateSystem: string;
  globalCalibration: 'pending';
}
export interface Detail {
  scene: Scene;
  assets: Asset[];
  problems: Problems;
}
export interface ComponentTypeDefinition {
  code: string; name: string; nameDe: string; kind: ComponentKind; source: string; sourcePage: number | null;
}
export interface ComponentType extends ComponentTypeDefinition { id: string; revision: number }
export interface SaveComponentType extends ComponentTypeDefinition { id: string; expectedRevision: number }
export interface Save {
  registrations?: { componentId: string; request: unknown }[];
  referenceChange?: { fromReferenceId: string; keepComponents: boolean };
  id: string;
  expectedRevision: number;
  note: string;
  content: Content;
}
export interface Placement {
  sceneId: string;
  sceneName: string;
  componentId: string;
  label: string;
  verification: 'provisional' | 'surveyed';
}
export interface EquipmentLocationRequest { sector: string; area: string; codes: string[] }
export interface EquipmentLocations {
  equipment: {
    code: string;
    state: 'mapped' | 'unmapped' | 'ambiguous' | 'pending' | 'rejected';
    assetId: string;
    placements: Placement[];
  }[];
  scenes: Scene[];
  referenceDimensions: ReferenceDimensions[];
}
export interface EquipmentMeasure { code: string; frequency: number; seconds: number }
export interface SearchResults {
  results: {
    asset: Asset;
    placements: Placement[];
  }[];
  problems: Problems;
  total: number;
  limit: number;
}
export interface History {
  revisions: {
    scene: Scene;
    actorId: string;
    note: string;
    at: string;
  }[];
  nextBefore: number;
}
export interface ModelPreview {
  referenceId: string;
  referenceName: string;
  sceneId: string;
  expectedRevision: number;
  status: 'ready' | 'current' | 'manual-edits-preserved' | 'not-initialized' | 'manual-review-required';
  componentCount: number;
  motors: number;
  photoelectricSensors: number;
  conveyors: number;
}
export interface ModelResult {
  sceneId: string;
  revision: number;
  status: ModelPreview['status'] | 'applied';
}
export interface Classification {
  assetId: string;
  coverage: 'available' | 'unmapped' | 'limited';
  totalSources: number;
  suggestedKind: '' | 'photoelectric-sensor';
  matchedMessages: number;
  sources: {
    sourceId: string; area: string; code: string; origin: 'reviewed-mapping' | 'exact-alias';
    mappingId: string; mappingRevision: number; total: number;
    evidence: { importId: string; sourceRecordNumber: number; reportingDate: string; message: string }[];
  }[];
}
export function emptyContent(): Content { return { name: 'New scene', group: '', locationId: '', referenceId: '', description: '', calibration: 'pending', surveyNote: '', components: [] }; }
/** Duplication creates a new provisional identity and does not duplicate a physical asset link. */
export function duplicateComponent(component: Component, id: string): Component { return { ...component, id, label: component.label + ' copy', x: Math.min(1, component.x + 0.04), y: Math.min(1, component.y + 0.04), assetId: '', elevation: null, verification: 'provisional', note: '' }; }
export function moveComponent(component: Component, dx: number, dy: number): Component { return { ...component, x: Math.max(0, Math.min(1, component.x + dx)), y: Math.max(0, Math.min(1, component.y + dy)), verification: 'provisional' }; }
