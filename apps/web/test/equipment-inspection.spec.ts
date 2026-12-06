import { inspectFamilyEquipment } from '../src/features/analysis/application/equipment-inspection';
import { familySelection } from './fixtures/equipment-family';

test('inspection keeps the complete original family and its filters separate from one equipment reporting day', () => {
  const general = { ...familySelection, search: 'source filter', filters: { ...familySelection.filters, message: ['Jam'] } };
  const period = { ...general, from: '2026-11-02', toExclusive: '2026-11-03', months: ['2026-11'], revision: 'r1' };
  const original = JSON.parse(JSON.stringify(general));
  const inspection = inspectFamilyEquipment(general, period, '=ZONE-M1');
  expect(inspection.general).toEqual(original);
  expect(inspection.detail).toMatchObject({ from: '2026-11-02', toExclusive: '2026-11-03', months: ['2026-11'],
    search: 'source filter', filters: { sector: ['Hall A'], area: ['Area A'], equipment: ['=ZONE-M1'], message: ['Jam'] } });
  expect(general).toEqual(original); expect(inspection.detail.page).toBe(1);
});
test('equipment outside the current selected family cannot create a detail context', () => {
  expect(() => inspectFamilyEquipment(familySelection, familySelection, 'Other equipment')).toThrow('Choose equipment from the current family.');
});
