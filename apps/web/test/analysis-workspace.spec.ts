import {
  AnalysisWorkspace,
  historySelection,
  changeSelection,
  filterGroup,
  selectView,
  drillInto,
  equipmentAnalysisSelection,
  equipmentChoicesFromSelection,
  type AnalysisGateway,
} from "../src/features/analysis/application/workspace";

test('continuing an equipment analysis retains its full exact set, months and applied restrictions', () => {
  const current = { ...historySelection(['2025-01-01', '2026-11-20'])!, months: ['2025-01', '2026-11'],
    filters: { sector: ['Hall A'], area: ['Area A'], equipment: ['S1', 'S2', 'S1'], message: ['Jam'], frequency: ['2'], duration: ['120'] },
    period: 'week' as const, metric: 'duration' as const, search: 'Guard', revision: 'old', page: 4 };
  const choices = equipmentChoicesFromSelection(current);
  expect(choices).toEqual([{ code: 'S1', sector: 'Hall A', area: 'Area A' }, { code: 'S2', sector: 'Hall A', area: 'Area A' }]);
  const next = equipmentAnalysisSelection(current, [...choices, { ...choices[0], code: 'M1' }], [], 'add');
  expect(next).toMatchObject({ months: current.months, filters: { ...current.filters, equipment: ['S1', 'S2', 'M1'] }, search: 'Guard', metric: 'duration', period: 'week', page: 1 });
  expect(next.revision).toBeUndefined();
  expect(equipmentAnalysisSelection(current, [choices[0]], [], 'new').filters).toEqual({ sector: ['Hall A'], area: ['Area A'], equipment: ['S1'] });
  expect(() => equipmentAnalysisSelection(current, [{ ...choices[0], area: 'Other' }], [], 'add')).toThrow('same location');
  expect(equipmentChoicesFromSelection({ ...current, filters: { equipment: ['S1'], sector: ['Hall A', 'Hall B'], area: ['Area A'] } })).toEqual([]);
  expect(equipmentChoicesFromSelection({ ...current, filters: {} })).toEqual([]);
  expect(current.filters.equipment).toEqual(['S1', 'S2', 'S1']);
});

test("quick equipment access keeps nonconsecutive months and replaces conflicting filters", () => {
  const selection = equipmentAnalysisSelection({
    ...historySelection(["2024-05-01", "2026-11-20"])!,
    months: ["2024-05", "2026-11"], filters: { sector: ["Old hall"], message: ["Jam"], duration: ["60"] },
    search: "Old", period: "week", page: 3, revision: "old",
  }, [{ code: "=S, 01", sector: "Hall B", area: "Area B" }]);
  expect(selection).toEqual({
    from: "2024-05-01", toExclusive: "2026-12-01", months: ["2024-05", "2026-11"],
    executive: false, dimension: "area", period: "day", metric: "frequency", search: "", page: 1,
    filters: { sector: ["Hall B"], area: ["Area B"], equipment: ["=S, 01"] },
  });
});

test("quick analysis applies exact codes in one location and rejects ambiguous sets", () => {
  const current = historySelection(["2026-11-20"])!;
  const sensor = { code: "=SPACE-S01", sector: "Hall B", area: "Area B" };
  const motor = { ...sensor, code: "=SPACE-M01" };
  expect(equipmentAnalysisSelection(current, [sensor, motor, sensor]).filters).toEqual({
    sector: ["Hall B"], area: ["Area B"], equipment: ["=SPACE-S01", "=SPACE-M01"],
  });
  for (const choices of [[], [sensor, { ...motor, area: "Other" }],
    [sensor, { ...motor, sector: "Other" }], Array(101).fill(sensor)])
    expect(() => equipmentAnalysisSelection(current, choices)).toThrow("same location");
});

test("quick lookup uses only the equipment port without requesting reports", async () => {
  const equipment = jest.fn().mockResolvedValue({ values: [], more: false });
  const report = jest.fn();
  const application = new AnalysisWorkspace({ equipment, report } as unknown as AnalysisGateway);
  expect(await application.findEquipment(" =Sensor ")).toEqual({ values: [], more: false });
  expect(equipment).toHaveBeenCalledWith("=Sensor");
  expect(report).not.toHaveBeenCalled();
});

test("history selection includes every imported date, not only the latest file", () => {
  expect(historySelection([])).toBeNull();
  expect(
    historySelection(["2026-07-07", "2026-05-01", "2026-07-01"]),
  ).toMatchObject({ from: "2026-05-01", toExclusive: "2026-07-08", page: 1 });
});
test("new group and filter selections reset paging and revision without splitting comma values", () => {
  const selection = {
    ...historySelection(["2026-07-01"])!,
    page: 3,
    revision: "old",
  };
  expect(filterGroup(selection, "area", "Kartonzuführung L,M,S")).toMatchObject(
    { page: 1, filters: { area: ["Kartonzuführung L,M,S"] } },
  );
  expect(
    changeSelection(selection, { dimension: "equipment" }),
  ).not.toHaveProperty("revision");
});
test("application rejects an invalid range before the HTTP port is called", async () => {
  const report = jest.fn();
  const app = new AnalysisWorkspace({ report } as unknown as AnalysisGateway);
  await expect(
    app.report({
      ...historySelection(["2026-07-01"])!,
      toExclusive: "2026-06-30",
    }),
  ).rejects.toThrow("Choose a reporting range");
  expect(report).not.toHaveBeenCalled();
});

