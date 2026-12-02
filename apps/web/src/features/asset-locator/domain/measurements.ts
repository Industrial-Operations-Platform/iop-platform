import type { Component, Content, ScaleEstimate } from './models';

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
export function widthFromConveyorWidth(referenceMeters: number, component: Component, aspect: number): number {
  return referenceMeters * Math.max(sceneUnits.minimumAspect, aspect) / component.depth;
}
export function withMetricWidth(content: Content, widthMeters: number | null, scaleEstimate: ScaleEstimate | null = null): Content {
  if ((content.widthMeters ?? null) === widthMeters && JSON.stringify(content.scaleEstimate ?? null) === JSON.stringify(scaleEstimate)) return content;
  return { ...content, widthMeters, scaleEstimate, calibration: 'pending', components: content.components.map(component => ({ ...component, verification: 'provisional' })) };
}
/** A median actual straight belt limits the influence of unusually wide/narrow symbols. */
export function estimateMetricContent(content: Content, aspect: number, assumedWidth?: number): Content {
  if (content.widthMeters !== undefined || assumedWidth === undefined || !Number.isFinite(assumedWidth) || assumedWidth < .01 || assumedWidth > 10 ||
    content.calibration === 'surveyed' || content.components.some(component => component.verification === 'surveyed')) return content;
  const belts = content.components.filter(component => component.kind === 'conveyor' && Number.isFinite(component.depth) && component.depth > 0).sort((a, b) => a.depth - b.depth || a.id.localeCompare(b.id));
  const reference = belts[Math.floor((belts.length - 1) / 2)];
  if (!reference) return content;
  const width = widthFromConveyorWidth(assumedWidth, reference, aspect);
  if (!Number.isFinite(width) || width < .1 || width > 10000) return content;
  return withMetricWidth(content, width, { referenceWidthMeters: assumedWidth, referenceComponentId: reference.id });
}
