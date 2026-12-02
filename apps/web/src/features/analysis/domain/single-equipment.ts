import type { Report, ReportRequest } from "./models";
import { eligibleImportedDates } from "./report-days";
import { reportSummary } from "./report-summary";

export function selectedEquipment(selection: ReportRequest): string | undefined {
  const equipment = selection.filters?.equipment;
  return equipment?.length === 1 && equipment[0] !== "" ? equipment[0] : undefined;
}

export function needsDailyTimeline(selection: ReportRequest): boolean {
  return selection.period === "week" ||
    (selection.period === "month" && (selection.filters?.equipment?.length ?? 0) > 0);
}

export interface EquipmentDay {
  date: string;
  frequency: number;
  minutes: number;
}

function peak(days: EquipmentDay[], metric: "frequency" | "minutes") {
  const maximum = days.reduce((max, day) => Math.max(max, day[metric]), 0);
  return maximum > 0 ? {
    value: maximum,
    dates: days.filter(day => day[metric] === maximum).map(day => day.date),
  } : null;
}

/** Describes the complete filtered server snapshot, never bounded groups or source pages. */
export function equipmentActivity(report: Report) {
  const dates = eligibleImportedDates(report);
  const dailyTimeline = report.selection.period === "day" ? report.timeline : report.dailyTimeline;
  const at = new Map(dailyTimeline?.map(point => [point.period, point]));
  const days: EquipmentDay[] | undefined = dailyTimeline === undefined ? undefined : dates.map(date => ({
    date,
    frequency: at.get(date)?.frequency ?? 0,
    minutes: (at.get(date)?.seconds ?? 0) / 60,
  }));
  const activeDays = days?.filter(day => day.frequency > 0 || day.minutes > 0);
  return {
    days,
    activeDays: activeDays?.length ?? null,
    lastActivity: activeDays?.at(-1)?.date ?? null,
    peakFrequency: days ? peak(days, "frequency") : null,
    peakMinutes: days ? peak(days, "minutes") : null,
  };
}

/** Describes the complete filtered server snapshot, never bounded groups or source pages. */
export function singleEquipmentAnalysis(report: Report) {
  const equipment = selectedEquipment(report.selection);
  return equipment === undefined ? undefined : {
    equipment,
    ...reportSummary(report),
    ...equipmentActivity(report),
    leadingMessage: report.executive.find(leader => leader.dimension === "message"),
  };
}
