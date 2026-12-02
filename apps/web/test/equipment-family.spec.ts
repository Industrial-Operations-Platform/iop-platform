import { completeFamilyBreakdown, equipmentFamilyAnalysis, familyBreakdownSelection, familyPeriodSelection,
  selectedEquipmentFamily } from "../src/features/analysis/domain/equipment-family";
import { familyReport, familySelection } from "./fixtures/equipment-family";

function snapshot() {
  const report = familyReport();
  report.equipmentBreakdown = familyReport(familyBreakdownSelection(report.selection, "r1")).groups;
  return report;
}
test("family view requires several explicit codes in one exact location", () => {
  expect(selectedEquipmentFamily(familySelection)).toHaveLength(3);
  expect(selectedEquipmentFamily({ ...familySelection, filters: { equipment: ["A", "B"] } })).toBeUndefined();
  expect(selectedEquipmentFamily({ ...familySelection, filters: { ...familySelection.filters, equipment: ["A"] } })).toBeUndefined();
});
test("full joint and individual totals include idle members and weighted contributions", () => {
  const summary = equipmentFamilyAnalysis(snapshot())!;
  expect(summary).toMatchObject({ frequency: 20, minutes: 30, importedDays: 4,
    frequencyPerDay: 5, minutesPerDay: 7.5, minutesPerOccurrence: 1.5, activeEquipment: 2, activeDays: 3,
    peakMinutes: { value: 20, dates: ["2026-11-02"] }, leadingMinutes: { code: "=ZONE-M1", minutes: 20 },
    leadingFrequency: { code: "=ZONE-S1", frequency: 16 } });
  expect(summary.members?.find(row => row.code === "=ZONE-IDLE")).toMatchObject({ frequency: 0, minutes: 0, minutesPerOccurrence: null });
  expect(summary.members?.find(row => row.code === "=ZONE-S1")).toMatchObject({ frequency: 16, minutes: 10, frequencyShare: 80, minutesPerOccurrence: 0.625 });
  expect(summary.months).toEqual([
    { month: "2025-01", frequency: 10, minutes: 10, importedDays: 1, activeDays: 1 },
    { month: "2026-11", frequency: 10, minutes: 20, importedDays: 3, activeDays: 2 },
  ]);
  expect(summary.days?.at(-1)).toEqual({ date: "2026-11-04", frequency: 0, minutes: 0 });
  const report = snapshot();
  report.selection = { ...report.selection, filters: { ...report.selection.filters,
    equipment: ["=ZONE-S1", "=ZONE-M1", ...Array.from({ length: 98 }, (_, index) => `IDLE-${index}`)] } };
  expect(equipmentFamilyAnalysis(report)?.members).toHaveLength(100);
});
test("period inspection preserves exact filters/revision and rejects missing or excluded days", () => {
  const report = snapshot();
  expect(familyPeriodSelection(report, { kind: "month", value: "2026-11" })).toMatchObject({ from: "2026-11-01", toExclusive: "2026-12-01", months: ["2026-11"], revision: "r1", filters: report.selection.filters });
  const day = familyPeriodSelection(report, { kind: "day", value: "2026-11-02" });
  expect(day).toMatchObject({ from: "2026-11-02", toExclusive: "2026-11-03", period: "day", revision: "r1" });
  expect(familyReport(day).totals).toMatchObject({ frequency: 8, minutes: 20 });
  for (const value of ["2026-11-05", "2026-11-08", "", "2026-11-99"])
    expect(() => familyPeriodSelection(report, { kind: "day", value })).toThrow();
  expect(() => familyPeriodSelection(report, { kind: "month", value: "2026-06" })).toThrow();
  expect(familyPeriodSelection(report, { kind: "all" })).toBe(report.selection);
});
test("partial, foreign, duplicate or differently revised member totals cannot be presented as complete", () => {
  const report = snapshot(), breakdown = familyReport(familyBreakdownSelection(report.selection, "r1"));
  expect(completeFamilyBreakdown(report, breakdown)).toBe(true);
  expect(completeFamilyBreakdown(report, { ...breakdown, revision: "r2" })).toBe(false);
  expect(completeFamilyBreakdown(report, { ...breakdown, groups: breakdown.groups.slice(0, 1) })).toBe(false);
  expect(completeFamilyBreakdown(report, { ...breakdown, groups: [{ ...breakdown.totals, key: "OTHER" }], groupCount: 1 })).toBe(false);
  expect(completeFamilyBreakdown(report, { ...breakdown, groups: [breakdown.groups[0], breakdown.groups[0]] })).toBe(false);
  delete report.equipmentBreakdown;
  expect(equipmentFamilyAnalysis(report)?.members).toBeUndefined();
});
test("empty activity has no fabricated ratios; monthly snapshots retain daily observations", () => {
  const report = snapshot();
  report.selection = { ...report.selection, period: "month" };
  report.dailyTimeline = report.timeline;
  report.timeline = [];
  expect(equipmentFamilyAnalysis(report)?.activeDays).toBe(3);
  report.totals = { ...report.totals, frequency: 0, seconds: 0, minutes: 0, records: 0 };
  report.equipmentBreakdown = []; report.dailyTimeline = []; report.dates = [];
  expect(equipmentFamilyAnalysis(report)).toMatchObject({ frequencyPerDay: null, minutesPerOccurrence: null,
    activeEquipment: 0, importedDays: 0, activeDays: 0 });
});
