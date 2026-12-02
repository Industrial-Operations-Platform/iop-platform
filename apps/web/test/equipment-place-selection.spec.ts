import { AnalysisWorkspace, type AnalysisGateway } from "../src/features/analysis/application/workspace";
import { SitEquipmentInterpreter } from "../src/features/analysis/adapters/hitliste/sit-designation";

const anchor = { code: "=01+11.07.01-M1:A1", sector: "Hall", area: "Area" };
const at = (code: string) => ({ ...anchor, code });
function setup(equipment: jest.Mock) {
  const report = jest.fn();
  return { app: new AnalysisWorkspace({ equipment, report } as unknown as AnalysisGateway, undefined, new SitEquipmentInterpreter()), report };
}
test("same-place lookup unites both notations while excluding adjacent places, other installations and other contexts", async () => {
  const sensor = at("=01+11.07.01-B130.2"), connection = at("=01+11_07_01-M1:A2");
  const equipment = jest.fn().mockResolvedValueOnce({ values: [anchor, sensor,
    at("=01+11.07.010-M1"), at("=02+11.07.01-B1"), { ...sensor, area: "Other" }, { ...sensor, sector: "Other" }], more: false })
    .mockResolvedValueOnce({ values: [connection, sensor], more: false });
  const { app, report } = setup(equipment);
  expect(await app.equipmentAtSamePlace(anchor)).toEqual([anchor, sensor, connection]);
  expect(equipment.mock.calls).toEqual([["=01+11.07.01"], ["=01+11_07_01"]]);
  expect(report).not.toHaveBeenCalled();
});
test("truncation, lookup failure, an over-budget union and unknown codes cannot produce a partial family", async () => {
  const equipment = jest.fn().mockResolvedValue({ values: [anchor], more: true });
  const { app } = setup(equipment);
  await expect(app.equipmentAtSamePlace(anchor)).rejects.toThrow("incomplete");
  equipment.mockRejectedValueOnce(new Error("unavailable"));
  await expect(app.equipmentAtSamePlace(anchor)).rejects.toThrow("unavailable");
  equipment.mockResolvedValue({ values: Array.from({ length: 101 }, (_, index) => at(`=01+11.07.01-M${index}`)), more: false });
  await expect(app.equipmentAtSamePlace(anchor)).rejects.toThrow("100-equipment");
  equipment.mockResolvedValue({ values: [], more: false });
  await expect(app.equipmentAtSamePlace(anchor)).rejects.toThrow("No imported equipment");
  const calls = equipment.mock.calls.length;
  await expect(app.equipmentAtSamePlace(at("unknown"))).rejects.toThrow("no recognised place");
  expect(equipment).toHaveBeenCalledTimes(calls);
  const generic = new AnalysisWorkspace({ equipment } as unknown as AnalysisGateway);
  expect(generic.canInterpretEquipment).toBe(false);
  await expect(generic.equipmentAtSamePlace(anchor)).rejects.toThrow("no recognised place");
});
