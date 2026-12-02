import { useState } from 'react';
import { Actions, Button, Field, Select } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { Component } from '../../domain/models';
import { formatLength, metricScale, widthFromComponent } from '../../domain/measurements';
import { MetricLengthField } from './MetricLengthField';

export function SceneScaleEditor({ widthMeters, aspect, component, pending, change }: {
  widthMeters?: number | null; aspect: number; component?: Component; pending: boolean; change: (widthMeters: number | null) => void;
}) {
  const [method, setMethod] = useState(component ? 'component' : 'scene');
  const [length, setLength] = useState<number | null>(null), [valid, setValid] = useState(false);
  const selected = method === 'component' ? component : undefined;
  const candidate = length === null ? null : selected ? widthFromComponent(length, selected) : length;
  const candidateValid = candidate !== null && Number.isFinite(candidate) && candidate >= .1 && candidate <= 10000;
  const scale = metricScale(widthMeters, aspect);
  return <fieldset className="locator-fields locator-component-editor" disabled={pending}>
    <legend>{t('Metric scale')}</legend>
    <p className="locator-muted">{t('Set the full scene width or a known component length to use metres and centimetres.')}</p>
    {scale && <p>{t('Scene size:')} {formatLength(scale.width)} × {formatLength(scale.depth)}</p>}
    <Field>{t('Measurement reference')}<Select value={method} onChange={event => { setMethod(event.target.value); setLength(null); }}>
      <option value="scene">{t('Full scene width')}</option>
      <option value="component" disabled={!component}>{t('Selected component length')}</option>
    </Select></Field>
    {selected && <p className="locator-muted">{selected.label}</p>}
    <MetricLengthField key={method} label={method === 'component' ? t('Known component length') : t('Full scene width')}
      value={length} min={selected ? selected.width * .1 : .1} max={selected ? selected.width * 10000 : 10000}
      change={setLength} onValidityChange={setValid}/>
    <Actions><Button variant="secondary" disabled={!valid || !candidateValid} onClick={() => candidateValid && change(candidate!)}>{t('Apply metric scale')}</Button>
      {scale && <Button variant="text" onClick={() => change(null)}>{t('Clear metric scale')}</Button>}</Actions>
    <p className="locator-muted">{t('Changing scale keeps the geometry and updates every measurement. Positions remain provisional until surveyed.')}</p>
  </fieldset>;
}
