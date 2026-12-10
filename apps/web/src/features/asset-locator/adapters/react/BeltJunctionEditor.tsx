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
  const [angleEntry, setAngleEntry] = useState(String(layout.angle));
  useEffect(() => setAngleEntry(String(layout.angle)), [component.id, layout.angle]);
  const report = useRef(onValidityChange); report.current = onValidityChange;
  useEffect(() => setEntry(String(layout.count)), [component.id, layout.count]);
  const countValid = entry.trim() !== '' && validJunctionLayout({ ...layout, count: Number(entry) });
  const angleValid = angleEntry.trim() !== '' && validJunctionLayout({ ...layout, angle: Number(angleEntry) });
  const valid = countValid && angleValid;
  useEffect(() => { report.current(valid); }, [valid]);
  useEffect(() => () => report.current(true), []);
  const update = (next: JunctionLayout) => change(withJunctionLayout(component, next));
  return <fieldset className="locator-fields locator-form-section"><legend>{t('Belt junction')}</legend>
    <FieldRow className="locator-form-grid">
      <Field>{t('Belt count')}<Input type="number" min={1} max={32} step={1} value={entry} aria-invalid={!countValid}
        onChange={event => { const raw = event.target.value; setEntry(raw); const next = { ...layout, count: Number(raw) };
          if (raw.trim() !== '' && validJunctionLayout(next)) update(next); }}/></Field>
      <Field>{t('Junction angle')}<Input type="number" min={20} max={70} step="any" value={angleEntry} aria-invalid={!angleValid}
        onChange={event => { const raw = event.target.value; setAngleEntry(raw); const next = { ...layout, angle: Number(raw) };
          if (raw.trim() !== '' && validJunctionLayout(next)) update(next); }}/></Field>
      <Field>{t('Junction side')}<Select value={layout.side} onChange={event => update({ ...layout, side: event.target.value as JunctionLayout['side'] })}>
        <option value="left">{t('Left')}</option><option value="right">{t('Right')}</option>
      </Select></Field>
    </FieldRow>
    <p className="locator-muted">{t('Adjacent belts fill the module width and end at an oblique tip. Individual belt width follows total width and belt count.')}</p>
    {!countValid && <p role="alert">{t('Choose an integer belt count between 1 and 32.')}</p>}
    {!angleValid && <p role="alert">{t('Choose a junction angle between 20 and 70 degrees.')}</p>}
  </fieldset>;
}
