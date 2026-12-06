import { exact, text, LocatorError } from '../domain/locator';

export interface EquipmentLocationRequest { sector: string; area: string; codes: string[] }
export interface EquipmentLink {
  code: string;
  state: 'mapped' | 'unmapped' | 'ambiguous' | 'pending' | 'rejected';
  assetId: string;
}
export function equipmentLocationRequest(input: EquipmentLocationRequest): EquipmentLocationRequest {
  exact(input, ['sector', 'area', 'codes']);
  // Preserve source labels exactly; whitespace normalization cannot establish identity.
  for (const value of [input.sector, input.area]) {
    if (typeof value !== 'string' || !value.length || value.length > 200) throw new LocatorError('invalid_locator');
    text(value, 200, true);
  }
  if (!Array.isArray(input.codes) || input.codes.length < 1 || input.codes.length > 100 ||
    input.codes.some(code => typeof code !== 'string' || !code.length || code.length > 200) ||
    new Set(input.codes).size !== input.codes.length) throw new LocatorError('invalid_locator');
  input.codes.forEach(code => text(code, 200, true));
  return { sector: input.sector, area: input.area, codes: [...input.codes] };
}
