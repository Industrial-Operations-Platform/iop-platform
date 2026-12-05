export interface EquipmentIdentity {
  code: string;
  state: 'mapped' | 'unmapped' | 'ambiguous' | 'pending' | 'rejected';
  assetId: string;
}

/** Reviewed decisions take precedence over exact aliases, including unresolved reviews. */
export function equipmentIdentity(code: string, mapping: {
  status: string; candidateIds: string[]; currentValidated: boolean;
} | null, aliases: string[]): EquipmentIdentity {
  if (mapping) {
    if (mapping.status === 'rejected') return { code, state: 'rejected', assetId: '' };
    if (mapping.candidateIds.length > 1) return { code, state: 'ambiguous', assetId: '' };
    if (mapping.status === 'approved' && mapping.candidateIds.length === 1 && mapping.currentValidated)
      return { code, state: 'mapped', assetId: mapping.candidateIds[0] };
    return { code, state: 'pending', assetId: '' };
  }
  const ids = [...new Set(aliases)];
  return { code, state: ids.length === 1 ? 'mapped' : ids.length ? 'ambiguous' : 'unmapped', assetId: ids.length === 1 ? ids[0] : '' };
}
