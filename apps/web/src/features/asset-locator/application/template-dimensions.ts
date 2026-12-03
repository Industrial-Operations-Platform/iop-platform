import { isRollerKind, isTransportKind, type Component, type TemplateDefaults } from '../domain/models';
import { fromMeters, type MetricScale } from '../domain/measurements';

/** Installation assumptions apply only to newly created transport components. */
export function withTemplateDimensions(component: Component, defaults?: TemplateDefaults, scale?: MetricScale): Component {
  const roller = isRollerKind(component.kind);
  if (!defaults || !scale || !isTransportKind(component.kind)) return component;
  const curved = component.kind.includes('curve'), bandRatio = component.kind.includes('s-curve') ? .4 : .5;
  const length = curved ? Math.max(defaults.conveyorLengthMeters, defaults.conveyorWidthMeters / bandRatio) : defaults.conveyorLengthMeters;
  const depth = curved ? defaults.conveyorWidthMeters / bandRatio : defaults.conveyorWidthMeters;
  const height = roller ? defaults.rollerDiameterMeters : defaults.conveyorBodyHeightMeters;
  const result: Component = { ...component,
    width: fromMeters(length, 'width', scale), depth: fromMeters(depth, 'depth', scale), height: fromMeters(height, 'height', scale),
    elevation: fromMeters(defaults.conveyorSurfaceHeightMeters - height, 'elevation', scale),
    ...(roller ? { rollerDimensions: { diameter: fromMeters(defaults.rollerDiameterMeters, 'height', scale), length: fromMeters(defaults.rollerLengthMeters, 'depth', scale) } } : {}),
    note: 'Provisional installation template dimensions; transport surface height is an assumption, not survey evidence.',
  };
  if ([result.width, result.depth, result.height].some(value => value < .001 || value > 1) || Math.abs(result.elevation!) > 1)
    throw new RangeError('Template dimensions do not fit the current scene scale. Review the scene scale before adding transport components.');
  return result;
}
