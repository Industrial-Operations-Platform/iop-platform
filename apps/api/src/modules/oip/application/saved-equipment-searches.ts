import { equipmentSearchSet, savedEquipmentSearchId, type EquipmentSearchSet, type SavedEquipmentSearch } from "../domain/saved-equipment-search";

/** Every operation must authorize the current actor and bind their source scope. */
export interface SavedEquipmentSearchRepository {
  list(actor: string): Promise<SavedEquipmentSearch[]>;
  create(actor: string, value: EquipmentSearchSet): Promise<SavedEquipmentSearch>;
  remove(actor: string, id: string): Promise<void>;
}
export class SavedEquipmentSearches {
  constructor(private readonly repository: SavedEquipmentSearchRepository) {}
  list(actor: string) { return this.repository.list(actor); }
  create(actor: string, input: unknown) {
    return this.repository.create(actor, equipmentSearchSet(input));
  }
  remove(actor: string, id: unknown) {
    return this.repository.remove(actor, savedEquipmentSearchId(id));
  }
}
