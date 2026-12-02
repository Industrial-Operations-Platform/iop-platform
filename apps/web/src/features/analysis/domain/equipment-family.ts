import type { Report, ReportRequest } from "./models";
import { equipmentSelectionLimit } from "./equipment-selection";
import { eligibleImportedDates } from "./report-days";
import { aggregateSummary, reportSummary } from "./report-summary";
import { equipmentActivity } from "./single-equipment";

export type FamilyFocus = { kind: "all" } | { kind: "month" | "day"; value: string };

/** An explicit source selection is an analytical group, not a physical asset hierarchy. */
export function selectedEquipmentFamily(selection: ReportRequest): string[] | undefined {
  const codes = [...new Set(selection.filters?.equipment ?? [])];
  return codes.length > 1 && codes.length <= equipmentSelectionLimit && codes.every(Boolean) &&
    selection.filters?.sector?.length === 1 && selection.filters?.area?.length === 1 ? codes : undefined;
}

export function familyBreakdownSelection(selection: ReportRequest, revision: string): ReportRequest {
  return { ...selection, dimension: "equipment", period: "day", page: 1, revision };
}

export function completeFamilyBreakdown(report: Report, breakdown: Report): boolean {
  const codes = selectedEquipmentFamily(report.selection);
  const groups = breakdown.groups;
  return !!codes && breakdown.revision === report.revision &&
    breakdown.groupCount === groups.length && new Set(groups.map(row => row.key)).size === groups.length &&
    groups.every(row => codes.includes(row.key)) &&
    (["frequency", "seconds", "records"] as const).every(metric =>
      groups.reduce((sum, row) => sum + row[metric], 0) === report.totals[metric]);
}

export function familyPeriodSelection(report: Report, focus: FamilyFocus): ReportRequest {
  if (focus.kind === "all") return report.selection;
  const month = focus.value.slice(0, 7);
  const months = report.selection.months ?? [...new Set(eligibleImportedDates(report).map(date => date.slice(0, 7)))];
  if (!months.includes(month)) throw new Error("Choose a period within the selected months.");
  const [year, index] = month.split("-").map(Number);
  const from = focus.kind === "month" ? month + "-01" : focus.value;
  if (focus.kind === "day" && !eligibleImportedDates(report).includes(from))
    throw new Error("Choose an eligible imported reporting day.");
  const end = focus.kind === "month" ? new Date(Date.UTC(year, index, 1)) : new Date(Date.parse(from) + 86400000);
  return { ...report.selection, from: from < report.selection.from ? report.selection.from : from,
    toExclusive: end.toISOString().slice(0, 10) > report.selection.toExclusive ? report.selection.toExclusive : end.toISOString().slice(0, 10),
    months: [month], period: "day", page: 1, revision: report.revision };
}

export function equipmentFamilyAnalysis(report: Report) {
  const codes = selectedEquipmentFamily(report.selection);
  if (!codes) return undefined;
  const summary = reportSummary(report);
  const activity = equipmentActivity(report);
  const at = new Map(report.equipmentBreakdown?.map(row => [row.key, row]));
  const members = report.equipmentBreakdown === undefined ? undefined : codes.map(code => {
    const row = at.get(code) ?? { key: code, frequency: 0, seconds: 0, minutes: 0, records: 0 };
    return { code, seconds: row.seconds, ...aggregateSummary(row, summary.importedDays),
      frequencyShare: summary.frequency > 0 ? row.frequency / summary.frequency * 100 : null,
      minutesShare: report.totals.seconds > 0 ? row.seconds / report.totals.seconds * 100 : null };
  }).sort((left, right) => right.minutes - left.minutes || right.frequency - left.frequency || left.code.localeCompare(right.code));
  const months = [...new Set((activity.days ?? []).map(day => day.date.slice(0, 7)))].map(month => {
    const days = activity.days!.filter(day => day.date.startsWith(month));
    return { month, frequency: days.reduce((sum, day) => sum + day.frequency, 0),
      minutes: days.reduce((sum, day) => sum + day.minutes, 0),
      importedDays: days.length, activeDays: days.filter(day => day.frequency > 0 || day.minutes > 0).length };
  });
  return { ...summary, ...activity, codes, members, months,
    activeEquipment: members?.filter(member => member.frequency > 0 || member.minutes > 0).length ?? null,
    leadingMinutes: members?.find(member => member.minutes > 0),
    leadingFrequency: members?.filter(member => member.frequency > 0).sort((left, right) => right.frequency - left.frequency)[0] };
}
