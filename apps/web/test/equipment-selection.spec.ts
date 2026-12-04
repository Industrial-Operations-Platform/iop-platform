import { canSelectEquipment, equipmentPrefixSelection, mergeEquipmentSelection, toggleEquipment } from "../src/features/analysis/domain/equipment-selection";

const sensor = { code: "=SPACE_%S01", sector: "Hall", area: "Area" };
const motor = { ...sensor, code: "=SPACE_%M01" };
const elsewhere = { ...sensor, area: "Other" };

test('bulk additions retain exact selections without duplicates, location changes or aggregate overflow', () => {
  expect(mergeEquipmentSelection([sensor], [sensor, motor])).toEqual([sensor, motor]);
  expect(mergeEquipmentSelection([sensor], [elsewhere])).toBeUndefined();
  const full = Array.from({ length: 100 }, (_, index) => ({ ...sensor, code: String(index) }));
  expect(mergeEquipmentSelection(full, [full[0]])).toHaveLength(100);
  expect(mergeEquipmentSelection(full, [motor])).toBeUndefined();
  expect(mergeEquipmentSelection([], [])).toEqual([]);
});

test("manual selection retains exact identities and is limited to one location", () => {
  expect(toggleEquipment([sensor], motor)).toEqual([sensor, motor]);
  expect(toggleEquipment([sensor, motor], sensor)).toEqual([motor]);
  expect(toggleEquipment([sensor], elsewhere)).toEqual([sensor]);
  const full = Array.from({ length: 100 }, (_, i) => ({ ...sensor, code: String(i) }));
  expect(canSelectEquipment(full, sensor)).toBe(false);
  expect(toggleEquipment(full, full[0])).toHaveLength(99);
});

test("prefix selection is literal, case insensitive, complete and location specific", () => {
  const contains = { ...sensor, code: "OTHER=SPACE_%S02" };
  const similar = { ...sensor, code: "=SPACEXS03" };
  expect(equipmentPrefixSelection([], [sensor, motor, contains, similar], " =space_% ", false)).toEqual([sensor, motor]);
  expect(equipmentPrefixSelection([], [sensor, motor, elsewhere], "=SPACE", false)).toBeUndefined();
  expect(equipmentPrefixSelection([sensor], [sensor, motor, elsewhere], "=SPACE", false)).toEqual([sensor, motor]);
  expect(equipmentPrefixSelection([sensor], [motor], "=SPACE", true)).toBeUndefined();
  expect(equipmentPrefixSelection([], [sensor], "", false)).toBeUndefined();
  expect(equipmentPrefixSelection([], [contains], "=SPACE", false)).toBeUndefined();
  expect(equipmentPrefixSelection([similar], [sensor, motor], "=SPACE", false)).toEqual([similar, sensor, motor]);
  expect(equipmentPrefixSelection(Array.from({ length: 100 }, (_, i) => ({ ...sensor, code: String(i) })),
    [sensor], "=SPACE", false)).toBeUndefined();
});
