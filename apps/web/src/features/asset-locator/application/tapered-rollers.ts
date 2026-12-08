import type { Component } from '../domain/models';

export const taperedRollerLimits = { minimum: 1, maximum: 256, defaultCount: 16 } as const;
export function validTaperedRollerCount(count: number): boolean {
  return Number.isSafeInteger(count) && count >= taperedRollerLimits.minimum && count <= taperedRollerLimits.maximum;
}
export function withTaperedRollerCount(component: Component, rollerCount: number): Component {
  if (component.kind !== 'tapered-roller-curve' || !validTaperedRollerCount(rollerCount))
    throw new RangeError('Choose an integer roller count between 1 and 256.');
  return { ...component, rollerCount, verification: 'provisional' };
}
