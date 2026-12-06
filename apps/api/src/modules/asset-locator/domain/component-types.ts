import { componentKinds, exact, identifier, LocatorError, text, type ComponentKind } from './locator';

export const componentTypeLimit = 500;
export interface ComponentTypeDefinition {
  code: string;
  name: string;
  nameDe: string;
  kind: ComponentKind;
  source: string;
  sourcePage: number | null;
}
export interface ComponentType extends ComponentTypeDefinition { id: string; revision: number }
export interface SaveComponentType extends ComponentTypeDefinition { id: string; expectedRevision: number }

export function validTypeDefinition(value: unknown): ComponentTypeDefinition {
  exact(value, ['code', 'name', 'nameDe', 'kind', 'source', 'sourcePage']);
  const rawCode = text(value.code, 40, true), code = rawCode.trim();
  // Source codes are case-sensitive: two source entries can differ only in case.
  if (/[\r\n\t]/.test(value.code as string) || !/^[A-Za-z0-9][A-Za-z0-9 ._+/-]*$/.test(code) || !componentKinds.includes(value.kind as ComponentKind) ||
    (value.sourcePage !== null && (!Number.isSafeInteger(value.sourcePage) || (value.sourcePage as number) < 1 || (value.sourcePage as number) > 10000)))
    throw new LocatorError('invalid_locator');
  return { code, name: text(value.name, 160, true).trim(), nameDe: text(value.nameDe, 160).trim(),
    kind: value.kind as ComponentKind, source: text(value.source, 160).trim(), sourcePage: value.sourcePage as number | null };
}
export function validSaveType(value: unknown): SaveComponentType {
  exact(value, ['id', 'expectedRevision', 'code', 'name', 'nameDe', 'kind', 'source', 'sourcePage']);
  const { id, expectedRevision, ...definition } = value;
  if (!Number.isSafeInteger(expectedRevision) || (expectedRevision as number) < 0 || (!id && expectedRevision !== 0)) throw new LocatorError('invalid_locator');
  return { ...validTypeDefinition(definition), id: identifier(id), expectedRevision: expectedRevision as number };
}
