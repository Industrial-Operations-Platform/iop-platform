import type { BeltLayout, Component } from '../domain/models';
import { validBeltLayout } from '../domain/multi-belt';

export function withBeltLayout(component: Component, layout: BeltLayout): Component {
  if (component.kind !== 'multi-belt' || !validBeltLayout(layout)) throw new RangeError('Check the belt count and individual belt width.');
  // Drafts retain individually valid edits in either order; fit gates persistence.
  return { ...component, beltLayout: { ...layout }, verification: 'provisional' };
}
