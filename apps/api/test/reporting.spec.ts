import {
  compileProfile,
  normalizeLabel,
} from "../src/modules/oip/domain/reporting-profile";
import { reportRequest } from "../src/modules/oip/domain/report";
import {
  ReportingProfiles,
  OipReports,
} from "../src/modules/oip/application/reporting";
import type {
  ReportingProfileRepository,
  ReportRepository,
} from "../src/modules/oip/application/ports";

const profile = {
  normalization: { trim: true, unicodeNfc: true, collapseWhitespace: true },
  unclassifiedLabel: "Nicht klassifiziert",
  areaSectors: [
    { area: "Kon.Kreuz MidiTransfer", sector: "Halle A T1" },
    { area: "Kartonzuführung L,M,S", sector: "Halle B Sky" },
  ],
  aliases: [],
};
test("normalization preserves punctuation, identity characters and decomposed Unicode", () => {
  expect(
    normalizeLabel("  Kon.Kreuz  MidiTransfer  ", profile.normalization),
  ).toBe("Kon.Kreuz MidiTransfer");
  expect(
    normalizeLabel("=0001+M\u0075\u0308ll,L5/6", profile.normalization),
  ).toBe("=0001+Müll,L5/6");
  expect(compileProfile(profile).compiled.areas["Kartonzuführung L,M,S"]).toBe(
    "Halle B Sky",
  );
});
test("persistent exclusions use exact prepared values and reject invalid or duplicate rules", () => {
  expect(compileProfile({ ...profile,
    aliases: [{ field: "message", from: "Old label", to: "Owner, message" }],
    excludedValues: [{ field: "message", value: " Old label " }],
  }).excludedValues).toEqual([{ field: "message", value: "Owner, message" }]);
  for (const excludedValues of [
    null, {}, [{ field: "frequency", value: "1" }], [{ field: "message", value: " " }],
    [{ field: "message", value: "Jam", extra: true }],
    [{ field: "message", value: "Jam" }, { field: "message", value: " Jam " }],
  ]) expect(() => compileProfile({ ...profile, excludedValues })).toThrow("invalid_selection");
});
test("ambiguous normalized mappings and chained corrections are rejected", () => {
  expect(() =>
    compileProfile({
      ...profile,
      areaSectors: [
        ...profile.areaSectors,
        { area: " Kon.Kreuz  MidiTransfer ", sector: "Other" },
      ],
    }),
  ).toThrow("invalid_selection");
  expect(() =>
    compileProfile({
      ...profile,
      aliases: [
        { field: "area", from: "A", to: "B" },
        { field: "area", from: "B", to: "C" },
      ],
    }),
  ).toThrow("invalid_selection");
});
test("profile use case validates before calling an injected repository", async () => {
  const save = jest.fn(async () => ({ version: "new", profile }));
  const repository: ReportingProfileRepository = {
    get: async () => ({ version: "old", profile }),
    save,
  };
  const service = new ReportingProfiles(repository);
  expect(await service.get("reader")).toEqual({ version: "old", profile });
  expect(() => service.save("writer", { version: "old", profile: {} })).toThrow(
    "invalid_selection",
  );
  expect(save).not.toHaveBeenCalled();
  await service.save("writer", { version: "old", profile });
  expect(save).toHaveBeenCalledWith(
    "writer",
    "old",
    expect.objectContaining({ compiled: expect.any(Object) }),
  );
});
test("report use case rejects stale snapshots without infrastructure dependencies", async () => {
  const revision = "a1." + "a".repeat(43),
    query = jest.fn();
  const repository: ReportRepository = { query };
  const service = new OipReports(repository),
    selection = {
      from: "2026-05-01",
      toExclusive: "2026-08-01",
      dimension: "equipment",
      metric: "frequency",
      period: "day",
      revision,
    };
  query.mockResolvedValue({ revision: "a1." + "b".repeat(43) });
  await expect(service.query("reader", selection)).rejects.toThrow(
    "analytics_revision_changed",
  );
  expect(query).toHaveBeenCalledWith(
    "reader",
    expect.objectContaining({ page: 1, search: "", filters: {} }),
  );
  expect(() => reportRequest({ ...selection, from: "2026-02-30" })).toThrow(
    "invalid_selection",
  );
});

test("report selectors reject array coercion instead of changing the requested measure", () => {
  const selection = {
    from: "2026-07-01",
    toExclusive: "2026-07-08",
    dimension: "area",
    period: "day",
    metric: "frequency",
  };
  expect(() => reportRequest({ ...selection, metric: ["frequency"] })).toThrow(
    "invalid_selection",
  );
  expect(() => reportRequest({ ...selection, period: ["day"] })).toThrow(
    "invalid_selection",
  );
});

test("month selection is canonical, bounded and admits only complete valid months", () => {
  const request = {
    from: "2024-02-01",
    toExclusive: "2024-05-01",
    dimension: "sector",
    metric: "frequency",
    period: "day",
  };
  expect(
    reportRequest({ ...request, months: ["2024-04", "2024-02", "2024-04"] })
      .months,
  ).toEqual(["2024-02", "2024-04"]);
  for (const months of [
    [],
    ["2024-13"],
    ["2024-2"],
    ["2024-00"],
    ["2024-01"],
    ["2024-05"],
    [null],
    "2024-02",
    Array(121).fill("2024-02"),
  ]) {
    expect(() => reportRequest({ ...request, months })).toThrow(
      "invalid_selection",
    );
  }
  expect(() =>
    reportRequest({ ...request, from: "2024-02-02", months: ["2024-02"] }),
  ).toThrow("invalid_selection");
  expect(() =>
    reportRequest({
      ...request,
      toExclusive: "2024-04-30",
      months: ["2024-04"],
    }),
  ).toThrow("invalid_selection");
  expect(() =>
    reportRequest({ ...request, executive: true, months: ["2024-02"] }),
  ).toThrow("invalid_selection");
});

test("equipment filters admit 53 codes across five sections up to the picker's 100-code limit", async () => {
  const codes = (length: number) => Array.from({ length }, (_, index) => `=01+11.${index % 5}.01-B${index}`);
  const query = jest.fn().mockResolvedValue({ revision: "r1" });
  const application = new OipReports({ query });
  const input = { from: "2026-01-01", toExclusive: "2026-09-01", months: ["2026-01", "2026-08"],
    dimension: "area", period: "day", metric: "frequency" };
  for (const count of [50, 51, 53, 100]) {
    const filters = { sector: ["Hall A"], area: ["Area A"], equipment: codes(count) };
    await application.query("reader", { ...input, filters });
    expect(query).toHaveBeenLastCalledWith("reader", expect.objectContaining({ filters }));
  }
  expect(() => reportRequest({ ...input, filters: { equipment: codes(100), message: codes(50), type: codes(50) } })).not.toThrow();
  for (const filters of [ { equipment: codes(101) }, { message: codes(51) },
    { equipment: codes(100), message: codes(50), type: codes(50), area: ["Area A"] } ])
    expect(() => reportRequest({ ...input, filters })).toThrow("invalid_selection");
});
