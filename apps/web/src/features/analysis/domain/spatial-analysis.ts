import type { Report, ReportRow } from './models';
import { eligibleImportedDates } from './report-days';

export interface SpatialEquipmentInput {
  sector: string;
  area: string;
  measures: { code: string; frequency: number; seconds: number }[];
  codes: string[];
}

/** Use complete server totals, never chart top-N series or paginated source rows. */
export function spatialEquipment(report: Report): { input: SpatialEquipmentInput; chart: Report } | undefined {
  const { sector, area, equipment } = report.selection.filters ?? {};
  if (sector?.length !== 1 || area?.length !== 1 || !equipment?.length || equipment.length > 100) return;
  const codes = [...new Set(equipment)];
  const rows: ReportRow[] | undefined = codes.length === 1 ? [{ ...report.totals, key: codes[0] }] : report.equipmentBreakdown;
  const complete = !!rows && eligibleImportedDates(report).length > 0 && rows.every(row => codes.includes(row.key)) &&
    new Set(rows.map(row => row.key)).size === rows.length &&
    (['frequency', 'seconds', 'records'] as const).every(metric => rows.reduce((sum, row) => sum + row[metric], 0) === report.totals[metric]);
  const groups = complete ? codes.map(code => rows!.find(row => row.key === code) ?? { key: code, frequency: 0, seconds: 0, minutes: 0, records: 0 }) : [];
  return { input: { sector: sector[0], area: area[0], codes,
    measures: groups.map(row => ({ code: row.key, frequency: row.frequency, seconds: row.seconds })) },
    chart: { ...report, selection: { ...report.selection, dimension: 'equipment' }, groups, groupCount: groups.length,
      frequencyGroups: [...groups].sort((a, b) => b.frequency - a.frequency || a.key.localeCompare(b.key)),
      durationGroups: [...groups].sort((a, b) => b.seconds - a.seconds || a.key.localeCompare(b.key)) } };
}
