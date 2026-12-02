import type { Report, ReportRequest, ReportRow } from "../../src/features/analysis/domain/models";

export const familySelection: ReportRequest = {
  from: "2025-01-01", toExclusive: "2026-12-01", months: ["2025-01", "2026-11"],
  dimension: "area", period: "day", metric: "frequency", page: 1,
  filters: { sector: ["Hall A"], area: ["Area A"], equipment: ["=ZONE-S1", "=ZONE-M1", "=ZONE-IDLE"] },
};
export const familyDates = ["2025-01-02", "2026-06-01", "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-08"];
const facts = [
  { date: "2025-01-02", code: "=ZONE-S1", frequency: 10, seconds: 600, records: 100 },
  { date: "2026-11-02", code: "=ZONE-S1", frequency: 4, seconds: 0, records: 60 },
  { date: "2026-11-02", code: "=ZONE-M1", frequency: 4, seconds: 1200, records: 50 },
  { date: "2026-11-03", code: "=ZONE-S1", frequency: 2, seconds: 0, records: 40 },
];
const sum = (rows: typeof facts, key: string): ReportRow => ({ key,
  frequency: rows.reduce((value, row) => value + row.frequency, 0),
  seconds: rows.reduce((value, row) => value + row.seconds, 0),
  minutes: rows.reduce((value, row) => value + row.seconds, 0) / 60,
  records: rows.reduce((value, row) => value + row.records, 0),
});
export function familyReport(selection = familySelection, revision = "r1"): Report {
  const selected = facts.filter(fact => fact.date >= selection.from && fact.date < selection.toExclusive &&
    (!selection.months || selection.months.includes(fact.date.slice(0, 7))) &&
    (!selection.filters?.equipment?.length || selection.filters.equipment.includes(fact.code)) &&
    selection.filters?.message?.[0] !== "No matches");
  const keys = [...new Set(selected.map(fact => selection.dimension === "equipment" ? fact.code : "Area A"))];
  const groups = keys.map(key => sum(selected.filter(fact => selection.dimension !== "equipment" || fact.code === key), key));
  const periods = new Map<string, typeof facts>();
  for (const fact of selected) {
    const date = new Date(fact.date + "T00:00:00Z");
    if (selection.period === "month") date.setUTCDate(1);
    if (selection.period === "week") date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
    const period = date.toISOString().slice(0, 10);
    periods.set(period, [...(periods.get(period) ?? []), fact]);
  }
  const totals = sum(selected, "");
  return { selection, revision, profileVersion: "1", totals, groups,
    frequencyGroups: groups, durationGroups: groups, groupCount: groups.length,
    timeline: [...periods].map(([period, rows]) => ({ ...sum(rows, ""), period })),
    // Bounded series/source pages deliberately contain no usable member totals.
    series: [], monthly: [], records: [], recordCount: totals.records, page: 1, pageCount: 5,
    excludedWeekdays: [7], dates: familyDates, executive: [], unclassifiedCount: 0,
    options: { sector: ["Hall A"], area: ["Area A"], equipment: familySelection.filters!.equipment,
      message: ["No matches"] }, optionCounts: {},
  };
}
