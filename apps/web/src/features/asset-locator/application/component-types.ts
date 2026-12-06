import type { Component, ComponentType } from '../domain/models';
import { changeComponentKind } from './roller-groups';

export function matchingTypes(types: readonly ComponentType[], search: string): ComponentType[] {
  const term = search.trim().toLocaleLowerCase();
  return types.filter(type => [type.code, type.name, type.nameDe].some(value => value.toLocaleLowerCase().includes(term)))
    .sort((a, b) => a.code < b.code ? -1 : a.code > b.code ? 1 : 0);
}
/** Identity comes from the catalog; schematic dimensions and asset links stay editable. */
export function withComponentType(component: Component, type: ComponentType | undefined): Component {
  if (!type) return { ...component, componentTypeId: '', verification: 'provisional' };
  return { ...changeComponentKind(component, type.kind), componentTypeId: type.id,
    label: `${type.code} — ${type.name}`.slice(0, 160), verification: 'provisional' };
}
