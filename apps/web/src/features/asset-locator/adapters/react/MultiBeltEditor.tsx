import { useEffect, useRef, useState } from 'react';
import { Field, FieldRow, Input } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { Component } from '../../domain/models';
import { beltLayoutFits, beltLayoutFor, beltLimits, validBeltLayout } from '../../domain/multi-belt';
import { withBeltLayout } from '../../application/multi-belt';
import { fromMeters, toMeters, type MetricScale } from '../../domain/measurements';
import { MetricLengthField } from './MetricLengthField';

export function MultiBeltEditor({ component, scale, change, onValidityChange }: {
  component: Component; scale?: MetricScale; change: (component: Component) => void; onValidityChange: (valid: boolean) => void;
}) {
  const profile = beltLayoutFor(component);
  const [countEntry, setCountEntry] = useState(String(profile.count)), [widthEntry, setWidthEntry] = useState(String(profile.width));
  const [widthValid, setWidthValid] = useState(true);
  const report = useRef(onValidityChange); report.current = onValidityChange;
  useEffect(() => setCountEntry(String(profile.count)), [profile.count]);
  useEffect(() => setWidthEntry(String(profile.width)), [profile.width]);
  const count = Number(countEntry), width = scale ? profile.width : Number(widthEntry);
  const countValid = countEntry !== '' && Number.isSafeInteger(count) && count >= 1 && count <= beltLimits.count;
  const fits = countValid && (!!scale || widthEntry !== '') && beltLayoutFits({ count, width }, component.depth);
  const valid = !!fits && (!scale || widthValid);
  useEffect(() => { onValidityChange(valid); }, [valid, onValidityChange]);
  useEffect(() => () => report.current(true), []);
  const update = (nextCount: number, nextWidth: number) => {
    if (validBeltLayout({ count: nextCount, width: nextWidth })) change(withBeltLayout(component, { count: nextCount, width: nextWidth }));
  };
  return <fieldset className="locator-fields locator-form-section"><legend>{t('Multiple belts')}</legend>
    <FieldRow className="locator-form-grid">
      <Field><span className="locator-field-label">{t('Belt count')}</span><Input type="number" min={1} max={beltLimits.count} step={1} value={countEntry} aria-invalid={!countValid}
        onChange={event => { const raw = event.target.value; setCountEntry(raw); if (raw !== '') update(Number(raw), width); }}/></Field>
      {scale ? <MetricLengthField label={t('Individual belt width')} value={toMeters(profile.width, 'depth', scale)}
        disabled={!countValid} min={toMeters(beltLimits.minimumWidth, 'depth', scale)} max={scale.depth}
        change={value => value !== null && countValid && update(count, fromMeters(value, 'depth', scale))} onValidityChange={setWidthValid}/> :
        <Field><span className="locator-field-label">{t('Individual belt width')} {t('(schematic units)')}</span><Input aria-label={t('Individual belt width')} type="number" disabled={!countValid} min={beltLimits.minimumWidth} max={1} step="any" value={widthEntry} aria-invalid={!fits}
          onChange={event => { const raw = event.target.value; setWidthEntry(raw); if (raw !== '' && countValid) update(count, Number(raw)); }}/></Field>}
    </FieldRow>
    <p className="locator-muted">{t('Belt width applies to each parallel belt. Total module width stays editable above; remaining space is distributed evenly.')}</p>
    {!valid && <p role="alert">{t('The belt count and individual widths must fit the total module width.')}</p>}
  </fieldset>;
}
