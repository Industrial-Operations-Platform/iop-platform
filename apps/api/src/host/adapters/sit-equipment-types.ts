/** Owner-supplied SIT electrical layout manual, section 1.2.2 (page 7). */
export const sitElectricalClasses: Readonly<Record<string, string>> = {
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
export function sitEquipmentType(scope: { organizationId: string; siteId: string; sourceId?: string }): (code: string) => string {
  const supported = [['local-org', 'local-site', 'hitliste'], ['org-demo', 'site-demo', 'source-demo']]
    .some(([organization, site, source]) => scope.organizationId === organization && scope.siteId === site && scope.sourceId === source);
  return code => {
    if (!supported || code.length > 200) return '';
    const match = /^=[A-Za-z0-9]+\+(?:[A-Za-z][A-Za-z0-9]*|\d+(?:[._]\d+)*)-([A-Z]+)[0-9][A-Za-z0-9.]*(?::[A-Za-z0-9.]+)?$/.exec(code);
    return match ? sitElectricalClasses[match[1]] ?? '' : '';
  };
}
