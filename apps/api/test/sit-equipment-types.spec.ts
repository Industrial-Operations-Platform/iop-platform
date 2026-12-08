import { sitElectricalClasses, sitEquipmentType } from '../src/host/adapters/sit-equipment-types';

test('manual classification uses complete electrical classes in the configured source only', () => {
  const classify = sitEquipmentType({ organizationId: 'local-org', siteId: 'local-site', sourceId: 'hitliste' });
  for (const [code, name] of Object.entries(sitElectricalClasses))
    expect(classify(`=P74+74.53.05-${code}4770.2`)).toBe(name);
  expect(classify('=P74+74_53_05-B611.6')).toBe('Photoelectric / proximity sensor / PPI');
  expect(classify('=01+AK01-KM1:A1')).toBe('Motor contactor');
  for (const code of ['=P74+74.53.05-ZZ1', '=P74+74.53.05', 'unrelated-B1', '=P74+74.53.05-BT']) expect(classify(code)).toBe('');
  expect(sitEquipmentType({ organizationId: 'other', siteId: 'local-site', sourceId: 'hitliste' })('=01+11.07.01-M1')).toBe('');
});
