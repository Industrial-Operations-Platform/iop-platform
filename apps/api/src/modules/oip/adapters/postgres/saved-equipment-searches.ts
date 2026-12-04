import { randomUUID } from "node:crypto";
import type { SavedEquipmentSearchRepository } from "../../application/saved-equipment-searches";
import { SavedEquipmentSearchError, savedEquipmentSearchLimit, type EquipmentSearchSet, type SavedEquipmentSearch } from "../../domain/saved-equipment-search";
import type { PgReportingProfiles } from "./reporting-profiles";
import { scopeTuple } from "./analytics";

const columns = "search_id::text AS id,name,sector,area,codes,created_at AS created";
const predicate = "organization_id=$1 AND site_id=$2 AND source_id=$3 AND user_id=$4";
const record = (row: Record<string, unknown>): SavedEquipmentSearch => ({
  id: String(row.id), name: String(row.name), sector: String(row.sector), area: String(row.area),
  codes: row.codes as string[], createdAt: new Date(row.created as string).toISOString(),
});

export class PgSavedEquipmentSearches implements SavedEquipmentSearchRepository {
  constructor(private readonly profiles: PgReportingProfiles) {}
  list(actor: string): Promise<SavedEquipmentSearch[]> {
    return this.profiles.run(actor, false, async tx => {
      const result = await tx.query(`SELECT ${columns} FROM oip.saved_equipment_searches
        WHERE ${predicate} AND removed_at IS NULL ORDER BY name COLLATE "C",search_id LIMIT 50`,
      [...scopeTuple(this.profiles.source), actor]);
      return result.rows.map(record);
    });
  }
  create(actor: string, value: EquipmentSearchSet): Promise<SavedEquipmentSearch> {
    return this.profiles.run(actor, false, async tx => {
      const scope = [...scopeTuple(this.profiles.source), actor];
      // Serialize admission for this personal source set, including concurrent tabs.
      await tx.query("SELECT pg_advisory_xact_lock(hashtextextended($1,256))", [JSON.stringify(scope)]);
      const existing = await tx.query(`SELECT name FROM oip.saved_equipment_searches
        WHERE ${predicate} AND removed_at IS NULL`, scope);
      if (existing.rows.some(row => String(row.name).toLowerCase() === value.name.toLowerCase()))
        throw new SavedEquipmentSearchError("saved_search_name_in_use");
      if (existing.rows.length >= savedEquipmentSearchLimit) throw new SavedEquipmentSearchError("saved_search_limit");
      const result = await tx.query(`INSERT INTO oip.saved_equipment_searches
        (organization_id,site_id,source_id,user_id,search_id,name,sector,area,codes)
        VALUES ($1,$2,$3,$4,$5::uuid,$6,$7,$8,$9::jsonb) RETURNING ${columns}`,
      [...scope, randomUUID(), value.name, value.sector, value.area, JSON.stringify(value.codes)]);
      return record(result.rows[0]);
    });
  }
  remove(actor: string, id: string): Promise<void> {
    return this.profiles.run(actor, false, async tx => {
      await tx.query(`UPDATE oip.saved_equipment_searches SET removed_at=clock_timestamp()
        WHERE ${predicate} AND search_id=$5::uuid AND removed_at IS NULL`,
      [...scopeTuple(this.profiles.source), actor, id]);
    });
  }
}
