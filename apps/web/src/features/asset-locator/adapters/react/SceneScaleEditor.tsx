import { useState } from 'react';
import { Actions, Button, Field, Select } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { Component, ScaleEstimate } from '../../domain/models';
import { formatLength, metricScale, sceneUnits, widthFromComponent, widthFromConveyorWidth } from '../../domain/measurements';
import { MetricLengthField } from './MetricLengthField';

export function SceneScaleEditor({ widthMeters, aspect, component, pending, change, assumedConveyorWidthMeters, estimate }: {
  widthMeters?: number | null; aspect: number; component?: Component; pending: boolean;
  assumedConveyorWidthMeters?: number; estimate?: ScaleEstimate | null;
  change: (widthMeters: number | null, estimate?: ScaleEstimate | null) => void;
}) {
  const initialMethod = component?.kind === 'conveyor' && assumedConveyorWidthMeters !== undefined ? 'conveyor-width' : component ? 'component' : 'scene';
  const [method, setMethod] = useState(initialMethod);
  const [length, setLength] = useState<number | null>(initialMethod === 'conveyor-width' ? assumedConveyorWidthMeters! : null), [valid, setValid] = useState(false);
  const selected = method !== 'scene' ? component : undefined;
  const coefficient = selected ? method === 'conveyor-width' ? selected.depth / Math.max(sceneUnits.minimumAspect, aspect) : selected.width : 1;
  const candidate = length === null ? null : selected ? method === 'conveyor-width' ? widthFromConveyorWidth(length, selected, aspect) : widthFromComponent(length, selected) : length;
  const candidateValid = candidate !== null && Number.isFinite(candidate) && candidate >= .1 && candidate <= 10000;
  const scale = metricScale(widthMeters, aspect);
  return <fieldset className="locator-fields locator-component-editor" disabled={pending}>
    <legend>{t('Metric scale')}</legend>
    <p className="locator-muted">{t('Set the full scene width or a known component length to use metres and centimetres.')}</p>
    {scale && <p>{t('Scene size:')} {formatLength(scale.width)} × {formatLength(scale.depth)}</p>}
    {estimate && <p className="locator-muted">{t('Estimated from assumed belt width:')} {formatLength(estimate.referenceWidthMeters)}</p>}
    <Field>{t('Measurement reference')}<Select value={method} onChange={event => { setMethod(event.target.value); setLength(event.target.value === 'conveyor-width' ? assumedConveyorWidthMeters ?? null : null); }}>
      <option value="scene">{t('Full scene width')}</option>
      <option value="component" disabled={!component}>{t('Selected component length')}</option>
      <option value="conveyor-width" disabled={component?.kind !== 'conveyor'}>{t('Assumed belt width')}</option>
    </Select></Field>
    {selected && <p className="locator-muted">{selected.label}</p>}
    <MetricLengthField key={method} label={method === 'conveyor-width' ? t('Assumed belt width') : method === 'component' ? t('Known component length') : t('Full scene width')}
      value={length} min={method === 'conveyor-width' ? Math.max(.01, coefficient * .1) : coefficient * .1} max={method === 'conveyor-width' ? Math.min(10, coefficient * 10000) : coefficient * 10000}
      change={setLength} onValidityChange={setValid}/>
    <Actions><Button variant="secondary" disabled={!valid || !candidateValid} onClick={() => candidateValid && change(candidate!, method === 'conveyor-width' && selected ? { referenceWidthMeters: length!, referenceComponentId: selected.id } : null)}>{t('Apply metric scale')}</Button>
      {scale && <Button variant="text" onClick={() => change(null)}>{t('Clear metric scale')}</Button>}</Actions>
    <p className="locator-muted">{t('Changing scale keeps the geometry and updates every measurement. Positions remain provisional until surveyed.')}</p>
  </fieldset>;
}
