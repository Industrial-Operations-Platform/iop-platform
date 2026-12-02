/** Descriptive source evidence; none of these fields verifies a physical asset. */
export interface EquipmentDesignation {
  installation: string;
  place: string;
  placeKey: string;
  placeKind?: string;
  classCode?: string;
  classLabel?: string;
  componentReference?: string;
  identifier?: string;
  identifierLabel?: string;
  componentKey?: string;
  connection?: string;
  voltageClass?: string;
}

export type EquipmentGrouping = "place" | "class" | "component";
