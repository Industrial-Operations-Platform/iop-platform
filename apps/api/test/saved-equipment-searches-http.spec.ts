import "reflect-metadata";
import { Test } from "@nestjs/testing";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { PlatformController } from "../src/host/controller";
import { configureApplication } from "../src/host/application";
import { PLATFORM_RUNTIME } from "../src/host/runtime";
import { SavedEquipmentSearches } from "../src/modules/oip/application/saved-equipment-searches";
import { SavedEquipmentSearchError, type SavedEquipmentSearch } from "../src/modules/oip/domain/saved-equipment-search";
import { SiteAccessDeniedError, AuthorizationUnavailableError } from "../src/persistence/site-operation";
import { OipReports } from "../src/modules/oip/application/reporting";

describe("personal equipment searches HTTP", () => {
  let app: INestApplication, actor = "reader", unavailable = false;
  const searches = new Map<string, SavedEquipmentSearch[]>();
  const id = "83ff1bf2-313a-4761-8226-b33ca15aa454";
  const input = { name: "Selected sensors", sector: "Hall A", area: "Area A",
    codes: Array.from({ length: 53 }, (_, n) => `=01+11.${n % 5}.01-B${n}`) };
  function authorize(current: string) {
    if (unavailable) throw new AuthorizationUnavailableError();
    if (current === "revoked") throw new SiteAccessDeniedError();
  }
  beforeAll(async () => {
    const savedEquipmentSearches = new SavedEquipmentSearches({
      list: async current => { authorize(current); return searches.get(current) ?? []; },
      create: async (current, value) => {
        authorize(current);
        if (searches.get(current)?.some(search => search.name === value.name)) throw new SavedEquipmentSearchError("saved_search_name_in_use");
        const saved = { ...value, id, createdAt: "2026-12-04T12:00:00.000Z" };
        searches.set(current, [...(searches.get(current) ?? []), saved]); return saved;
      },
      remove: async (current, target) => { authorize(current); searches.set(current, (searches.get(current) ?? []).filter(search => search.id !== target)); },
    });
    const reports = new OipReports({ query: async (current, selection) => {
      authorize(current); return { revision: "r1", selection } as never;
    } });
    const module = await Test.createTestingModule({ controllers: [PlatformController], providers: [
      { provide: PLATFORM_RUNTIME, useValue: { savedEquipmentSearches, reports, actor: async () => actor } },
    ] }).compile();
    app = module.createNestApplication({ logger: false }); configureApplication(app); await app.init();
  });
  afterAll(async () => app.close());
  afterEach(() => { actor = "reader"; unavailable = false; searches.clear(); });
  const call = (method: "get" | "post", path = "") => request(app.getHttpServer())[method]("/api/v1/analytics/equipment-searches" + path);

  test("53-code selections survive save/list/remove without copying report restrictions", async () => {
    const saved = (await call("post").send(input).expect(201)).body;
    expect(saved.codes).toEqual(input.codes);
    expect((await call("get").expect(200)).body).toEqual([saved]);
    actor = "other";
    expect((await call("get").expect(200)).body).toEqual([]);
    await call("post", `/${id}/remove`).send({}).expect(201);
    actor = "reader";
    expect((await call("get").expect(200)).body).toHaveLength(1);
    await call("post").send(input).expect(409);
    await call("post", `/${id}/remove`).send({}).expect(201);
    expect((await call("get").expect(200)).body).toEqual([]);
  });
  test("current permissions, malformed references and persistence failures use sanitized errors", async () => {
    await call("post").send({ ...input, userId: "other" }).expect(400);
    await call("post").send({ ...input, codes: [] }).expect(400);
    await call("post", "/bad/remove").send({}).expect(400);
    actor = "revoked";
    await call("get").expect(403); await call("post").send(input).expect(403);
    await call("post", `/${id}/remove`).send({}).expect(403);
    actor = "reader"; unavailable = true;
    expect((await call("get").expect(503)).body.code).toBe("persistence_unavailable");
  });
  test("single-equipment searches can be saved successively and listed together", async () => {
    for (const name of ["First search", "Second search"]) {
      const saved = (await call("post").send({ ...input, name, codes: [input.codes[0]] }).expect(201)).body;
      expect(saved.codes).toEqual([input.codes[0]]);
    }
    expect((await call("get").expect(200)).body.map((search: SavedEquipmentSearch) => search.name))
      .toEqual(["First search", "Second search"]);
  });
  test("the report endpoint accepts the entire 53-code selection and rejects 101", async () => {
    const selection = { from: "2026-01-01", toExclusive: "2026-09-01", months: ["2026-01", "2026-08"],
      dimension: "area", period: "day", metric: "frequency",
      filters: { sector: [input.sector], area: [input.area], equipment: input.codes } };
    const response = await request(app.getHttpServer()).post("/api/v1/analytics/report").send(selection).expect(201);
    expect(response.body.selection.filters.equipment).toEqual(input.codes);
    await request(app.getHttpServer()).post("/api/v1/analytics/report")
      .send({ ...selection, filters: { equipment: Array.from({ length: 101 }, (_, n) => `=S${n}`) } }).expect(400);
  });
});
