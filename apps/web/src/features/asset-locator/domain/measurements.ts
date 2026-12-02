import type { Component, Content } from './models';

/** Existing schematic proportions; one metric scale applies uniformly in rendered space. */
export const sceneUnits = { width: 100, vertical: 30, minimumAspect: .5, defaultAspect: 1.65, gridDivisions: 20 } as const;
export type Dimension = 'width' | 'depth' | 'height' | 'elevation' | 'x' | 'y';
export type LengthUnit = 'm' | 'cm';
export interface MetricScale { width: number; depth: number; vertical: number }

export function metricScale(widthMeters: number | null | undefined, aspect: number = sceneUnits.defaultAspect): MetricScale | undefined {
  if (widthMeters == null) return undefined;
  return { width: widthMeters, depth: widthMeters / Math.max(sceneUnits.minimumAspect, aspect), vertical: widthMeters * sceneUnits.vertical / sceneUnits.width };
}
export function dimensionFactor(scale: MetricScale, dimension: Dimension): number {
  return dimension === 'height' || dimension === 'elevation' ? scale.vertical : dimension === 'depth' || dimension === 'y' ? scale.depth : scale.width;
}
export function toMeters(value: number, dimension: Dimension, scale: MetricScale): number { return value * dimensionFactor(scale, dimension); }
export function fromMeters(value: number, dimension: Dimension, scale: MetricScale): number { return value / dimensionFactor(scale, dimension); }
export function automaticLengthUnit(meters: number): LengthUnit { return Math.abs(meters) < .4 ? 'cm' : 'm'; }
export function lengthValue(meters: number, unit = automaticLengthUnit(meters)): number { return Number((meters * (unit === 'cm' ? 100 : 1)).toPrecision(12)); }
export function lengthMeters(value: number, unit: LengthUnit): number { return value / (unit === 'cm' ? 100 : 1); }
export function formatLength(meters: number): string {
  const unit = automaticLengthUnit(meters);
  return `${Number(lengthValue(meters, unit).toPrecision(6))} ${unit}`;
}
export function widthFromComponent(lengthMeters: number, component: Component): number {
  return lengthMeters / component.width;
}
export function withMetricWidth(content: Content, widthMeters: number | null): Content {
  if ((content.widthMeters ?? null) === widthMeters) return content;
  return { ...content, widthMeters, calibration: 'pending', components: content.components.map(component => ({ ...component, verification: 'provisional' })) };
}
