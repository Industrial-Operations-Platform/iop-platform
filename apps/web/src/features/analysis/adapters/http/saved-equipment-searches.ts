import { api } from "./platform";
import type { components } from "../../../../contracts/schema";
import type { EquipmentSearchSet, SavedEquipmentSearchGateway } from "../../application/saved-equipment-searches";

export class HttpSavedEquipmentSearches implements SavedEquipmentSearchGateway {
  list() {
    return api<components["schemas"]["SavedEquipmentSearchDto"][]>("/analytics/equipment-searches");
  }
  create(value: EquipmentSearchSet) {
    return api<components["schemas"]["SavedEquipmentSearchDto"]>("/analytics/equipment-searches", value);
  }
  async remove(id: string): Promise<void> {
    await api<components["schemas"]["RemovedEquipmentSearchDto"]>(`/analytics/equipment-searches/${encodeURIComponent(id)}/remove`, {});
  }
}
