import { isTransportKind, type Component, type TransportProfile } from '../domain/models';

export function transportProfileFor(component: Component): TransportProfile {
  const height = Math.max(component.height, Math.min(1, (component.elevation ?? 0) + component.height));
  return component.transportProfile ?? { startHeight: height, endHeight: height,
    legCount: ['conveyor', 'multi-belt', 'belt-junction'].includes(component.kind) ? 4 : 0 };
}

export function withTransportProfile(component: Component, profile: TransportProfile): Component {
  if (!isTransportKind(component.kind) || !Number.isSafeInteger(profile.legCount) || profile.legCount < 0 || profile.legCount > 64 ||
      [profile.startHeight, profile.endHeight].some(height => !Number.isFinite(height) || height < component.height || height > 1))
    throw new RangeError('Invalid transport endpoint heights or leg count.');
  return { ...component, transportProfile: { ...profile }, verification: 'provisional' };
}
