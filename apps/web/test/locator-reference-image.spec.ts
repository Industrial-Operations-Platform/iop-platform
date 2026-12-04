import { replaceReference } from '../src/features/asset-locator/application/reference-image';
import type { Content } from '../src/features/asset-locator/domain/models';

test('reference replacement explicitly retains provisional geometry or starts empty without changing the original', () => {
  const content: Content = { name: 'Area', group: '', referenceId: 'old', locationId: 'area', description: '', calibration: 'surveyed', surveyNote: 'Previous alignment', widthMeters: 20,
    components: [{ id: 'rollers', kind: 'roller-conveyor', label: 'Roller section', x: .4, y: .5, width: .2, depth: .05, height: .02, rotation: 28, elevation: .1, assetId: 'registered', verification: 'surveyed', note: 'Old drawing review', rollerGroups: [{ rollerCount: 8, motorRoller: 3 }] }] };
  const retained = replaceReference(content, 'replacement', true);
  expect(retained.components).toEqual(content.components.map(component => ({ ...component, verification: 'provisional' })));
  expect(retained).toMatchObject({ referenceId: 'replacement', widthMeters: null, scaleEstimate: null, calibration: 'pending', surveyNote: '' });
  expect(replaceReference(content, 'replacement', false).components).toEqual([]);
  expect(content.referenceId).toBe('old'); expect(content.components[0].verification).toBe('surveyed');
});
