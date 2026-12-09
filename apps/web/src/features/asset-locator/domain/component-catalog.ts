import { componentKinds, type ComponentKind } from './models';

export interface ComponentCategory { id: string; parentId: string; label: string; defaultKind?: ComponentKind }
export interface ComponentTemplate { kind: ComponentKind; familyId: string; label: string; variant: string }
export interface ComponentTaxonomy { categories: readonly ComponentCategory[]; templates: readonly ComponentTemplate[] }

const categories: ComponentCategory[] = [
  { id: 'transport', parentId: '', label: 'Transport equipment' },
  { id: 'belts', parentId: 'transport', label: 'Belt conveyors', defaultKind: 'conveyor' },
  { id: 'rollers', parentId: 'transport', label: 'Motorized rollers', defaultKind: 'roller-conveyor' },
  { id: 'transfers', parentId: 'transport', label: 'Transfers and lifts', defaultKind: 'junction' },
  { id: 'devices', parentId: '', label: 'Devices' },
  { id: 'motors', parentId: 'devices', label: 'Motors', defaultKind: 'motor' },
  { id: 'sensors', parentId: 'devices', label: 'Sensors', defaultKind: 'sensor' },
  { id: 'weighing', parentId: 'devices', label: 'Weighing', defaultKind: 'scale' },
  { id: 'cabinets', parentId: 'devices', label: 'Electrical cabinets', defaultKind: 'cabinet' },
  { id: 'other-equipment', parentId: 'devices', label: 'Other equipment', defaultKind: 'equipment' },
];
const definitions: Record<ComponentKind, Omit<ComponentTemplate, 'kind'>> = {
  'tapered-roller-curve': { familyId: 'rollers', label: 'Belt-driven tapered roller curve', variant: 'Tapered rollers (45°)' },
  conveyor: { familyId: 'belts', label: 'conveyor', variant: 'Straight' },
  'belt-junction': { familyId: 'belts', label: 'Belt junction', variant: 'Contiguous belts with oblique tip' },
  'multi-belt': { familyId: 'belts', label: 'Multi-belt conveyor', variant: 'Multiple belts' },
  curve: { familyId: 'belts', label: 'curve', variant: 'Curve' },
  's-curve': { familyId: 'belts', label: 's-curve', variant: 'S-curve' },
  'roller-conveyor': { familyId: 'rollers', label: 'Motorized roller conveyor', variant: 'Straight' },
  'roller-curve': { familyId: 'rollers', label: 'Motorized roller curve', variant: 'Curve' },
  'roller-s-curve': { familyId: 'rollers', label: 'Motorized roller S-curve', variant: 'S-curve' },
  junction: { familyId: 'transfers', label: 'junction', variant: 'Junction' },
  lift: { familyId: 'transfers', label: 'lift', variant: 'Lift' },
  motor: { familyId: 'motors', label: 'motor', variant: 'External motor' },
  'photoelectric-sensor': { familyId: 'sensors', label: 'Photoelectric sensor', variant: 'Photoelectric sensor' },
  sensor: { familyId: 'sensors', label: 'sensor', variant: 'General sensor' },
  scanner: { familyId: 'sensors', label: 'scanner', variant: 'Scanner' },
  scale: { familyId: 'weighing', label: 'scale', variant: 'Scale' },
  cabinet: { familyId: 'cabinets', label: 'cabinet', variant: 'Cabinet' },
  equipment: { familyId: 'other-equipment', label: 'Generic equipment', variant: 'Schematic block' },
};
export const componentTaxonomy: ComponentTaxonomy = { categories, templates: componentKinds.map(kind => ({ kind, ...definitions[kind] })) };

/** Paths support additional nesting without hard-coded category levels in controls. */
export function categoryPath(id: string, catalog = componentTaxonomy): ComponentCategory[] {
  const path: ComponentCategory[] = [], visited = new Set<string>();
  while (id) {
    const category = catalog.categories.find(value => value.id === id);
    if (!category || visited.has(id)) throw new RangeError('The component category hierarchy is invalid.');
    visited.add(id); path.unshift(category); id = category.parentId;
  }
  return path;
}
export function templateDefinition(kind: ComponentKind, catalog = componentTaxonomy): ComponentTemplate {
  const template = catalog.templates.find(value => value.kind === kind);
  if (!template) throw new RangeError('The component template is unavailable.');
  return template;
}
export function templatesInFamily(id: string, catalog = componentTaxonomy, allowed: readonly ComponentKind[] = componentKinds): ComponentTemplate[] {
  return catalog.templates.filter(template => template.familyId === id && allowed.includes(template.kind));
}
export function componentFamilies(catalog = componentTaxonomy, allowed: readonly ComponentKind[] = componentKinds): ComponentCategory[] {
  return catalog.categories.filter(category => templatesInFamily(category.id, catalog, allowed).length > 0);
}
