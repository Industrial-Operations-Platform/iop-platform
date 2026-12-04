import type { EquipmentChoice } from "./models";

export const equipmentSelectionLimit = 100;

export function sameEquipmentLocation(left: EquipmentChoice, right: EquipmentChoice): boolean {
  return left.sector === right.sector && left.area === right.area;
}

export function sameEquipment(left: EquipmentChoice, right: EquipmentChoice): boolean {
  return left.code === right.code && sameEquipmentLocation(left, right);
}

export function canSelectEquipment(selected: EquipmentChoice[], choice: EquipmentChoice): boolean {
  return selected.some(value => sameEquipment(value, choice)) ||
    (selected.length < equipmentSelectionLimit && (!selected.length || sameEquipmentLocation(selected[0], choice)));
}

export function toggleEquipment(selected: EquipmentChoice[], choice: EquipmentChoice): EquipmentChoice[] {
  if (selected.some(value => sameEquipment(value, choice)))
    return selected.filter(value => !sameEquipment(value, choice));
  return canSelectEquipment(selected, choice) ? [...selected, choice] : selected;
}

export function mergeEquipmentSelection(selected: EquipmentChoice[], additions: EquipmentChoice[]): EquipmentChoice[] | undefined {
  const location = selected[0] ?? additions[0];
  const result: EquipmentChoice[] = [];
  for (const choice of [...selected, ...additions]) {
    if (!sameEquipmentLocation(location, choice)) return undefined;
    if (!result.some(value => sameEquipment(value, choice))) result.push(choice);
  }
  return result.length <= equipmentSelectionLimit ? result : undefined;
}

/** A literal prefix selects exact codes in one explicitly chosen source location. */
export function equipmentPrefixSelection(
  selected: EquipmentChoice[], choices: EquipmentChoice[], prefix: string, more: boolean,
): EquipmentChoice[] | undefined {
  if (more || !prefix.trim()) return undefined;
  const matches = choices.filter(choice => choice.code.toLowerCase().startsWith(prefix.trim().toLowerCase()));
  const location = selected[0] ?? matches[0];
  if (!location || (!selected.length && matches.some(choice => !sameEquipmentLocation(location, choice)))) return undefined;
  const local = matches.filter(choice => sameEquipmentLocation(location, choice));
  if (!local.length) return undefined;
  return mergeEquipmentSelection(selected, local);
}
