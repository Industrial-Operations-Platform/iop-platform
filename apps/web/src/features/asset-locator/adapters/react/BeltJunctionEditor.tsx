import { useEffect, useRef, useState } from 'react';
import { Field, FieldRow, Input, Select } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { Component } from '../../domain/models';
import { junctionLayoutFor, validJunctionLayout, type JunctionLayout } from '../../domain/belt-junction';
import { withJunctionLayout } from '../../application/belt-junction';

export function BeltJunctionEditor({ component, change, onValidityChange }: {
  component: Component; change: (component: Component) => void; onValidityChange: (valid: boolean) => void;
}) {
  const layout = junctionLayoutFor(component), [entry, setEntry] = useState(String(layout.count));
  const report = useRef(onValidityChange); report.current = onValidityChange;
  useEffect(() => setEntry(String(layout.count)), [component.id, layout.count]);
  const valid = entry.trim() !== '' && validJunctionLayout({ ...layout, count: Number(entry) });
  useEffect(() => { report.current(valid); }, [valid]);
  useEffect(() => () => report.current(true), []);
  const update = (next: JunctionLayout) => change(withJunctionLayout(component, next));
  return <fieldset className="locator-fields locator-form-section"><legend>{t('Belt junction')}</legend>
    <FieldRow className="locator-form-grid">
      <Field>{t('Belt count')}<Input type="number" min={1} max={32} step={1} value={entry} aria-invalid={!valid}
        onChange={event => { const raw = event.target.value; setEntry(raw); const next = { ...layout, count: Number(raw) };
          if (raw.trim() !== '' && validJunctionLayout(next)) update(next); }}/></Field>
      <Field>{t('Junction angle')}<Select value={layout.angle} onChange={event => update({ ...layout, angle: Number(event.target.value) as 45 | 60 })}>
        <option value={45}>45°</option><option value={60}>60°</option>
      </Select></Field>
      <Field>{t('Junction side')}<Select value={layout.side} onChange={event => update({ ...layout, side: event.target.value as JunctionLayout['side'] })}>
        <option value="left">{t('Left')}</option><option value="right">{t('Right')}</option>
      </Select></Field>
    </FieldRow>
    <p className="locator-muted">{t('Adjacent belts fill the module width and end at an oblique tip. Individual belt width follows total width and belt count.')}</p>
    {!valid && <p role="alert">{t('Choose an integer belt count between 1 and 32.')}</p>}
  </fieldset>;
}
