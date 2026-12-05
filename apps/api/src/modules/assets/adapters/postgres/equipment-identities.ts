import type { SiteTransaction } from '../../../../persistence/site-operation';
import { equipmentIdentity, type EquipmentIdentity } from '../../application/equipment-identity';

/** Exact source tuples only. The host requires current Assets and Analytics reads. */
export async function equipmentIdentities(tx: SiteTransaction, sourceId: string,
  input: { sector: string; area: string; codes: string[] }): Promise<EquipmentIdentity[]> {
  const result = await tx.query(`WITH requested AS (SELECT unnest($6::text[]) AS code),
    current_assets AS MATERIALIZED (
      SELECT id,status,snapshot->'content'->'aliases' AS aliases FROM assets.records
      WHERE organization_id=$1 AND site_id=$2 AND status<>'retired'
    ), exact_aliases AS (
      SELECT r.code,a.id FROM current_assets a CROSS JOIN LATERAL jsonb_array_elements(a.aliases) v
      JOIN requested r ON r.code=v->>'code'
      WHERE v->>'namespace'='analytics' AND v->>'sourceId'=$3 AND v->>'sector'=$4 AND v->>'area'=$5
    )
    SELECT r.code,m.snapshot->'data' AS mapping,
      coalesce((SELECT jsonb_agg(DISTINCT a.id) FROM exact_aliases a WHERE a.code=r.code),'[]'::jsonb) AS aliases,
      EXISTS(SELECT 1 FROM current_assets a WHERE a.id=m.snapshot->'data'->'candidateIds'->>0 AND a.status='validated') AS current_validated
    FROM requested r LEFT JOIN assets.source_mappings m ON m.organization_id=$1 AND m.site_id=$2
      AND m.snapshot->'data'->'source'->>'sourceId'=$3
      AND m.snapshot->'data'->'source'->>'namespace'='source-equipment'
      AND m.snapshot->'data'->'source'->>'area'=$5 AND m.snapshot->'data'->'source'->>'code'=r.code`,
  [tx.context.organizationId, tx.context.siteId, sourceId, input.sector, input.area, input.codes]);
  return result.rows.map(row => equipmentIdentity(row.code as string, row.mapping ? {
    ...(row.mapping as { status: string; candidateIds: string[] }), currentValidated: row.current_validated as boolean,
  } : null, row.aliases as string[]));
}
