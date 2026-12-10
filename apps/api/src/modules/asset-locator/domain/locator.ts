export class LocatorError extends Error {
  constructor(readonly code: 'invalid_locator' | 'locator_denied' | 'locator_missing' | 'locator_conflict' | 'locator_asset_already_placed' | 'locator_capacity' | 'locator_reference_unavailable') { super(code); }
}
export const locatorLimits = { scenes: 250, sceneBytes: 1048576, siteSceneBytes: 16777216 } as const;
export const componentKinds = ['conveyor', 'belt-junction', 'multi-belt', 'tapered-roller-curve', 'roller-conveyor', 'roller-curve', 'roller-s-curve', 'curve', 's-curve', 'junction', 'lift', 'motor', 'photoelectric-sensor', 'sensor', 'scanner', 'scale', 'cabinet', 'equipment'] as const;
export type ComponentKind = typeof componentKinds[number];
export type RollerKind = 'roller-conveyor' | 'roller-curve' | 'roller-s-curve';
export function isRollerKind(kind: ComponentKind): kind is RollerKind { return kind === 'roller-conveyor' || kind === 'roller-curve' || kind === 'roller-s-curve'; }
export function isTransportKind(kind: ComponentKind): boolean { return isRollerKind(kind) || ['conveyor', 'multi-belt', 'belt-junction', 'curve', 's-curve', 'tapered-roller-curve'].includes(kind); }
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
  circularCurve?: { angle: number; outerRadius: number; rollerLength: number; rollerDiameter: number };
  transportProfile?: { startHeight: number; endHeight: number; legCount: number };
  rollerCount?: number;
  junctionLayout?: { count: number; angle: number; side: 'left' | 'right' };
  beltLayout?: { count: number; width: number };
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
export interface SceneContent {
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
export interface Scene {
  id: string;
  revision: number;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  content: SceneContent;
}
export interface Revision {
  scene: Scene;
  actorId: string;
  note: string;
  at: string;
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
export interface SaveScene {
  registrations?: { componentId: string; request: unknown }[];
  referenceChange?: { fromReferenceId: string; keepComponents: boolean };
  id: string;
  expectedRevision: number;
  note: string;
  content: SceneContent;
}
export function exact(value: unknown, keys: readonly string[]): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== keys.length || Object.keys(value).some(k => !keys.includes(k)))
    throw new LocatorError('invalid_locator');
}
export function text(value: unknown, max: number, required = false): string {
  if (typeof value !== 'string' || value.length > max || /[\u0000-\u0008\u000b-\u001f\u007f]/.test(value) || (required && !value.trim()))
    throw new LocatorError('invalid_locator');
  return value.trim();
}
export function identifier(value: unknown, required = false): string {
  const result = text(value, 100, required);
  if (result && !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(result))
    throw new LocatorError('invalid_locator');
  return result;
}
function bounded(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max)
    throw new LocatorError('invalid_locator');
  return value;
}
export function validComponent(value: unknown): Component {
  const hasCircular = !!value && typeof value === 'object' && Object.hasOwn(value, 'circularCurve');
  const hasTransport = !!value && typeof value === 'object' && Object.hasOwn(value, 'transportProfile');
  const hasJunction = !!value && typeof value === 'object' && Object.hasOwn(value, 'junctionLayout');
  const hasCount = !!value && typeof value === 'object' && Object.hasOwn(value, 'rollerCount');
  const hasBelts = !!value && typeof value === 'object' && Object.hasOwn(value, 'beltLayout');
  const hasType = !!value && typeof value === 'object' && Object.hasOwn(value, 'componentTypeId');
  const hasGroups = !!value && typeof value === 'object' && Object.hasOwn(value, 'rollerGroups');
  const hasDimensions = !!value && typeof value === 'object' && Object.hasOwn(value, 'rollerDimensions');
  exact(value, ['id', 'kind', 'label', 'x', 'y', 'elevation', 'rotation', 'width', 'depth', 'height', 'assetId', 'verification', 'note', ...(hasCircular ? ['circularCurve'] : []), ...(hasTransport ? ['transportProfile'] : []), ...(hasJunction ? ['junctionLayout'] : []), ...(hasCount ? ['rollerCount'] : []), ...(hasGroups ? ['rollerGroups'] : []), ...(hasDimensions ? ['rollerDimensions'] : []), ...(hasType ? ['componentTypeId'] : []), ...(hasBelts ? ['beltLayout'] : [])]);
  if (!componentKinds.includes(value.kind as ComponentKind) || !['provisional', 'surveyed'].includes(value.verification as string))
    throw new LocatorError('invalid_locator');
  const result: Component = { id: identifier(value.id, true), kind: value.kind as ComponentKind, label: text(value.label, 160, true), x: bounded(value.x, 0, 1), y: bounded(value.y, 0, 1), elevation: value.elevation === null ? null : bounded(value.elevation, -1, 1), rotation: bounded(value.rotation, -360, 360), width: bounded(value.width, 0.001, 1), depth: bounded(value.depth, 0.001, 1), height: bounded(value.height, 0.001, 1), assetId: identifier(value.assetId), verification: value.verification as Component['verification'], note: text(value.note, 2000) };
  if (hasCircular) {
    if (result.kind !== 'roller-curve' || hasDimensions) throw new LocatorError('invalid_locator');
    exact(value.circularCurve, ['angle', 'outerRadius', 'rollerLength', 'rollerDiameter']);
    const profile = value.circularCurve;
    result.circularCurve = { angle: bounded(profile.angle, 1, 360), outerRadius: bounded(profile.outerRadius, .000001, .5),
      rollerLength: bounded(profile.rollerLength, .000001, .5), rollerDiameter: bounded(profile.rollerDiameter, .000001, result.height * .3) };
    if (result.circularCurve.rollerLength >= result.circularCurve.outerRadius) throw new LocatorError('invalid_locator');
  }
  if (hasTransport) {
    if (!isTransportKind(result.kind)) throw new LocatorError('invalid_locator');
    exact(value.transportProfile, ['startHeight', 'endHeight', 'legCount']);
    const profile = value.transportProfile;
    if (!Number.isSafeInteger(profile.legCount)) throw new LocatorError('invalid_locator');
    result.transportProfile = {
      startHeight: bounded(profile.startHeight, result.height, 1),
      endHeight: bounded(profile.endHeight, result.height, 1),
      legCount: bounded(profile.legCount, 0, 64),
    };
  }
  if (hasType) result.componentTypeId = identifier(value.componentTypeId);
  if (hasCount) {
    if (result.kind !== 'tapered-roller-curve' || !Number.isSafeInteger(value.rollerCount)) throw new LocatorError('invalid_locator');
    result.rollerCount = bounded(value.rollerCount, 1, 256);
  }
  if (hasJunction) {
    exact(value.junctionLayout, ['count', 'angle', 'side']);
    const layout = value.junctionLayout;
    if (result.kind !== 'belt-junction' || !Number.isSafeInteger(layout.count) ||
        (layout.count as number) < 1 || (layout.count as number) > 32 || (typeof layout.angle !== 'number' || !Number.isFinite(layout.angle) || layout.angle < 20 || layout.angle > 70) || !['left', 'right'].includes(layout.side as string))
      throw new LocatorError('invalid_locator');
    result.junctionLayout = { count: layout.count as number, angle: layout.angle as number, side: layout.side as 'left' | 'right' };
  }
  if (hasBelts) {
    exact(value.beltLayout, ['count', 'width']);
    if (result.kind !== 'multi-belt' || !Number.isSafeInteger(value.beltLayout.count) || (value.beltLayout.count as number) < 1 || (value.beltLayout.count as number) > 32) throw new LocatorError('invalid_locator');
    result.beltLayout = { count: value.beltLayout.count as number, width: bounded(value.beltLayout.width, .000001, 1) };
    if (result.beltLayout.width * result.beltLayout.count > result.depth + 1e-12) throw new LocatorError('invalid_locator');
  }
  if (hasDimensions) {
    if (!isRollerKind(result.kind)) throw new LocatorError('invalid_locator');
    exact(value.rollerDimensions, ['diameter', 'length']);
    result.rollerDimensions = { diameter: bounded(value.rollerDimensions.diameter, .000001, result.height), length: bounded(value.rollerDimensions.length, .000001, 1) };
    const band = result.kind === 'roller-conveyor' ? result.depth : undefined;
    if (band !== undefined && result.rollerDimensions.length > band) throw new LocatorError('invalid_locator');
  }
  if (hasGroups) {
    if (!isRollerKind(result.kind) || !Array.isArray(value.rollerGroups) || value.rollerGroups.length > rollerGroupLimits.groups)
      throw new LocatorError('invalid_locator');
    result.rollerGroups = value.rollerGroups.map(group => {
      exact(group, ['rollerCount', 'motorRoller']);
      const rollerCount = bounded(group.rollerCount, 1, rollerGroupLimits.rollersPerGroup);
      const motorRoller = group.motorRoller === null ? null : bounded(group.motorRoller, 1, rollerCount);
      if (!Number.isSafeInteger(rollerCount) || (motorRoller !== null && !Number.isSafeInteger(motorRoller)))
        throw new LocatorError('invalid_locator');
      return { rollerCount, motorRoller };
    });
    if (result.rollerGroups.reduce((sum, group) => sum + group.rollerCount, 0) > rollerGroupLimits.totalRollers)
      throw new LocatorError('invalid_locator');
  }
  if (result.circularCurve) {
    const count = result.rollerGroups?.reduce((sum, group) => sum + group.rollerCount, 0) ?? 0;
    const minimum = result.circularCurve.angle === 360 ? 3 : Math.max(1, Math.ceil(result.circularCurve.angle / 180));
    if (count && count < minimum) throw new LocatorError('invalid_locator');
  }
  if (result.verification === 'surveyed' && (!result.note || result.elevation === null || !result.assetId))
    throw new LocatorError('invalid_locator');
  return result;
}
export function validTemplateDefaults(value: unknown): TemplateDefaults {
  exact(value, ['conveyorLengthMeters', 'conveyorWidthMeters', 'conveyorBodyHeightMeters', 'conveyorSurfaceHeightMeters', 'rollerDiameterMeters', 'rollerLengthMeters']);
  const result = {
    conveyorLengthMeters: bounded(value.conveyorLengthMeters, .1, 20),
    conveyorWidthMeters: bounded(value.conveyorWidthMeters, .05, 5),
    conveyorBodyHeightMeters: bounded(value.conveyorBodyHeightMeters, .01, 2),
    conveyorSurfaceHeightMeters: bounded(value.conveyorSurfaceHeightMeters, .05, 5),
    rollerDiameterMeters: bounded(value.rollerDiameterMeters, .005, .5),
    rollerLengthMeters: bounded(value.rollerLengthMeters, .05, 5),
  };
  if (result.rollerLengthMeters > result.conveyorWidthMeters || Math.max(result.conveyorBodyHeightMeters, result.rollerDiameterMeters) > result.conveyorSurfaceHeightMeters) throw new LocatorError('invalid_locator');
  return result;
}
export function validContent(value: unknown): SceneContent {
  const hasScale = !!value && typeof value === 'object' && Object.hasOwn(value, 'widthMeters');
  const hasEstimate = !!value && typeof value === 'object' && Object.hasOwn(value, 'scaleEstimate');
  exact(value, ['name', 'group', 'locationId', 'referenceId', 'description', 'calibration', 'surveyNote', 'components', ...(hasScale ? ['widthMeters'] : []), ...(hasEstimate ? ['scaleEstimate'] : [])]);
  if (!Array.isArray(value.components) || value.components.length > 1000 || !['pending', 'surveyed'].includes(value.calibration as string))
    throw new LocatorError('invalid_locator');
  const result: SceneContent = { name: text(value.name, 160, true), group: text(value.group, 160), locationId: identifier(value.locationId), referenceId: identifier(value.referenceId), description: text(value.description, 4000), calibration: value.calibration as SceneContent['calibration'], surveyNote: text(value.surveyNote, 2000), components: value.components.map(validComponent) };
  if (hasScale) result.widthMeters = value.widthMeters === null ? null : bounded(value.widthMeters, 0.1, 10000);
  if (hasEstimate) {
    if (value.scaleEstimate === null) result.scaleEstimate = null;
    else {
      exact(value.scaleEstimate, ['referenceWidthMeters', 'referenceComponentId']);
      result.scaleEstimate = { referenceWidthMeters: bounded(value.scaleEstimate.referenceWidthMeters, .01, 10), referenceComponentId: identifier(value.scaleEstimate.referenceComponentId, true) };
    }
  }
  if (new Set(result.components.map(c => c.id)).size !== result.components.length || (result.calibration === 'surveyed' && !result.surveyNote))
    throw new LocatorError('invalid_locator');
  return result;
}
export const componentCatalog = componentKinds.map(kind => {
  const straight = kind === 'conveyor' || kind === 'multi-belt' || kind === 'roller-conveyor';
  const compactFootprint = kind === 'belt-junction' || kind === 'tapered-roller-curve' || kind === 'curve' || kind === 's-curve' || kind === 'roller-curve' || kind === 'roller-s-curve';
  return { kind, width: straight ? .25 : compactFootprint ? .12 : kind === 'motor' ? .025 : kind === 'photoelectric-sensor' ? .035 : .04,
    depth: straight ? .035 : compactFootprint ? .12 : kind === 'motor' ? .025 : kind === 'photoelectric-sensor' ? .008 : .04,
    height: kind === 'lift' ? .24 : kind === 'cabinet' ? .09 : kind === 'motor' ? .04 : .025 };
});
export function demonstration(): SceneContent {
  const make = (id: string, kind: ComponentKind, label: string, x: number, y: number, rotation = 0): Component => ({ id, kind, label, x, y, rotation, elevation: null, width: kind === 'conveyor' ? 0.34 : kind === 'curve' ? 0.13 : 0.035, depth: kind === 'conveyor' ? 0.045 : kind === 'curve' ? 0.13 : 0.035, height: kind === 'lift' ? 0.2 : 0.035, assetId: '', verification: 'provisional', note: 'Synthetic reusable component example; no plant identity or position.' });
  return { name: 'Component demonstration', group: 'Examples', locationId: '', referenceId: '', description: 'Synthetic scene demonstrating reusable geometry. It does not represent the plant.', calibration: 'pending', surveyNote: '', components: [make('example-belt-1', 'conveyor', 'Example conveyor', 0.35, 0.4), make('example-bend', 'curve', 'Example curve', 0.58, 0.42), make('example-belt-2', 'conveyor', 'Example outgoing conveyor', 0.6, 0.65, 90), make('example-sensor', 'sensor', 'Example sensor', 0.35, 0.45), make('example-scanner', 'scanner', 'Example scanner', 0.6, 0.58), make('example-lift', 'lift', 'Example lift', 0.78, 0.65)] };
}
