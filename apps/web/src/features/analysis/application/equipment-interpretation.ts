import type { EquipmentDesignation } from "../domain/equipment-designation";

/** Inject one explicitly source-bound convention; generic analysis knows no code grammar. */
export interface EquipmentInterpreter {
  describe(code: string): EquipmentDesignation | undefined;
  placeSearches(designation: EquipmentDesignation): string[];
}
