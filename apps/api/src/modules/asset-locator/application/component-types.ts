import { LocatorError } from '../domain/locator';
import { componentTypeLimit, validSaveType, validTypeDefinition, type ComponentType, type ComponentTypeDefinition } from '../domain/component-types';

export interface ComponentTypeStore {
  componentTypes(): Promise<ComponentType[]>;
  saveComponentType(value: ComponentType, beforeRevision: number, at: string): Promise<void>;
}
export async function saveType(store: ComponentTypeStore, input: unknown, ids: () => string, at: string): Promise<ComponentType> {
  const { id, expectedRevision, ...definition } = validSaveType(input), types = await store.componentTypes();
  const previous = types.find(type => type.id === id);
  if (id && !previous) throw new LocatorError('locator_missing');
  if ((previous?.revision ?? 0) !== expectedRevision || types.some(type => type.id !== id && type.code === definition.code)) throw new LocatorError('locator_conflict');
  if (!previous && types.length >= componentTypeLimit) throw new LocatorError('locator_capacity');
  const value = { ...definition, id: id || ids(), revision: expectedRevision + 1 };
  await store.saveComponentType(value, expectedRevision, at);
  return value;
}
/** An import is atomic and idempotent; existing definitions are never overwritten. */
export async function importTypes(store: ComponentTypeStore, input: unknown, ids: () => string, at: string): Promise<ComponentType[]> {
  if (!Array.isArray(input) || !input.length || input.length > componentTypeLimit) throw new LocatorError('invalid_locator');
  const definitions = input.map(validTypeDefinition), types = await store.componentTypes(), added: ComponentType[] = [];
  const codes = new Set<string>();
  for (const definition of definitions) {
    if (codes.has(definition.code)) throw new LocatorError('invalid_locator');
    codes.add(definition.code);
    const previous = types.find(type => type.code === definition.code);
    if (previous) {
      if ((Object.keys(definition) as (keyof ComponentTypeDefinition)[]).some(key => previous[key] !== definition[key])) throw new LocatorError('locator_conflict');
    } else added.push({ ...definition, id: ids(), revision: 1 });
  }
  if (types.length + added.length > componentTypeLimit) throw new LocatorError('locator_capacity');
  for (const type of added) await store.saveComponentType(type, 0, at);
  return [...types, ...added].sort((a, b) => a.code < b.code ? -1 : a.code > b.code ? 1 : 0);
}
