import type { ComponentKind } from '../domain/locator';

/** English registry labels for explicit schematic choices without a catalog type. */
export const componentTypeNames: Record<ComponentKind, string> = {
  'tapered-roller-curve': 'Belt-driven tapered roller curve',
  'belt-junction': 'Belt junction',
  conveyor: 'Belt conveyor', 'multi-belt': 'Multi-belt conveyor',
  'roller-conveyor': 'Motorized roller conveyor', 'roller-curve': 'Motorized roller curve',
  'roller-s-curve': 'Motorized roller S-curve', curve: 'Curved belt conveyor',
  's-curve': 'S-curve belt conveyor', junction: 'Conveyor junction', lift: 'Lift',
  motor: 'Motor', 'photoelectric-sensor': 'Photoelectric sensor', sensor: 'Sensor',
  scanner: 'Scanner', scale: 'Scale', cabinet: 'Electrical cabinet', equipment: 'Equipment',
};
