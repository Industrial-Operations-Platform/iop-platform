import { rollerGroupLimits, type Component, type RollerGroup } from '../domain/models';
import { displayedRollerCount, rollerPathLength } from '../domain/roller-spacing';
import { fromMeters, toMeters, type MetricScale } from '../domain/measurements';

export function curveRollerMeasurements(component: Component, scale: MetricScale) {
  if (component.kind !== 'roller-curve' && component.kind !== 'roller-s-curve')
    throw new RangeError('Choose a motorized roller curve.');
  const width = toMeters(component.width, 'width', scale), depth = toMeters(component.depth, 'depth', scale);
  const band = Math.min(width, depth) * (component.kind === 'roller-curve' ? .5 : .4);
  const length = rollerPathLength(component.kind, width, depth);
  const count = displayedRollerCount(component.rollerGroups ?? [], length, band,
    component.rollerDimensions ? toMeters(component.rollerDimensions.diameter, 'height', scale) : undefined);
  return { length, count, spacing: length / count };
}

/** Resize from the end, keeping surviving drive groups and their motor choices. */
function withCurveGroups(component: Component, count: number, scale: MetricScale): Component {
  if (!['roller-curve', 'roller-s-curve'].includes(component.kind) || !Number.isSafeInteger(count) || count < 1 || count > rollerGroupLimits.totalRollers)
    throw new RangeError('Choose a curve roller count between 1 and 256.');
  let remaining = count;
  const groups: RollerGroup[] = [];
  for (const group of component.rollerGroups ?? []) {
    if (!remaining) break;
    const rollerCount = Math.min(group.rollerCount, remaining);
    groups.push({ rollerCount, motorRoller: group.motorRoller !== null && group.motorRoller <= rollerCount ? group.motorRoller : null });
    remaining -= rollerCount;
  }
  for (let index = groups.length - 1; index >= 0 && remaining; index--) {
    const extra = Math.min(remaining, rollerGroupLimits.rollersPerGroup - groups[index].rollerCount);
    groups[index].rollerCount += extra;
    remaining -= extra;
  }
  while (remaining) {
    const rollerCount = Math.min(remaining, rollerGroupLimits.rollersPerGroup);
    groups.push({ rollerCount, motorRoller: null });
    remaining -= rollerCount;
  }
  const band = Math.min(toMeters(component.width, 'width', scale), toMeters(component.depth, 'depth', scale)) * (component.kind === 'roller-curve' ? .5 : .4);
  return { ...component, rollerGroups: groups, rollerDimensions: component.rollerDimensions ?? {
    diameter: component.height, length: fromMeters(band * .8, 'depth', scale),
  }, verification: 'provisional' };
}

export function curveRollerCountBounds(component: Component, scale: MetricScale) {
  const { count } = curveRollerMeasurements(component, scale);
  return { min: Math.max(1, Math.ceil(Math.max(.001 / component.width, .001 / component.depth) * count - 1e-9)),
    max: Math.min(256, Math.floor(Math.min(1 / component.width, 1 / component.depth) * count + 1e-9)) };
}

/** Changing count extends or shortens the curve while preserving its center pitch. */
export function withCurveRollerCount(component: Component, count: number, scale: MetricScale): Component {
  const current = curveRollerMeasurements(component, scale), bounds = curveRollerCountBounds(component, scale);
  if (!Number.isSafeInteger(count) || count < bounds.min || count > bounds.max)
    throw new RangeError('The roller count must fit the scene dimensions.');
  const next = withCurveGroups(component, count, scale), factor = count / current.count;
  return { ...next, width: Math.max(.001, Math.min(1, component.width * factor)), depth: Math.max(.001, Math.min(1, component.depth * factor)) };
}

/** Whole rollers fill the curve with half a pitch of clearance at either end. */
export function withCurveRollerSpacing(component: Component, spacing: number, scale: MetricScale): Component {
  const { length } = curveRollerMeasurements(component, scale);
  if (!Number.isFinite(spacing) || spacing < length / rollerGroupLimits.totalRollers || spacing > length)
    throw new RangeError('Choose a spacing that fits between 1 and 256 curve rollers.');
  return withCurveGroups(component, Math.max(1, Math.min(rollerGroupLimits.totalRollers, Math.round(length / spacing))), scale);
}

/** Group edits use the same count/length relationship as the total-count control. */
export function withCurveDriveGroups(component: Component, edited: Component, scale: MetricScale): Component {
  const count = (edited.rollerGroups ?? []).reduce((sum, group) => sum + group.rollerCount, 0);
  const before = (component.rollerGroups ?? []).reduce((sum, group) => sum + group.rollerCount, 0);
  if (!count || count === before) return edited;
  return { ...withCurveRollerCount(component, count, scale), rollerGroups: edited.rollerGroups };
}
