import { useEffect, useRef, useState } from 'react';
import { Field, Input } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { Component } from '../../domain/models';
import { taperedRollerLimits, validTaperedRollerCount, withTaperedRollerCount } from '../../application/tapered-rollers';

export function TaperedRollerEditor({ component, change, onValidityChange }: {
  component: Component; change: (component: Component) => void; onValidityChange: (valid: boolean) => void;
}) {
  const count = component.rollerCount ?? taperedRollerLimits.defaultCount;
  const [entry, setEntry] = useState(String(count));
  const report = useRef(onValidityChange); report.current = onValidityChange;
  useEffect(() => setEntry(String(count)), [component.id, count]);
  const valid = entry.trim() !== '' && validTaperedRollerCount(Number(entry));
  useEffect(() => { report.current(valid); }, [valid]);
  useEffect(() => () => report.current(true), []);
  return <fieldset className="locator-fields locator-form-section"><legend>{t('Tapered rollers')}</legend>
    <Field>{t('Roller count')}<Input type="number" min={taperedRollerLimits.minimum} max={taperedRollerLimits.maximum} step={1}
      value={entry} aria-invalid={!valid} onChange={event => {
        const raw = event.target.value; setEntry(raw);
        if (raw.trim() !== '' && validTaperedRollerCount(Number(raw))) change(withTaperedRollerCount(component, Number(raw)));
      }}/></Field>
    <p className="locator-muted">{t('45° curve with radial tapered rollers driven by one belt underneath. No embedded motor rollers or Poly-V groups.')}</p>
    {!valid && <p role="alert">{t('Choose an integer roller count between 1 and 256.')}</p>}
  </fieldset>;
}
