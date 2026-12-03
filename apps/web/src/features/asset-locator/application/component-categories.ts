import { componentKinds, type ComponentKind } from '../domain/models';
import { componentTaxonomy, templateDefinition, templatesInFamily, type ComponentTaxonomy } from '../domain/component-catalog';

export function kindForFamily(kind: ComponentKind, familyId: string, allowed: readonly ComponentKind[] = componentKinds, catalog: ComponentTaxonomy = componentTaxonomy): ComponentKind {
  const options = templatesInFamily(familyId, catalog, allowed), current = templateDefinition(kind, catalog);
  const defaultKind = catalog.categories.find(category => category.id === familyId)?.defaultKind;
  const template = options.find(option => option.variant === current.variant) ?? options.find(option => option.kind === defaultKind) ?? options[0];
  if (!template) throw new RangeError('The component family has no available templates.');
  return template.kind;
}
export function toggleFamily(kinds: readonly ComponentKind[], family: readonly ComponentKind[], enabled: boolean): ComponentKind[] {
  return enabled ? [...new Set([...kinds, ...family])] : kinds.filter(kind => !family.includes(kind));
}
export function familySelection(kinds: readonly ComponentKind[], family: readonly ComponentKind[]) {
  const selected = family.filter(kind => kinds.includes(kind)).length;
  return { checked: family.length > 0 && selected === family.length, mixed: selected > 0 && selected < family.length };
}
