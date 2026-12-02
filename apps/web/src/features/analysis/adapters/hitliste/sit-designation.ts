import type { DemoScope } from "../../domain/models";
import type { EquipmentDesignation } from "../../domain/equipment-designation";
import type { EquipmentInterpreter } from "../../application/equipment-interpretation";

/** Owner-supplied SIT manual, sections 1.2.1–1.2.3; not a universal IEC classification. */
export const sitComponentClasses: Readonly<Record<string, string>> = {
  A: "Control assembly", B: "Photoelectric / proximity sensor / PPI", BT: "Control unit",
  E: "Fan / heater", F: "Fuse", G: "Power supply", H: "Signalling device / lamp / horn / operator panel",
  K: "Auxiliary contactor / relay", KA: "Output coupling relay", KE: "Input coupling relay",
  KM: "Motor contactor", KN: "Emergency-stop relay", KK: "Junction box", M: "Motor",
  PB: "Profibus participant", Q: "Circuit breaker / disconnector", S: "Switch / pushbutton",
  SC: "Scanner / code reader", SD: "Pressure monitor", SN: "Emergency-stop pushbutton / pull cord",
  SL: "Illuminated pushbutton", SS: "Key switch", ST: "Key-operated pushbutton",
  SW: "Selector switch / pushbutton", T: "Transformer", TN: "AS-i participant",
  U: "Inverter / converter", USC: "Scanner connection box", VT: "Distribution",
  X: "Terminal strip / junction box", XS: "Socket / plug",
};
const cabinetFields: Readonly<Record<string, string>> = {
  AK: "Connection / node box", E: "Supply field", M: "Motor field", S: "Control field",
};

export class SitEquipmentInterpreter implements EquipmentInterpreter {
  describe(code: string): EquipmentDesignation | undefined {
    if (code.length > 200) return undefined;
    const match = /^=([A-Za-z0-9]+)\+([A-Za-z][A-Za-z0-9]*|\d+(?:\.\d+)*|\d+(?:_\d+)*)(?:-([A-Z]+)([0-9][A-Za-z0-9.]*)(?::([A-Za-z0-9.]+))?)?$/.exec(code);
    if (!match) return undefined;
    const [, installation, place, classCode, identifier, connection] = match;
    const normalizedPlace = place.replaceAll("_", ".");
    const placeKey = `=${installation}+${normalizedPlace}`;
    const field = /^([A-Z]+)\d+$/.exec(place)?.[1];
    const componentReference = classCode ? `${classCode}${identifier}` : undefined;
    return { installation, place, placeKey, placeKind: field ? cabinetFields[field] : undefined,
      classCode, classLabel: sitComponentClasses[classCode], componentReference,
      identifier, identifierLabel: classCode === "B" ? "Controller address" : classCode === "M" ? "Sequence number" : "Source identifier",
      componentKey: componentReference ? `${placeKey}-${componentReference}` : undefined,
      connection, voltageClass: classCode === "X" ? ({ "1": "24 V", "2": "230/400 V" } as const)[identifier[0] as "1" | "2"] : undefined };
  }
  placeSearches(designation: EquipmentDesignation): string[] {
    return [...new Set([designation.placeKey, designation.placeKey.replaceAll(".", "_")])];
  }
}

/** Explicit portable source bindings, recreated for each current verified session. */
export function hitlisteEquipmentInterpreter(scope: DemoScope | null | undefined): EquipmentInterpreter | undefined {
  const bindings = [
    ["local-org", "local-site", "hitliste"],
    ["org-demo", "site-demo", "source-demo"],
  ];
  return scope && bindings.some(([organization, site, source]) => scope.organizationId === organization &&
    scope.siteId === site && scope.sourceId === source) ? new SitEquipmentInterpreter() : undefined;
}
