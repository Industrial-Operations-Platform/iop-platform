import { completeReportAncestors } from "../domain/report-filters";
import type { Report, ReportRequest } from "../domain/models";

/** Complete only server-confirmed unique ancestors of an explicitly submitted draft. */
export async function prepareReportFilters(
  selection: ReportRequest,
  readChoices: (selection: ReportRequest) => Promise<Report>,
): Promise<ReportRequest> {
  const report = await readChoices(selection);
  return { ...selection, filters: completeReportAncestors(selection.filters, report.filterAncestors) };
}
