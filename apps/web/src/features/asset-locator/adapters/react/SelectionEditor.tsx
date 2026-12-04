import { useState } from 'react';
import { t } from '../../../../localization/i18n';
import { Actions, ActionIcon, Button, Field, IconButton, Input } from '../../../../design/components';
import type { PositionChange } from '../../application/component-editing';
import { fromMeters, type MetricScale } from '../../domain/measurements';
import { MetricLengthField } from './MetricLengthField';

export function useSelectionSettings() {
  const [elevation, setElevation] = useState('');
  const [step, setStep] = useState(.01), [metricElevation, setMetricElevation] = useState<number | null>(null);
  const [stepValid, setStepValid] = useState(true), [elevationValid, setElevationValid] = useState(false);
  return { elevation, setElevation, step, setStep, metricElevation, setMetricElevation, stepValid, setStepValid, elevationValid, setElevationValid };
}

export function SelectionEditor({ count, pending, change, scale, settings }: { count: number; pending: boolean; change: (value: PositionChange) => void; scale?: MetricScale; settings?: ReturnType<typeof useSelectionSettings> }) {
  const local = useSelectionSettings();
  const { elevation, setElevation, step, setStep, metricElevation, setMetricElevation, stepValid, setStepValid, elevationValid, setElevationValid } = settings ?? local;
  const valid = elevation.trim() !== '' && Number.isFinite(Number(elevation)) && Number(elevation) >= -1 && Number(elevation) <= 1;
  const dx = scale ? fromMeters(step, 'x', scale) : .01, dy = scale ? fromMeters(step, 'y', scale) : .01, dz = scale ? fromMeters(step, 'elevation', scale) : .01;
  return <fieldset className="locator-fields locator-component-editor locator-selection-editor" disabled={pending}>
    <legend>{t('Position selected components')} ({count})</legend>
    {scale && <MetricLengthField label={t('Movement step')} value={step} min={.001} max={Math.min(scale.width, scale.depth, scale.vertical)} change={value => value !== null && setStep(value)} onValidityChange={setStepValid}/>}
    <div className="locator-movement-controls">
      <div className="locator-fields"><span className="locator-muted">{t('Drawing plane')}</span>
        <div role="group" aria-label={t('Move in drawing plane')} className="locator-direction-pad">
          {([{ direction: 'up', label: 'Move up', value: { y: -dy } }, { direction: 'left', label: 'Move left', value: { x: -dx } }, { direction: 'right', label: 'Move right', value: { x: dx } }, { direction: 'down', label: 'Move down', value: { y: dy } }] as const).map(action =>
            <IconButton key={action.direction} label={t(action.label)} className={'locator-move-' + action.direction} disabled={!stepValid} onClick={() => change(action.value)}>
              <span className="locator-direction-arrow" data-direction={action.direction}><ActionIcon name="arrow"/></span>
            </IconButton>)}
          <span className="locator-pad-center" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3"/></svg></span>
        </div>
      </div>
      <div className="locator-fields"><span className="locator-muted">{t('Elevation')}</span>
        <div role="group" aria-label={t('Change elevation')} className="locator-elevation-pad">
          <IconButton label={t('Move higher')} disabled={!stepValid} onClick={() => change({ elevationDelta: dz })}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 18V5m-4 4 4-4 4 4M5 21h14"/></svg>
          </IconButton>
          <IconButton label={t('Move lower')} disabled={!stepValid} onClick={() => change({ elevationDelta: -dz })}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v12m-4-4 4 4 4-4M5 21h14"/></svg>
          </IconButton>
        </div>
      </div>
    </div>
    {scale ? <MetricLengthField label={t('Elevation for selection')} value={metricElevation} min={-scale.vertical} max={scale.vertical} change={setMetricElevation} onValidityChange={setElevationValid}/>
      : <Field>{t('Elevation for selection (-1 to 1)')}<Input type="number" min={-1} max={1} step={.001} value={elevation} onChange={event => setElevation(event.target.value)}/></Field>}
    <Actions><Button variant="secondary" disabled={scale ? !elevationValid || metricElevation === null : !valid} onClick={() => change({ elevation: scale ? fromMeters(metricElevation!, 'elevation', scale) : Number(elevation) })}>{t('Apply elevation to selection')}</Button></Actions>
    <p className="locator-muted">{scale ? t('Movement uses the same physical step on every axis. Unknown elevation starts at zero; changes remain provisional until saved.') : t('Movement step: 0.01 schematic units. Unknown elevation starts at zero when moved vertically. Changes remain provisional until saved.')}</p>
  </fieldset>;
}
