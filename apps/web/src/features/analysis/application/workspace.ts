import type {
  SourceFilters,
  SourceRowsRequest,
  SourceRowsResult,
  MessageCatalog,
  SourceSort,
  SourceSortField,
  Availability,
  DemoContext,
  Dimension,
  ImportReview,
  ImportSummary,
  ProfileResult,
  Report,
  ReportRequest,
} from "../domain/models";
import { AnalysisReportCache, reportKey } from "./report-cache";
import { needsDailyTimeline } from "../domain/single-equipment";
import { equipmentSelectionLimit, sameEquipment, sameEquipmentLocation } from "../domain/equipment-selection";
import { completeFamilyBreakdown, familyBreakdownSelection, selectedEquipmentFamily } from "../domain/equipment-family";
import type { EquipmentInterpreter } from "./equipment-interpretation";
import type { SavedEquipmentSearches } from "./saved-equipment-searches";

export interface AnalysisGateway {
  equipment(search: string): Promise<import("../domain/models").EquipmentSearchResult>;
  sourceRows(selection: SourceRowsRequest): Promise<SourceRowsResult>;
  messages(after?: string): Promise<MessageCatalog>;
  context(): Promise<DemoContext>;
  chooseUser(id: string): Promise<DemoContext>;
  availability(): Promise<Availability>;
  report(selection: ReportRequest): Promise<Report>;
  profile(): Promise<ProfileResult>;
  saveProfile(profile: ProfileResult): Promise<ProfileResult>;
  history(): Promise<ImportSummary[]>;
  upload(filename: string, bytes: ArrayBuffer, replacesImportId?: string): Promise<ImportReview>;
  review(id: string, recover: boolean): Promise<ImportReview>;
  originalUrl(id: string): string;
}
export const nextDate = (date: string): string =>
  new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10);
export function historySelection(dates: string[]): ReportRequest | null {
  if (!dates.length) return null;
  const sorted = [...dates].sort();
  return {
    from: sorted[0],
    toExclusive: nextDate(sorted[sorted.length - 1]),
    dimension: "sector",
    period: "day",
    metric: "frequency",
    filters: {},
    search: "",
    page: 1,
  };
}
/** Any changed selection starts at the first page; only pages pin the prior revision. */
export function changeSelection(
  current: ReportRequest,
  patch: Partial<ReportRequest>,
): ReportRequest {
  const { revision, ...selection } = current;
  return { ...selection, ...patch, page: 1 };
}
export function filterGroup(
  current: ReportRequest,
  dimension: Dimension,
  value: string,
): ReportRequest {
  return changeSelection(current, {
    filters: { ...current.filters, [dimension]: [value] },
  });
}
export class AnalysisWorkspace {
  private readonly pendingReports = new Map<string, Promise<Report>>();
  private reportGeneration = 0;
  private reportRevision?: string;
  private availabilityRevision?: string;
  lastView?: { selection: ReportRequest; template: number };

  invalidateReports(): void {
    this.reportGeneration++;
    this.reportCache.clear();
    this.pendingReports.clear();
    this.reportRevision = undefined;
  }

  /** An uncertain mutation can still have committed; refresh cached reports in either case. */
  async importFile(filename: string, bytes: ArrayBuffer, replacesImportId?: string): Promise<ImportReview> {
    try {
      return replacesImportId === undefined
        ? await this.gateway.upload(filename, bytes)
        : await this.gateway.upload(filename, bytes, replacesImportId);
    } finally {
      this.invalidateReports();
    }
  }

  cachedReport(selection: ReportRequest): Report | undefined {
    const report = this.reportCache.get(selection);
    if (!report) return undefined;
    if (selectedEquipmentFamily(selection)) {
      const breakdown = selection.dimension === "equipment" && selection.period === "day" ? report :
        this.reportCache.get(familyBreakdownSelection(selection, report.revision));
      return breakdown ? this.withFamilyBreakdown(report, breakdown) : undefined;
    }
    if (!needsDailyTimeline(selection)) return report;
    const daily = this.reportCache.get({ ...selection, period: "day", page: 1, revision: report.revision });
    return daily?.revision === report.revision ? { ...report, dailyTimeline: daily.timeline } : undefined;
  }

  private withFamilyBreakdown(report: Report, breakdown: Report): Report {
    if (breakdown.revision !== report.revision) return report;
    return { ...report, dailyTimeline: breakdown.timeline,
      ...(completeFamilyBreakdown(report, breakdown) ? { equipmentBreakdown: breakdown.groups } : {}) };
  }

  private readReport(selection: ReportRequest): Promise<Report> {
    const cached = this.reportCache.get(selection);
    if (cached) return Promise.resolve(cached);
    const key = reportKey(selection);
    const pending = this.pendingReports.get(key);
    if (pending) return pending.then(report => ({ ...report, selection }));
    const generation = this.reportGeneration;
    const request = this.gateway.report(selection).then(report => {
      if (generation === this.reportGeneration) {
        if (this.reportRevision && this.reportRevision !== report.revision)
          this.invalidateReports();
        this.reportRevision = report.revision;
        this.reportCache.set(selection, report);
      }
      return report;
    }).catch(error => {
      if (generation === this.reportGeneration) this.invalidateReports();
      throw error;
    }).finally(() => {
      if (this.pendingReports.get(key) === request) this.pendingReports.delete(key);
    });
    this.pendingReports.set(key, request);
    return request;
  }

