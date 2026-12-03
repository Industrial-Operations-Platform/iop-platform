import { withTemplateDimensions } from '../src/features/asset-locator/application/template-dimensions';
import { changeComponentKind } from '../src/features/asset-locator/application/roller-groups';
import { metricScale, toMeters } from '../src/features/asset-locator/domain/measurements';
import type { Component } from '../src/features/asset-locator/domain/models';
const base: Component = { id: 'new', kind: 'conveyor', label: 'Draft', x: .4, y: .6, rotation: 35, width: .25, depth: .035, height: .025, elevation: null, assetId: '', verification: 'provisional', note: '' };
const defaults = { conveyorLengthMeters: 1, conveyorWidthMeters: .52, conveyorBodyHeightMeters: .1, conveyorSurfaceHeightMeters: .65, rollerDiameterMeters: .05, rollerLengthMeters: .45 };

test.each([1, 1.88, 2.5])('metric templates respect scene aspect %s and distinguish body from transport surface', aspect => {
  const scale = metricScale(45, aspect)!;
  const belt = withTemplateDimensions(base, defaults, scale);
  expect(toMeters(belt.width, 'width', scale)).toBeCloseTo(1);
  expect(toMeters(belt.depth, 'depth', scale)).toBeCloseTo(.52);
  expect(toMeters(belt.height, 'height', scale)).toBeCloseTo(.1);
  expect(toMeters(belt.elevation! + belt.height, 'elevation', scale)).toBeCloseTo(.65);
  for (const kind of ['roller-conveyor', 'roller-curve', 'roller-s-curve'] as const) {
    const roller = withTemplateDimensions({ ...base, kind, rollerGroups: [] }, defaults, scale);
    expect(toMeters(roller.rollerDimensions!.diameter, 'height', scale)).toBeCloseTo(.05);
    expect(toMeters(roller.rollerDimensions!.length, 'depth', scale)).toBeCloseTo(.45);
    expect(toMeters(roller.elevation! + roller.height, 'elevation', scale)).toBeCloseTo(.65);
    expect(roller.rollerGroups).toEqual([]);
    expect(changeComponentKind(roller, 'roller-curve').rollerDimensions).toEqual(roller.rollerDimensions);
    expect(changeComponentKind(roller, 'conveyor')).not.toHaveProperty('rollerDimensions');
  }
  expect(base.elevation).toBeNull();
});

test('unconfigured/unscaled/nontransport templates retain legacy geometry and unsuitable scales are explicit', () => {
  expect(withTemplateDimensions(base)).toBe(base);
  expect(withTemplateDimensions(base, defaults)).toBe(base);
  const motor = { ...base, kind: 'motor' as const };
  expect(withTemplateDimensions(motor, defaults, metricScale(45))).toBe(motor);
  expect(() => withTemplateDimensions(base, defaults, metricScale(10000))).toThrow(/scene scale/);
});
