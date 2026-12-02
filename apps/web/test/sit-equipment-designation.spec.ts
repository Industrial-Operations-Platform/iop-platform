import { hitlisteEquipmentInterpreter, SitEquipmentInterpreter, sitComponentClasses } from "../src/features/analysis/adapters/hitliste/sit-designation";
import { german } from "../src/localization/de";

const interpreter = new SitEquipmentInterpreter();
test("manual examples preserve installation, place, class, identifier and connection meanings", () => {
  expect(interpreter.describe("=01+11.07.01-M1:A1")).toMatchObject({ installation: "01", place: "11.07.01",
    placeKey: "=01+11.07.01", classCode: "M", classLabel: "Motor", componentReference: "M1",
    componentKey: "=01+11.07.01-M1", identifier: "1", identifierLabel: "Sequence number", connection: "A1" });
  expect(interpreter.describe("=01+11.07.01-B130.2")).toMatchObject({ classCode: "B",
    classLabel: "Photoelectric / proximity sensor / PPI", identifier: "130.2", identifierLabel: "Controller address" });
  const dotted = interpreter.describe("=01+35.01.16-M1")!, underscored = interpreter.describe("=01+35_01_16-M1")!;
  expect(underscored.place).toBe("35_01_16");
  expect(underscored.placeKey).toBe(dotted.placeKey);
  expect(underscored.componentKey).toBe(dotted.componentKey);
  expect(interpreter.placeSearches(underscored)).toEqual(["=01+35.01.16", "=01+35_01_16"]);
});
test.each([
  ["BT", "Control unit"], ["KM", "Motor contactor"], ["KN", "Emergency-stop relay"],
  ["SC", "Scanner / code reader"], ["TN", "AS-i participant"], ["USC", "Scanner connection box"], ["XS", "Socket / plug"],
])("the complete %s class has its own meaning", (code, meaning) => {
  expect(interpreter.describe(`=01+11.07.01-${code}1`)?.classLabel).toBe(meaning);
});
test("all supplied legend classes have German resources, without turning an unknown prefix into B or M", () => {
  const supplied = "A B BT E F G H K KA KE KM KN KK M PB Q S SC SD SN SL SS ST SW T TN U USC VT X XS".split(" ");
  expect(Object.keys(sitComponentClasses).sort()).toEqual(supplied.sort());
  for (const label of Object.values(sitComponentClasses)) expect(german[label]).toBeDefined();
  expect(interpreter.describe("=01+11.07.01-BE173")).toMatchObject({ classCode: "BE", classLabel: undefined });
  expect(interpreter.describe("=CCM+77.11.86")).toMatchObject({ installation: "CCM", placeKey: "=CCM+77.11.86", classCode: undefined });
});
test("cabinet locations and documented terminal voltage classes remain different from component classes", () => {
  for (const [place, meaning] of [["AK01", "Connection / node box"], ["E01", "Supply field"], ["M01", "Motor field"], ["S01", "Control field"]])
    expect(interpreter.describe(`=01+${place}-M1`)).toMatchObject({ placeKind: meaning, classLabel: "Motor" });
  expect(interpreter.describe("=01+AK01-X101")?.voltageClass).toBe("24 V");
  expect(interpreter.describe("=01+AK01-X201")?.voltageClass).toBe("230/400 V");
  expect(interpreter.describe("=01+AK01-X301")?.voltageClass).toBeUndefined();
  expect(interpreter.describe("=01+AK01-XS101")?.voltageClass).toBeUndefined();
});
test("unrecognised forms and adjacent/other-installation places are never silently merged", () => {
  for (const code of ["SENSOR-M1", "=MS08", "=01+11_07.01-M1", "=01+11.07.01-M1\n", "x".repeat(201)])
    expect(interpreter.describe(code)).toBeUndefined();
  const place = interpreter.describe("=01+11.07.01-M1")!.placeKey;
  expect(interpreter.describe("=01+11.07.010-M1")!.placeKey).not.toBe(place);
  expect(interpreter.describe("=02+11.07.01-M1")!.placeKey).not.toBe(place);
});
test("the supplied convention is bound to an exact source scope and fresh session instance", () => {
  const scope = { organizationId: "local-org", siteId: "local-site", sourceId: "hitliste", siteTimeZone: "UTC" };
  expect(hitlisteEquipmentInterpreter(scope)).toBeDefined();
  expect(hitlisteEquipmentInterpreter(scope)).not.toBe(hitlisteEquipmentInterpreter(scope));
  expect(hitlisteEquipmentInterpreter(null)).toBeUndefined();
  for (const field of ["organizationId", "siteId", "sourceId"])
    expect(hitlisteEquipmentInterpreter({ ...scope, [field]: "other" })).toBeUndefined();
});