test("progressive views discard incompatible filters and preserve dates", () => {
  const current = filterGroup(
    filterGroup(historySelection(["2026-07-01"])!, "sector", "Halle A T1"),
    "equipment",
    "=A+1",
  );
  expect(selectView(current, 2)).toMatchObject({
    from: current.from,
    dimension: "area",
    filters: { sector: ["Halle A T1"] },
  });
  expect(
    selectView({ ...current, metric: "duration", period: "month" }, 1),
  ).toMatchObject({ filters: {}, metric: "frequency", period: "day" });
  expect(selectView({ ...current, search: "hidden" }, 0)).toMatchObject({
    filters: {},
    search: "",
  });
});
test("drill-down carries location while grouping remains independent", () => {
  const hall = drillInto(
    historySelection(["2026-07-01"])!,
    1,
    "sector",
    "Halle A T1",
  );
  expect(hall.view).toBe(2);
  expect(hall.selection).toMatchObject({
    dimension: "area",
    filters: { sector: ["Halle A T1"] },
  });
  const equipment = drillInto(hall.selection, 2, "equipment", "=A+1");
  expect(equipment.view).toBe(3);
  const regrouped = changeSelection(equipment.selection, {
    dimension: "message",
  });
  expect(regrouped.filters).toEqual({
    sector: ["Halle A T1"],
    equipment: ["=A+1"],
  });
  expect(drillInto(regrouped, 3, "message", "Error").view).toBe(4);
});

test("Executive Overview rounds the current selection to one month and clears all hidden constraints", () => {
  expect(
    selectView(
      {
        ...historySelection(["2024-02-29"])!,
        filters: { message: ["Jam"] },
        metric: "duration",
        page: 4,
        search: "Jam",
      },
      0,
    ),
  ).toMatchObject({
    from: "2024-02-01",
    toExclusive: "2024-03-01",
    executive: true,
    dimension: "area",
    period: "day",
    metric: "frequency",
    filters: {},
    search: "",
    page: 1,
  });
  const executive = selectView(historySelection(["2026-12-31"])!, 0);
  expect(executive.toExclusive).toBe("2027-01-01");
  expect(drillInto(executive, 0, "area", "Area A")).toMatchObject({
    view: 3,
    selection: { executive: false, dimension: "equipment", filters: { area: ["Area A"] } },
  });
});

test("each standard analysis drill opens the next level with all selected ancestors and months", () => {
  const initial = { ...historySelection(["2026-05-01", "2026-07-01"])!, months: ["2026-05", "2026-07"], metric: "duration" as const };
  const hall = drillInto(initial, 1, "sector", "Hall B");
  const area = drillInto(hall.selection, hall.view, "area", "Area B");
  const equipment = drillInto(area.selection, area.view, "equipment", "=EQ, 1");
  expect([hall.view, area.view, equipment.view]).toEqual([2, 3, 4]);
  expect([hall.selection.dimension, area.selection.dimension, equipment.selection.dimension]).toEqual(["area", "equipment", "message"]);
  expect(equipment.selection).toMatchObject({
    months: initial.months, metric: "duration", page: 1,
    filters: { sector: ["Hall B"], area: ["Area B"], equipment: ["=EQ, 1"] },
  });
  expect(drillInto(equipment.selection, 4, "message", "Alarm").view).toBe(5);
});

test("catalog loading follows every cursor instead of truncating messages to report options", async () => {
  const messages = jest
    .fn()
    .mockResolvedValueOnce({ values: ["A", "B"], nextCursor: "B" })
    .mockResolvedValueOnce({ values: ["C"], nextCursor: null });
  const app = new AnalysisWorkspace({ messages } as unknown as AnalysisGateway);
  expect(await app.messageOptions()).toEqual(["A", "B", "C"]);
  expect(messages.mock.calls).toEqual([[undefined], ["B"]]);
});

test("Halle selects complete available months and drill-down preserves gaps", () => {
  const current = historySelection(["2024-02-29", "2024-04-02"])!;
  const hall = selectView(current, 1, ["2024-04", "2024-02"]);
  expect(hall).toMatchObject({
    from: "2024-02-01",
    toExclusive: "2024-05-01",
    months: ["2024-02", "2024-04"],
  });
  expect(drillInto(hall, 1, "sector", "A").selection.months).toEqual(
    hall.months,
  );
  expect(selectView(hall, 0)).not.toHaveProperty("months");
});

test.each([1, 2, 3, 4, 5])(
  "direct investigation view %i uses whole months and retains them downstream",
  (view) => {
    const current = historySelection(["2026-05-12", "2026-07-20"])!;
    const selected = selectView(current, view, ["2026-05", "2026-07"]);
    expect(selected).toMatchObject({
      months: ["2026-05", "2026-07"],
      from: "2026-05-01",
      toExclusive: "2026-08-01",
    });
    for (const next of [1, 2, 3, 4, 5])
      expect(selectView(selected, next).months).toEqual(selected.months);
  },
);
