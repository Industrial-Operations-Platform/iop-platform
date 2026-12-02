import type { EquipmentDesignation, EquipmentGrouping } from "./equipment-designation";

/** Group complete source measures; connection variants are added, never deduplicated. */
export function equipmentGroups(
  members: readonly { code: string; frequency: number; seconds: number }[],
  grouping: EquipmentGrouping,
  describe: (code: string) => EquipmentDesignation | undefined,
) {
  const groups = new Map<string, { key: string; label: string; codes: number; frequency: number; seconds: number }>();
  for (const member of members) {
    const designation = describe(member.code);
    const key = grouping === "place" ? designation?.placeKey ?? "" : grouping === "class" ? designation?.classCode ?? "" : designation?.componentKey ?? member.code;
    const label = grouping === "class" ? designation?.classLabel ?? "Unclassified" : key || "Unclassified";
    const group = groups.get(key) ?? { key, label, codes: 0, frequency: 0, seconds: 0 };
    group.codes++; group.frequency += member.frequency; group.seconds += member.seconds;
    groups.set(key, group);
  }
  const frequency = members.reduce((sum, member) => sum + member.frequency, 0);
  const seconds = members.reduce((sum, member) => sum + member.seconds, 0);
  return [...groups.values()].map(group => ({ ...group, minutes: group.seconds / 60,
    frequencyShare: frequency > 0 ? group.frequency / frequency * 100 : null,
    minutesShare: seconds > 0 ? group.seconds / seconds * 100 : null,
  })).sort((left, right) => right.seconds - left.seconds || right.frequency - left.frequency || left.key.localeCompare(right.key));
}
