import { useState } from 'react';
import { t } from '../../../../localization/i18n';
import { Actions, Button, Field, Input } from '../../../../design/components';
import type { PositionChange } from '../../application/component-editing';
import { fromMeters, type MetricScale } from '../../domain/measurements';
import { MetricLengthField } from './MetricLengthField';

export function SelectionEditor({ count, pending, change, scale }: { count: number; pending: boolean; change: (value: PositionChange) => void; scale?: MetricScale }) {
  const [elevation, setElevation] = useState('');
  const [step, setStep] = useState(.01), [metricElevation, setMetricElevation] = useState<number | null>(null);
  const [stepValid, setStepValid] = useState(true), [elevationValid, setElevationValid] = useState(false);
  const valid = elevation.trim() !== '' && Number.isFinite(Number(elevation)) && Number(elevation) >= -1 && Number(elevation) <= 1;
  const dx = scale ? fromMeters(step, 'x', scale) : .01, dy = scale ? fromMeters(step, 'y', scale) : .01, dz = scale ? fromMeters(step, 'elevation', scale) : .01;
  return <fieldset className="locator-fields locator-component-editor" disabled={pending}>
    <legend>{t('Position selected components')} ({count})</legend>
    {scale && <MetricLengthField label={t('Movement step')} value={step} min={.001} max={Math.min(scale.width, scale.depth, scale.vertical)} change={value => value !== null && setStep(value)} onValidityChange={setStepValid}/>}
    <Actions>
      <Button variant="secondary" disabled={!stepValid} onClick={() => change({ x: -dx })}>{t('Move left')}</Button>
      <Button variant="secondary" disabled={!stepValid} onClick={() => change({ x: dx })}>{t('Move right')}</Button>
      <Button variant="secondary" disabled={!stepValid} onClick={() => change({ y: -dy })}>{t('Move up')}</Button>
      <Button variant="secondary" disabled={!stepValid} onClick={() => change({ y: dy })}>{t('Move down')}</Button>
      <Button variant="secondary" disabled={!stepValid} onClick={() => change({ elevationDelta: -dz })}>{t('Move lower')}</Button>
      <Button variant="secondary" disabled={!stepValid} onClick={() => change({ elevationDelta: dz })}>{t('Move higher')}</Button>
    </Actions>
    {scale ? <MetricLengthField label={t('Elevation for selection')} value={metricElevation} min={-scale.vertical} max={scale.vertical} change={setMetricElevation} onValidityChange={setElevationValid}/>
      : <Field>{t('Elevation for selection (-1 to 1)')}<Input type="number" min={-1} max={1} step={.001} value={elevation} onChange={event => setElevation(event.target.value)}/></Field>}
    <Actions><Button variant="secondary" disabled={scale ? !elevationValid || metricElevation === null : !valid} onClick={() => change({ elevation: scale ? fromMeters(metricElevation!, 'elevation', scale) : Number(elevation) })}>{t('Apply elevation to selection')}</Button></Actions>
    <p className="locator-muted">{scale ? t('Movement uses the same physical step on every axis. Unknown elevation starts at zero; changes remain provisional until saved.') : t('Movement step: 0.01 schematic units. Unknown elevation starts at zero when moved vertically. Changes remain provisional until saved.')}</p>
  </fieldset>;
}