  sourceEvidence(sourceId: string): Promise<SourceRowsResult> {
    const match =
      /^([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}):(\d{1,16})$/i.exec(
        sourceId,
      );
    if (
      !match ||
      !Number.isSafeInteger(Number(match[2])) ||
      Number(match[2]) < 1
    )
      return Promise.reject(
        new Error("The analytical source reference is invalid."),
      );
    return this.gateway.sourceRows({
      importId: match[1],
      page: 1,
      sort: [],
      filters: { line: match[2] },
    });
  }

  previewSourceFilters(
    importId: string,
    filters: SourceFilters,
  ): Promise<SourceRowsResult> {
    return this.gateway.sourceRows({ importId, filters, page: 1, sort: [] });
  }

  constructor(
    readonly gateway: AnalysisGateway,
    private readonly reportCache = new AnalysisReportCache(),
    private readonly equipmentInterpreter?: EquipmentInterpreter,
    readonly savedSearches?: SavedEquipmentSearches,
  ) {}
  describeEquipment(code: string) {
    return this.equipmentInterpreter?.describe(code);
  }
  get canInterpretEquipment(): boolean {
    return this.equipmentInterpreter !== undefined;
  }
  async equipmentAtSamePlace(anchor: import("../domain/models").EquipmentChoice) {
    const designation = this.describeEquipment(anchor.code);
    if (!designation) throw new Error("This equipment code has no recognised place definition.");
    const pages = await Promise.all(this.equipmentInterpreter!.placeSearches(designation)
      .map(search => this.gateway.equipment(search)));
    if (pages.some(page => page.more)) throw new Error("The place lookup is incomplete. Refine the selection manually.");
    const values: import("../domain/models").EquipmentChoice[] = [];
    for (const page of pages) for (const choice of page.values) {
      if (sameEquipmentLocation(anchor, choice) && this.describeEquipment(choice.code)?.placeKey === designation.placeKey &&
          !values.some(value => sameEquipment(value, choice))) values.push(choice);
    }
    if (values.length > equipmentSelectionLimit) throw new Error("This place exceeds the 100-equipment selection limit.");
    if (!values.length) throw new Error("No imported equipment was found for this place.");
    return values;
  }
  /** Draft choices need one snapshot, without the extra daily read for weekly charts. */
  previewReportFilters(selection: ReportRequest): Promise<Report> {
    return this.readReport({ ...selection, period: "day" });
  }
  findEquipment(search: string) {
    return this.gateway.equipment(search.trim());
  }
  async messageOptions(): Promise<string[]> {
    const values = new Set<string>();
    let after: string | undefined;
    do {
      const page = await this.gateway.messages(after);
      page.values.forEach((value) => values.add(value));
      if (page.nextCursor === after)
        throw new Error("Message choices could not be loaded. Try again.");
      after = page.nextCursor ?? undefined;
    } while (after !== undefined);
    return [...values];
  }
  async open(): Promise<DemoContext> {
    return this.gateway.context();
  }
  async loadHistory(canReview = false): Promise<{
    selection: ReportRequest | null;
    history: ImportSummary[];
    months: string[];
  }> {
    const generation = this.reportGeneration;
    const [availability, history] = await Promise.all([
      this.gateway.availability(),
      canReview ? this.gateway.history() : Promise.resolve([]),
    ]).catch(error => {
      if (generation === this.reportGeneration) this.invalidateReports();
      throw error;
    });
    if (generation === this.reportGeneration) {
      if (this.availabilityRevision && this.availabilityRevision !== availability.revision)
        this.invalidateReports();
      this.availabilityRevision = availability.revision;
    }
    return {
      selection: historySelection(availability.dates),
      history,
      months: importedMonths(availability.dates),
    };
  }
  async report(selection: ReportRequest): Promise<Report> {
    const days =
      (Date.parse(selection.toExclusive) - Date.parse(selection.from)) /
      86400000;
    if (!Number.isFinite(days) || days < 1 || days > 3660)
      throw new Error("Choose a reporting range between 1 and 3660 days.");
    const report = await this.readReport(selection);
    if (selectedEquipmentFamily(selection)) {
      const breakdown = selection.dimension === "equipment" && selection.period === "day" ? report :
        await this.readReport(familyBreakdownSelection(selection, report.revision));
      return this.withFamilyBreakdown(report, breakdown);
    }
    if (!needsDailyTimeline(selection)) return report;
    const daily = await this.readReport({ ...selection, period: "day", page: 1, revision: report.revision });
    // Never combine averages and chart values from different import/profile snapshots.
    return daily.revision === report.revision ? { ...report, dailyTimeline: daily.timeline } : report;
  }
}

