import { SavedEquipmentSearches } from "../src/modules/oip/application/saved-equipment-searches";
import { PgSavedEquipmentSearches } from "../src/modules/oip/adapters/postgres/saved-equipment-searches";
import type { PgReportingProfiles } from "../src/modules/oip/adapters/postgres/reporting-profiles";
import { equipmentSearchSet } from "../src/modules/oip/domain/saved-equipment-search";

const value = { name: "Sensor set", sector: "Hall A", area: "Area A", codes: ["=01+11.01-B1", "=01+11.05-B2"] };
test("saved search validation retains exact literal codes and bounds only named equipment sets", async () => {
  const create = jest.fn().mockResolvedValue(value), list = jest.fn(), remove = jest.fn();
  const app = new SavedEquipmentSearches({ create, list, remove });
  const invalid = [null, [], {}, { ...value, actor: "other" }, { ...value, name: " " },
    { ...value, name: "a".repeat(81) }, { ...value, name: "x\n" }, { ...value, sector: null },
    { ...value, area: "a\0" }, { ...value, codes: [] }, { ...value, codes: ["one", "one"] },
    { ...value, codes: ["", "two"] }, { ...value, codes: [1, 2] }, { ...value, codes: Array(101).fill("x") },
    { ...value, codes: Array.from({ length: 100 }, (_, n) => `${n}${"x".repeat(300)}`) }];
  for (const input of invalid) expect(() => app.create("reader", input)).toThrow("invalid_selection");
  expect(create).not.toHaveBeenCalled();
  await app.create("reader", { ...value, name: " Sensor set " });
  expect(create).toHaveBeenCalledWith("reader", value);
  expect(equipmentSearchSet({ ...value, codes: ["=_%' with punctuation", "=-2"] }).codes[0]).toBe("=_%' with punctuation");
  await app.create("reader", { ...value, codes: ["one"] });
  expect(create).toHaveBeenLastCalledWith("reader", { ...value, codes: ["one"] });
  expect(equipmentSearchSet({ ...value, codes: Array.from({ length: 100 }, (_, n) => `=S${n}`) }).codes).toHaveLength(100);
  expect(() => app.remove("reader", "not-a-uuid")).toThrow("invalid_selection");
  expect(remove).not.toHaveBeenCalled();
  await app.list("reader"); expect(list).toHaveBeenCalledWith("reader");
});

function repository(query: jest.Mock) {
  const run = jest.fn(async (_actor, _write, operation) => operation({ query }));
  const profiles = { run, source: { organizationId: "org", siteId: "site", sourceId: "source" } } as unknown as PgReportingProfiles;
  return { repository: new PgSavedEquipmentSearches(profiles), run };
}
test("PostgreSQL adapters bind every operation to the actor/source, serialize capacity and retain removal tombstones", async () => {
  const row = { id: "b0b48d10-a830-4215-b414-253544105574", ...value, created: new Date("2026-12-04T12:00:00Z") };
  const query = jest.fn().mockResolvedValue({ rows: [row] });
  const { repository: store, run } = repository(query);
  expect(await store.list("reader")).toEqual([{ ...value, id: row.id, createdAt: row.created.toISOString() }]);
  expect(query.mock.calls[0][1]).toEqual(["org", "site", "source", "reader"]);
  expect(query.mock.calls[0][0]).toContain("user_id=$4");
  query.mockClear().mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows: [row] });
  await store.create("reader", value);
  expect(query.mock.calls[0][0]).toContain("pg_advisory_xact_lock");
  expect(query.mock.calls[2][1]).toEqual(["org", "site", "source", "reader", expect.any(String), value.name, value.sector, value.area, JSON.stringify(value.codes)]);
  query.mockClear().mockResolvedValue({ rows: [] });
  await store.remove("reader", row.id);
  expect(query.mock.calls[0][0]).toContain("SET removed_at=");
  expect(query.mock.calls[0][1]).toEqual(["org", "site", "source", "reader", row.id]);
  expect(run.mock.calls.every(call => call[1] === false)).toBe(true);
  run.mockRejectedValueOnce(new Error("denied"));
  await expect(store.list("revoked")).rejects.toThrow("denied");
});
test("personal capacity and duplicate names fail before insertion", async () => {
  for (const [rows, code] of [ [[{ name: "SENSOR SET" }], "saved_search_name_in_use"],
    [Array.from({ length: 50 }, (_, n) => ({ name: `Search ${n}` })), "saved_search_limit"] ] as const) {
    const query = jest.fn().mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows });
    await expect(repository(query).repository.create("reader", value)).rejects.toMatchObject({ code });
    expect(query).toHaveBeenCalledTimes(2);
  }
});
