import { circularCurveGeometry, circularMinimumCount, circularRollerCount, circularRollerSpacing, validCircularCurve } from '../domain/circular-curve';
import { sceneUnits, type MetricScale } from '../domain/measurements';
import { resizeRollerGroups } from './roller-groups';
import type { CircularCurve, Component } from '../domain/models';

export function circularCurveCount(component: Component): number {
  const profile = component.circularCurve!;
  return component.rollerGroups?.reduce((sum, group) => sum + group.rollerCount, 0) ||
    Math.max(circularMinimumCount(profile), Math.min(256, Math.floor(circularCurveGeometry(profile).length / (profile.rollerDiameter * 1.3))));
}

export function withCircularCurve(component: Component, profile: CircularCurve, scale: MetricScale, count?: number): Component {
  if (component.kind !== 'roller-curve' || !validCircularCurve(profile) || profile.rollerDiameter > component.height * (sceneUnits.vertical / sceneUnits.width))
    throw new RangeError('Check the circular curve angle, radius and roller measurements.');
  const bounds = circularCurveGeometry(profile);
  if (bounds.width > 1 || bounds.depth * scale.width / scale.depth > 1)
    throw new RangeError('The circular curve must fit within the scene dimensions.');
  const previous = component.circularCurve;
  const spacing = previous ? circularRollerSpacing(previous, circularCurveCount(component)) : profile.rollerDiameter * 1.3;
  const minimum = circularMinimumCount(profile);
  const fitted = count ?? circularRollerCount(profile, Math.max(circularRollerSpacing(profile, 256), Math.min(circularRollerSpacing(profile, minimum), spacing)));
  if (!Number.isSafeInteger(fitted) || fitted < minimum || fitted > 256)
    throw new RangeError('Choose a valid whole roller count for the circular curve.');
  const { rollerDimensions: _legacy, ...rest } = component;
  return { ...rest, circularCurve: { ...profile }, width: Math.max(.001, bounds.width), depth: Math.max(.001, bounds.depth * scale.width / scale.depth),
    rollerGroups: resizeRollerGroups(component.rollerGroups ?? [], fitted), verification: 'provisional' };
}

export function withCircularSpacing(component: Component, spacingMeters: number, scale: MetricScale): Component {
  if (!component.circularCurve) throw new RangeError('Configure circular geometry first.');
  return withCircularCurve(component, component.circularCurve, scale, circularRollerCount(component.circularCurve, spacingMeters / scale.width));
}

/** Explicit conversion preserves identity; existing elliptical drawings are not silently reinterpreted. */
export function configureCircularCurve(component: Component, scale: MetricScale): Component {
  const length = component.rollerDimensions ? component.rollerDimensions.length * scale.depth / scale.width : Math.min(component.width, component.depth * scale.depth / scale.width) * .4;
  const diameter = component.rollerDimensions ? component.rollerDimensions.diameter * (sceneUnits.vertical / sceneUnits.width) : component.height * (sceneUnits.vertical / sceneUnits.width);
  const outerRadius = Math.max(length * 1.5, Math.min(component.width, component.depth * scale.depth / scale.width));
  return withCircularCurve(component, { angle: 90, outerRadius: Math.min(.45, outerRadius), rollerLength: length, rollerDiameter: diameter }, scale);
}
