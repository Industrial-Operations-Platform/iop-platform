import { useEffect, useRef, useState } from 'react';
import { Button, FieldRow } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { Component } from '../../domain/models';
import { fromMeters, toMeters, type MetricScale } from '../../domain/measurements';
import { MetricLengthField } from './MetricLengthField';

export function RollerDimensionsEditor({ component, scale, change, onValidityChange }: {
  component: Component; scale?: MetricScale; change: (component: Component) => void;
  onValidityChange: (valid: boolean) => void;
}) {
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const report = useRef(onValidityChange); report.current = onValidityChange;
  useEffect(() => { onValidityChange(!Object.values(invalid).some(Boolean)); }, [invalid, onValidityChange]);
  useEffect(() => () => report.current(true), []);
  if (!scale) return <p className="locator-muted">{t('Set a scene scale to edit roller measurements.')}</p>;
  const profile = component.rollerDimensions;
  const band = component.kind === 'roller-conveyor' ? toMeters(component.depth, 'depth', scale) :
    Math.min(toMeters(component.width, 'width', scale), toMeters(component.depth, 'depth', scale)) * (component.kind === 'roller-curve' ? .5 : .4);
  const update = (diameter: number, length: number) => change({ ...component, rollerDimensions: { diameter, length }, verification: 'provisional' });
  return <fieldset className="locator-fields locator-form-section"><legend>{t('Roller measurements')}</legend>
    <p className="locator-muted">{t('Diameter and axial length apply to this section only. Review other roller sizes separately.')}</p>
    {!profile ? <Button variant="secondary" onClick={() => update(component.height, fromMeters(band * .8, 'depth', scale))}>{t('Set roller measurements from body')}</Button> :
      <FieldRow>{(['diameter', 'length'] as const).map(key => <MetricLengthField key={key}
        label={t(key === 'diameter' ? 'Roller diameter' : 'Roller axial length')}
        value={toMeters(profile[key], key === 'diameter' ? 'height' : 'depth', scale)} min={.000001 * (key === 'diameter' ? scale.vertical : scale.depth)}
        max={key === 'diameter' ? toMeters(component.height, 'height', scale) : band}
        change={value => value !== null && update(key === 'diameter' ? fromMeters(value, 'height', scale) : profile.diameter, key === 'length' ? fromMeters(value, 'depth', scale) : profile.length)}
        onValidityChange={valid => setInvalid(previous => previous[key] === !valid ? previous : { ...previous, [key]: !valid })}/>)}</FieldRow>}
  </fieldset>;
}
