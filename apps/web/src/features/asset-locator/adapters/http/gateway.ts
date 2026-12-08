import type { components } from "../../../../contracts/schema";
import { LocatorApplication, type Gateway } from '../../application/locator';
import type { Save } from '../../domain/models';
import type { EquipmentLocationRequest } from '../../domain/models';
import type { SaveComponentType, ComponentTypeDefinition } from '../../domain/models';
type Schema = components["schemas"];
const messages: Record<string, string> = {
  asset_conflict: 'This code is already registered or this asset changed. Search the directory or reload before saving.',
  asset_alias_conflict: 'This source link is already assigned to another asset. Choose its registered identity.',
  invalid_asset: 'Check the equipment code and selected source link before saving the scene.',
  asset_denied: 'Your current profile or grants do not allow asset registration.',
  asset_missing: 'This registered asset is unavailable. Search for the code again.',
  asset_capacity: 'The bounded asset registry capacity has been reached.',
  invalid_locator: 'Check the scene fields, normalized coordinates and explicit asset links.',
  locator_denied: 'Your current profile or grants do not allow Asset Locator access.',
  locator_missing: 'This scene or private reference is unavailable.',
  locator_conflict: 'This scene changed. Reload it before saving your changes.',
  locator_asset_already_placed: 'Each asset can be linked to only one point in this site. Remove its existing link and save that scene before linking it elsewhere.',
  locator_capacity: 'The bounded scene capacity has been reached.',
  locator_reference_unavailable: 'The private reference files are unavailable or failed integrity validation.',
};
const catalogMessages: Record<string, string> = { ...messages,
  invalid_locator: 'Check the component abbreviation, names, geometry and source page.',
  locator_conflict: 'This component code already exists or its definition changed. Reload the catalog before editing.',
  locator_capacity: 'The component catalog is limited to 500 types.',
};
async function request<T>(path: string, body: unknown, errors = messages): Promise<T> { const response = await fetch('/api/v1/locator/' + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-IOP-Demo': '1' }, body: JSON.stringify(body) }); const data = await response.json(); if (!response.ok)
  throw new Error(errors[data.code] ?? 'Asset Locator is unavailable. Sign in again or retry.'); return data; }
export class HttpLocatorGateway implements Gateway {
  componentTypes() { return request<Schema['LocatorComponentTypesDto']>('component-types', {}); }
  saveComponentType(input: SaveComponentType) { return request<Schema['LocatorComponentTypeDto']>('save-component-type', input, catalogMessages); }
  importComponentTypes(types: ComponentTypeDefinition[]) { return request<Schema['LocatorComponentTypesDto']>('import-component-types', { types }, catalogMessages); }
  locateEquipment(input: EquipmentLocationRequest) { return request<Schema['LocatorEquipmentResultDto']>('locate-equipment', input); }
  async uploadReference(input: { name: string; group: string; bytes: Uint8Array }) {
    const response = await fetch('/api/v1/locator/upload-reference', { method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/octet-stream', 'X-IOP-Demo': '1', 'X-IOP-Reference-Name': encodeURIComponent(input.name), 'X-IOP-Reference-Group': encodeURIComponent(input.group) }, body: new Uint8Array(input.bytes) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.code === 'invalid_locator' ? 'Choose a valid static PNG up to 4 MiB and 16 megapixels.' : messages[data.code] ?? 'Reference image upload is unavailable.');
    return data as Schema['LocatorReferenceDto'];
  }
  context() { return request<Schema["LocatorContextDto"]>('context', {}); }
  query(input: {
    search: string;
    group: string;
  }) { return request<Schema["LocatorPageDto"]>('query', input); }
  detail(id: string) { return request<Schema["LocatorDetailDto"]>('detail', { id }); }
  save(input: Save) { return request<Schema["LocatorSceneDto"]>('save', input); }
  history(id: string, before = 2147483647) { return request<Schema["LocatorHistoryDto"]>('history', { id, before }); }
  search(input: {
    search: string;
    unplacedOnly: boolean;
  }) { return request<Schema["LocatorSearchResultsDto"]>('search', input); }
  bootstrap() { return request<Schema["LocatorBootstrapDto"]>('bootstrap', {}); }
  classification(assetId: string) { return request<Schema['LocatorClassificationDto']>('classification', { assetId }); }
  locate(assetId: string) { return request<Schema['LocatorSearchResultsDto']>('locate', { assetId }); }
  modelPreview() { return request<Schema['LocatorModelsDto']>('model-preview', {}); }
  applyModel(input: { id: string; expectedRevision: number }) { return request<Schema['LocatorModelResultDto']>('apply-model', input); }
}
export function createLocatorApplication() { return new LocatorApplication(new HttpLocatorGateway(), () => crypto.randomUUID()); }
export const referenceUrl = (id: string) => '/api/v1/locator/references/' + encodeURIComponent(id);