/** View constraints are independent from the dimension used to group results. */
export const reportViews = [
  { title: "Executive Overview", dimension: "area", filters: [] },
  { title: "Halle analysis", dimension: "sector", filters: [] },
  { title: "Bereich analysis", dimension: "area", filters: ["sector", "area"] },
  {
    title: "Equipment analysis",
    dimension: "equipment",
    filters: ["sector", "area", "equipment"],
  },
  {
    title: "Error analysis",
    dimension: "message",
    filters: ["sector", "area", "equipment", "message", "type", "messageGroup"],
  },
  {
    title: "Daily / monthly",
    dimension: "area",
    filters: [
      "sector",
      "area",
      "equipment",
      "message",
      "type",
      "messageGroup",
      "frequency",
      "duration",
    ],
  },
] as const;
export function selectView(
  current: ReportRequest,
  view: number,
  availableMonths: string[] = [],
): ReportRequest {
  if (view === 0) return executiveSelection(current.from.slice(0, 7));
  const policy = reportViews[view];
  const allowed: readonly string[] = policy.filters;
  current = monthSelection(
    current,
    current.months ??
      availableMonths.filter(
        (month) =>
          month >= current.from.slice(0, 7) &&
          month + "-01" < current.toExclusive,
      ),
  );
  return changeSelection(current, {
    executive: false,
    dimension: policy.dimension,
    ...(view < 2
      ? { metric: "frequency" as const, period: "day" as const }
      : {}),
    filters: Object.fromEntries(
      Object.entries(current.filters ?? {}).filter(([key]) =>
        allowed.includes(key),
      ),
    ),
    search: "",
  });
}
export function drillInto(
  current: ReportRequest,
  view: number,
  dimension: Dimension,
  value: string,
) {
  const target = reportViews.findIndex(
    (policy, index) =>
      index >= (view === 0 ? 3 : view + 1) &&
      (policy.filters as readonly string[]).includes(dimension),
  );
  const next = target < 0 ? 5 : target;
  return {
    view: next,
    selection: filterGroup(
      next === view ? current : selectView(current, next),
      dimension,
      value,
    ),
  };
}

export type EquipmentSearchMode = 'add' | 'new';

export function equipmentChoicesFromSelection(current: ReportRequest): import('../domain/models').EquipmentChoice[] {
  const { sector, area, equipment } = current.filters ?? {};
  if (sector?.length !== 1 || area?.length !== 1 || !equipment?.length || equipment.length > equipmentSelectionLimit) return [];
  return [...new Set(equipment)].map(code => ({ code, sector: sector[0], area: area[0] }));
}

/** A fresh lookup replaces restrictions; continuation retains the open analysis. */
export function equipmentAnalysisSelection(
  current: ReportRequest,
  equipment: import("../domain/models").EquipmentChoice[],
  availableMonths: string[] = [],
  mode: EquipmentSearchMode = 'new',
): ReportRequest {
  const location = equipment[0];
  if (!location || equipment.length > equipmentSelectionLimit ||
      equipment.some(choice => !sameEquipmentLocation(location, choice)))
    throw new Error("Select between 1 and 100 equipment items in the same location.");
  const existing = equipmentChoicesFromSelection(current);
  if (mode === 'add' && existing.length && !sameEquipmentLocation(existing[0], location))
    throw new Error("Select between 1 and 100 equipment items in the same location.");
  return changeSelection(selectView(current, 5, availableMonths), {
    period: mode === 'add' ? current.period : "day",
    search: mode === 'add' ? current.search ?? '' : '',
    filters: {
      ...(mode === 'add' ? current.filters : {}),
      sector: [location.sector],
      area: [location.area],
      equipment: [...new Set(equipment.map(choice => choice.code))],
    },
  });
}

/** The executive report always represents one complete calendar month. */
export function executiveSelection(month: string): ReportRequest {
  const [year, index] = month.split("-").map(Number);
  return {
    from: month + "-01",
    toExclusive: new Date(Date.UTC(year, index, 1)).toISOString().slice(0, 10),
    executive: true,
    dimension: "area",
    metric: "frequency",
    period: "day",
    filters: {},
    search: "",
    page: 1,
  };
}

export function importedMonths(dates: string[]): string[] {
  return [...new Set(dates.map((date) => date.slice(0, 7)))].sort().reverse();
}
/** Sorting applies to the whole file; column click order determines priority. */
export function cycleSourceSort(
  sort: SourceSort[],
  field: SourceSortField,
): SourceSort[] {
  const current = sort.find((s) => s.field === field);
  return !current
    ? [...sort, { field, direction: "asc" }]
    : current.direction === "asc"
      ? sort.map((s) => (s.field === field ? { ...s, direction: "desc" } : s))
      : sort.filter((s) => s.field !== field);
}

/** Month comparisons retain their exact selection when drilling into other views. */
export function monthSelection(
  current: ReportRequest,
  months: string[],
): ReportRequest {
  const selected = [
    ...new Set(months.length ? months : [current.from.slice(0, 7)]),
  ].sort();
  const [year, month] = selected[selected.length - 1].split("-").map(Number);
  return changeSelection(current, {
    executive: false,
    months: selected,
    from: selected[0] + "-01",
    toExclusive: new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10),
  });
}
