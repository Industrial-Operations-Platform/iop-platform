import { equipmentGroups } from "../src/features/analysis/domain/equipment-groups";
import { SitEquipmentInterpreter } from "../src/features/analysis/adapters/hitliste/sit-designation";

const interpreter = new SitEquipmentInterpreter();
const describe = (code: string) => interpreter.describe(code);
const members = [
  { code: "=01+11.07.01-M1:A1", frequency: 3, seconds: 60 },
  { code: "=01+11_07_01-M1:A2", frequency: 2, seconds: 120 },
  { code: "=01+11.07.01-B130.2", frequency: 5, seconds: 300 },
  { code: "=01+11.07.010-SC1", frequency: 1, seconds: 120 },
  { code: "=02+11.07.01-KM1", frequency: 1, seconds: 0 },
  { code: "unrecognised", frequency: 1, seconds: 0 },
];
test("place groups keep complete installation/location boundaries and exact source measures", () => {
  const groups = equipmentGroups(members, "place", describe);
  expect(groups).toHaveLength(4);
  expect(groups[0]).toMatchObject({ key: "=01+11.07.01", frequency: 10, minutes: 8, codes: 3 });
  expect(groups.reduce((sum, group) => sum + group.frequency, 0)).toBe(13);
  expect(groups.reduce((sum, group) => sum + group.seconds, 0)).toBe(600);
});
test("class summaries distinguish sensor, motor, motor contactor and scanner without classifying unknowns", () => {
  const groups = equipmentGroups(members, "class", describe);
  expect(groups.find(group => group.key === "B")).toMatchObject({ label: "Photoelectric / proximity sensor / PPI", minutes: 5 });
  expect(groups.find(group => group.key === "M")).toMatchObject({ label: "Motor", frequency: 5, minutes: 3 });
  expect(groups.find(group => group.key === "KM")).toMatchObject({ label: "Motor contactor", frequency: 1 });
  expect(groups.find(group => group.key === "")).toMatchObject({ label: "Unclassified", frequency: 1 });
});
test("component summaries combine connection variants while retaining their additive source counts", () => {
  const groups = equipmentGroups(members, "component", describe);
  expect(groups.find(group => group.key === "=01+11.07.01-M1")).toMatchObject({ codes: 2, frequency: 5, minutes: 3, minutesShare: 30 });
  expect(equipmentGroups([{ ...members[0], frequency: 0, seconds: 0 }], "class", describe)[0]).toMatchObject({ frequencyShare: null, minutesShare: null });
});
