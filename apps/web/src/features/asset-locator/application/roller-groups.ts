import { isTransportKind, isRollerKind, rollerGroupLimits, type Component, type ComponentKind, type RollerGroup } from '../domain/models';
import { defaultBeltLayout } from '../domain/multi-belt';
import { defaultJunctionLayout } from '../domain/belt-junction';

export function changeComponentKind(component: Component, kind: ComponentKind): Component {
  const { circularCurve, transportProfile, junctionLayout, rollerCount, rollerGroups, rollerDimensions, beltLayout, ...rest } = component;
  return { ...rest, kind, ...(kind === 'roller-curve' && circularCurve ? { circularCurve: { ...circularCurve } } : {}), ...(isTransportKind(kind) && transportProfile ? { transportProfile: { ...transportProfile } } : {}), ...(isRollerKind(kind) ? { rollerGroups: rollerGroups ?? [], ...(rollerDimensions ? { rollerDimensions } : {}) } : {}),
    ...(kind === 'tapered-roller-curve' ? { rollerCount: rollerCount ?? 16 } : {}),
    ...(kind === 'belt-junction' ? { junctionLayout: { ...(junctionLayout ?? defaultJunctionLayout) } } : {}),
    ...(kind === 'multi-belt' ? { beltLayout: beltLayout ?? defaultBeltLayout(component.depth) } : {}), verification: 'provisional' };
}

/** Resize from the end, keeping surviving drive groups and motor choices. */
export function resizeRollerGroups(groups: readonly RollerGroup[], count: number): RollerGroup[] {
  if (!Number.isSafeInteger(count) || count < 1 || count > rollerGroupLimits.totalRollers)
    throw new RangeError('Choose a roller count between 1 and 256.');
  let remaining = count;
  const next: RollerGroup[] = [];
  for (const group of groups) {
    if (!remaining) break;
    const rollerCount = Math.min(group.rollerCount, remaining);
    next.push({ rollerCount, motorRoller: group.motorRoller !== null && group.motorRoller <= rollerCount ? group.motorRoller : null });
    remaining -= rollerCount;
  }
  for (let index = next.length - 1; index >= 0 && remaining; index--) {
    const extra = Math.min(rollerGroupLimits.rollersPerGroup - next[index].rollerCount, remaining);
    next[index].rollerCount += extra; remaining -= extra;
  }
  while (remaining) {
    const rollerCount = Math.min(rollerGroupLimits.rollersPerGroup, remaining);
    next.push({ rollerCount, motorRoller: null }); remaining -= rollerCount;
  }
  return next;
}

function withGroups(component: Component, groups: RollerGroup[]): Component {
  if (!isRollerKind(component.kind) || groups.length > rollerGroupLimits.groups ||
      groups.reduce((sum, group) => sum + group.rollerCount, 0) > rollerGroupLimits.totalRollers ||
      groups.some(group => !Number.isSafeInteger(group.rollerCount) || group.rollerCount < 1 || group.rollerCount > rollerGroupLimits.rollersPerGroup ||
        (group.motorRoller !== null && (!Number.isSafeInteger(group.motorRoller) || group.motorRoller < 1 || group.motorRoller > group.rollerCount)))) {
    throw new RangeError('Check roller counts and motor assignments within the drive-group limits.');
  }
  return { ...component, rollerGroups: groups, verification: 'provisional' };
}

export function addRollerGroup(component: Component, rollerCount: number): Component {
  return withGroups(component, [...component.rollerGroups ?? [], { rollerCount, motorRoller: null }]);
}

export function canConfigureRollerGroups(groupCount: number, rollersPerGroup: number): boolean {
  return Number.isSafeInteger(groupCount) && groupCount >= 1 && groupCount <= rollerGroupLimits.groups &&
    Number.isSafeInteger(rollersPerGroup) && rollersPerGroup >= 1 && rollersPerGroup <= rollerGroupLimits.rollersPerGroup &&
    groupCount * rollersPerGroup <= rollerGroupLimits.totalRollers;
}

/** Replace the layout within one section, retaining compatible indexed motor choices. */
export function configureRollerGroups(component: Component, groupCount: number, rollersPerGroup: number): Component {
  if (!isRollerKind(component.kind) || !canConfigureRollerGroups(groupCount, rollersPerGroup))
    throw new RangeError('Check roller counts and motor assignments within the drive-group limits.');
  return withGroups(component, Array.from({ length: groupCount }, (_, index) => {
    const motor = component.rollerGroups?.[index]?.motorRoller ?? null;
    return { rollerCount: rollersPerGroup, motorRoller: motor !== null && motor <= rollersPerGroup ? motor : null };
  }));
}

export function editRollerGroup(component: Component, index: number, change: Partial<RollerGroup>): Component {
  if (!component.rollerGroups?.[index]) throw new RangeError('The roller drive group is unavailable.');
  const groups = component.rollerGroups.map((group, position) => {
    if (position !== index) return group;
    const next = { ...group, ...change };
    return change.rollerCount !== undefined && next.motorRoller !== null && next.motorRoller > next.rollerCount ? { ...next, motorRoller: null } : next;
  });
  return withGroups(component, groups);
}

export function removeRollerGroup(component: Component, index: number): Component {
  if (!component.rollerGroups?.[index]) throw new RangeError('The roller drive group is unavailable.');
  return withGroups(component, component.rollerGroups.filter((_, position) => position !== index));
}

/** Connections stop at group boundaries; motor numbers are local and one-based. */
export function rollerLayout(groups: readonly RollerGroup[]) {
  let count = 0;
  const motorIndexes: number[] = [], connections: number[] = [];
  for (const group of groups) {
    if (group.motorRoller !== null) motorIndexes.push(count + group.motorRoller - 1);
    for (let index = 0; index < group.rollerCount - 1; index++) connections.push(count + index);
    count += group.rollerCount;
  }
  return { count, motorIndexes, connections };
}
