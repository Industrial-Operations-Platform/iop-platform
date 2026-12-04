import type { EquipmentChoice } from "../domain/models";
import { equipmentSelectionLimit, sameEquipmentLocation } from "../domain/equipment-selection";

export interface EquipmentSearchSet {
  name: string;
  sector: string;
  area: string;
  codes: string[];
}
export interface SavedEquipmentSearch extends EquipmentSearchSet {
  id: string;
  createdAt: string;
}
export interface SavedEquipmentSearchGateway {
  list(): Promise<SavedEquipmentSearch[]>;
  create(value: EquipmentSearchSet): Promise<SavedEquipmentSearch>;
  remove(id: string): Promise<void>;
}
export class SavedEquipmentSearches {
  constructor(private readonly gateway: SavedEquipmentSearchGateway) {}
  list() { return this.gateway.list(); }
  save(name: string, equipment: EquipmentChoice[]) {
    if (!name.trim() || name.trim().length > 80 || equipment.length < 2 ||
        equipment.length > equipmentSelectionLimit || new Set(equipment.map(item => item.code)).size !== equipment.length ||
        equipment.some(item => !sameEquipmentLocation(equipment[0], item)))
      throw new Error("Enter a name and select 2 to 100 equipment items in one location.");
    return this.gateway.create({ name: name.trim(), sector: equipment[0].sector, area: equipment[0].area,
      codes: equipment.map(item => item.code) });
  }
  choices(search: SavedEquipmentSearch): EquipmentChoice[] {
    return search.codes.map(code => ({ code, sector: search.sector, area: search.area }));
  }
  remove(id: string) { return this.gateway.remove(id); }
}
