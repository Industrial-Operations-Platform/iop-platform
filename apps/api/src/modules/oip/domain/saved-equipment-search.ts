import { AnalyticsError } from "./values";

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
export const savedEquipmentSearchLimit = 50;
export class SavedEquipmentSearchError extends Error {
  constructor(readonly code: "saved_search_limit" | "saved_search_name_in_use") {
    super(code);
  }
}
const text = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 4096 && !/[\0\r\n]/.test(value);

/** Store an explicit set, never a prefix whose membership can silently change. */
export function equipmentSearchSet(input: unknown): EquipmentSearchSet {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new AnalyticsError("invalid_selection");
  const value = input as Record<string, unknown>;
  if (Object.keys(value).some(key => !["name", "sector", "area", "codes"].includes(key)) ||
      !text(value.name) || !value.name.trim() || value.name.trim().length > 80 ||
      !text(value.sector) || !text(value.area) || !Array.isArray(value.codes) ||
      value.codes.length < 1 || value.codes.length > 100 ||
      value.codes.some(code => !text(code) || !code.trim()) ||
      new Set(value.codes).size !== value.codes.length || JSON.stringify(value).length > 20000)
    throw new AnalyticsError("invalid_selection");
  return { name: value.name.trim(), sector: value.sector, area: value.area, codes: [...value.codes] as string[] };
}
export function savedEquipmentSearchId(input: unknown): string {
  if (typeof input !== "string" || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(input))
    throw new AnalyticsError("invalid_selection");
  return input;
}
