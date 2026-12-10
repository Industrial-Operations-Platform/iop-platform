import { useEffect, useRef, useState } from 'react';
import { Field, FieldRow, Input } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { Component } from '../../domain/models';
import { formatLength, type MetricScale } from '../../domain/measurements';
import { curveRollerCountBounds, curveRollerMeasurements, withCurveRollerCount, withCurveRollerSpacing } from '../../application/curve-spacing';
import { MetricLengthField } from './MetricLengthField';

export function CurveSpacingEditor({ component, scale, change, onValidityChange }: {
  component: Component; scale?: MetricScale; change: (component: Component) => void; onValidityChange: (valid: boolean) => void;
}) {
  const measurements = scale ? curveRollerMeasurements(component, scale) : undefined;
  const bounds = scale ? curveRollerCountBounds(component, scale) : { min: 1, max: 256 };
  const [entry, setEntry] = useState(String(measurements?.count ?? ''));
  const [spacingValid, setSpacingValid] = useState(true);
  const report = useRef(onValidityChange); report.current = onValidityChange;
  useEffect(() => setEntry(String(measurements?.count ?? '')), [component.id, measurements?.count]);
  const count = Number(entry), countValid = entry.trim() !== '' && Number.isSafeInteger(count) && count >= bounds.min && count <= bounds.max;
  useEffect(() => { report.current(!scale || (countValid && spacingValid)); }, [scale, countValid, spacingValid]);
  useEffect(() => () => report.current(true), []);
  if (!scale || !measurements) return <p className="locator-muted">{t('Set a scene scale to edit roller spacing.')}</p>;
  return <fieldset className="locator-fields locator-form-section"><legend>{t('Curve roller spacing')}</legend>
    <FieldRow className="locator-form-grid">
      <MetricLengthField label={t('Roller center spacing')} value={measurements.spacing} min={measurements.length / 256} max={measurements.length}
        change={value => value !== null && change(withCurveRollerSpacing(component, value, scale))} onValidityChange={setSpacingValid}/>
      <Field>{t('Roller count')}<Input type="number" min={bounds.min} max={bounds.max} step={1} value={entry} aria-invalid={!countValid}
        onChange={event => { const raw = event.target.value; setEntry(raw); const next = Number(raw);
          if (raw.trim() !== '' && Number.isSafeInteger(next) && next >= bounds.min && next <= bounds.max) change(withCurveRollerCount(component, next, scale)); }}/></Field>
    </FieldRow>
    <p className="locator-muted">{t('Changing spacing fits whole rollers in the current curve. Changing count grows or shrinks the curve at the current spacing.')}</p>
    <p className="locator-muted" role="status">{t('Actual roller spacing:')} {formatLength(measurements.spacing)}</p>
    {!countValid && <p role="alert">{t('Choose a roller count within the scene limits.')} {bounds.min}–{bounds.max}</p>}
  </fieldset>;
}
