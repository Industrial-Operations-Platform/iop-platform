import type { Component } from '../domain/models';
import { validJunctionLayout, type JunctionLayout } from '../domain/belt-junction';

export function withJunctionLayout(component: Component, layout: JunctionLayout): Component {
  if (component.kind !== 'belt-junction' || !validJunctionLayout(layout))
    throw new RangeError('Choose 1 to 32 belts, a 45° or 60° angle and a junction side.');
  return { ...component, junctionLayout: { ...layout }, verification: 'provisional' };
}
