import { addRollerGroup, changeComponentKind, editRollerGroup, removeRollerGroup, rollerLayout } from '../src/features/asset-locator/application/roller-groups';
import type { Component } from '../src/features/asset-locator/domain/models';

const component: Component = { id: 'section', kind: 'roller-conveyor', label: 'Reviewed section', x: .4, y: .5, elevation: .1, rotation: 90, width: .4, depth: .08, height: .03, assetId: 'asset-a', verification: 'surveyed', note: 'Retained source evidence' };

test('separate 8/10 groups connect internally and assign only explicitly selected motors', () => {
  const grouped = addRollerGroup(addRollerGroup(component, 8), 10);
  expect(grouped.rollerGroups).toEqual([{ rollerCount: 8, motorRoller: null }, { rollerCount: 10, motorRoller: null }]);
  expect(rollerLayout(grouped.rollerGroups!)).toMatchObject({ count: 18, motorIndexes: [] });
  const assigned = editRollerGroup(editRollerGroup(grouped, 0, { motorRoller: 4 }), 1, { motorRoller: 2 });
  const layout = rollerLayout(assigned.rollerGroups!);
  expect(layout.motorIndexes).toEqual([3, 9]);
  expect(layout.connections).toEqual([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  expect(assigned).toMatchObject({ ...component, verification: 'provisional' });
  expect(component).not.toHaveProperty('rollerGroups');
  expect(grouped.rollerGroups?.every(group => group.motorRoller === null)).toBe(true);
});

test('clearing, resizing and removing a group never transfers its motor assignment', () => {
  const grouped = editRollerGroup(addRollerGroup(addRollerGroup(component, 8), 10), 0, { motorRoller: 8 });
  const cleared = editRollerGroup(grouped, 0, { motorRoller: null });
  expect(rollerLayout(cleared.rollerGroups!).connections).toHaveLength(16);
  expect(rollerLayout(cleared.rollerGroups!).motorIndexes).toEqual([]);
  const resized = editRollerGroup(grouped, 0, { rollerCount: 4 });
  expect(resized.rollerGroups?.[0]).toEqual({ rollerCount: 4, motorRoller: null });
  const removed = removeRollerGroup(grouped, 0);
  expect(removed.rollerGroups).toEqual([{ rollerCount: 10, motorRoller: null }]);
  expect(removeRollerGroup(removed, 0).rollerGroups).toEqual([]);
  expect(rollerLayout([])).toEqual({ count: 0, motorIndexes: [], connections: [] });
});

test('type changes clear roller-only configuration and group edits enforce finite bounds', () => {
  const assigned = editRollerGroup(addRollerGroup(component, 8), 0, { motorRoller: 5 });
  const belt = changeComponentKind(assigned, 'conveyor');
  expect(belt).not.toHaveProperty('rollerGroups');
  expect(changeComponentKind(belt, 'roller-conveyor').rollerGroups).toEqual([]);
  for (const rollerCount of [0, 65, 8.5, NaN, Infinity]) expect(() => addRollerGroup(component, rollerCount)).toThrow(RangeError);
  for (const motorRoller of [0, 9, 2.5, NaN, Infinity]) expect(() => editRollerGroup(assigned, 0, { motorRoller })).toThrow(RangeError);
  expect(() => addRollerGroup(belt, 8)).toThrow(RangeError);
  expect(() => editRollerGroup(component, 0, { motorRoller: 1 })).toThrow(RangeError);
  expect(() => removeRollerGroup(component, 0)).toThrow(RangeError);
  const full = { ...component, rollerGroups: Array.from({ length: 4 }, () => ({ rollerCount: 64, motorRoller: null })) };
  expect(() => addRollerGroup(full, 8)).toThrow(RangeError);
  const many = { ...component, rollerGroups: Array.from({ length: 32 }, () => ({ rollerCount: 2, motorRoller: null })) };
  expect(() => addRollerGroup(many, 8)).toThrow(RangeError);
});

test('custom and single-roller groups retain motor assignments across both curved variants', () => {
  const custom = editRollerGroup(addRollerGroup(addRollerGroup(addRollerGroup(component, 1), 6), 11), 0, { motorRoller: 1 });
  expect(rollerLayout(custom.rollerGroups!)).toMatchObject({ count: 18, motorIndexes: [0] });
  expect(rollerLayout(custom.rollerGroups!).connections).not.toContain(0);
  const corner = changeComponentKind(custom, 'roller-curve');
  const opposing = changeComponentKind(corner, 'roller-s-curve');
  expect(corner.rollerGroups).toEqual(custom.rollerGroups);
  expect(opposing.rollerGroups).toEqual(custom.rollerGroups);
  expect(changeComponentKind(opposing, 'photoelectric-sensor')).not.toHaveProperty('rollerGroups');
});
