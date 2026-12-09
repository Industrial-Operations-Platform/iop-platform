import { useEffect, useRef, useState } from 'react';
import { Field, FieldRow, Input } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { Component } from '../../domain/models';
import type { MetricScale } from '../../domain/measurements';
import { transportProfileFor, withTransportProfile } from '../../application/transport-profile';
import { MetricLengthField } from './MetricLengthField';

function SchematicHeightField({ label, value, min, change, onValidityChange }: {
  label: string; value: number; min: number; change: (value: number) => void; onValidityChange: (valid: boolean) => void;
}) {
  const [entry, setEntry] = useState(String(value));
  const valid = entry.trim() !== '' && Number.isFinite(Number(entry)) && Number(entry) >= min && Number(entry) <= 1;
  useEffect(() => setEntry(String(value)), [value]);
  useEffect(() => onValidityChange(valid), [valid, onValidityChange]);
  return <Field>{label} {t('(schematic units)')}<Input type="number" step="any" min={min} max={1} value={entry} aria-invalid={!valid}
    onChange={event => { const raw = event.target.value, next = Number(raw); setEntry(raw);
      if (raw.trim() && Number.isFinite(next) && next >= min && next <= 1) change(next); }}/></Field>;
}

export function TransportProfileEditor({ component, scale, change, onValidityChange }: {
  component: Component; scale?: MetricScale; change: (component: Component) => void; onValidityChange: (valid: boolean) => void;
}) {
  const profile = transportProfileFor(component), factor = scale?.vertical ?? 1;
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const [legEntry, setLegEntry] = useState(String(profile.legCount || 4));
  const report = useRef(onValidityChange); report.current = onValidityChange;
  useEffect(() => { if (profile.legCount) setLegEntry(String(profile.legCount)); }, [profile.legCount]);
  const validCount = profile.legCount === 0 || (legEntry.trim() !== '' && Number.isSafeInteger(Number(legEntry)) && Number(legEntry) >= 1 && Number(legEntry) <= 64);
  const validHeights = [profile.startHeight, profile.endHeight].every(height => height >= component.height && height <= 1);
  useEffect(() => { report.current(validCount && validHeights && !Object.values(invalid).some(Boolean)); }, [validCount, validHeights, invalid]);
  useEffect(() => () => report.current(true), []);
  const update = (patch: Partial<typeof profile>) => change(withTransportProfile(component, { ...profile,
    startHeight: Math.max(component.height, profile.startHeight), endHeight: Math.max(component.height, profile.endHeight), ...patch }));
  return <fieldset className="locator-fields locator-form-section"><legend>{t('Surface endpoints and legs')}</legend>
    <p className="locator-muted">{t('Y is height above the XZ floor. Endpoint heights refer to the transport surface at local -X and +X; rotation turns these ends with the conveyor.')}</p>
    <FieldRow className="locator-form-grid">
      {(['startHeight', 'endHeight'] as const).map(key => scale ? <MetricLengthField key={key}
        label={t(key === 'startHeight' ? 'Start surface height (-X)' : 'End surface height (+X)')}
        value={profile[key] * factor} min={component.height * factor} max={factor}
        change={value => value !== null && update({ [key]: value / factor })}
        onValidityChange={valid => setInvalid(previous => previous[key] === !valid ? previous : { ...previous, [key]: !valid })}/> :
        <SchematicHeightField key={key} label={t(key === 'startHeight' ? 'Start surface height (-X)' : 'End surface height (+X)')}
          value={profile[key]} min={component.height} change={value => update({ [key]: value })}
          onValidityChange={valid => setInvalid(previous => previous[key] === !valid ? previous : { ...previous, [key]: !valid })}/>)}
      <Field>{t('Has legs')}<Input type="checkbox" checked={profile.legCount > 0} onChange={event => {
        setLegEntry('4'); update({ legCount: event.target.checked ? 4 : 0 });
      }}/></Field>
      {profile.legCount > 0 && <Field>{t('Individual leg count')}<Input type="number" min={1} max={64} step={1} value={legEntry} aria-invalid={!validCount}
        onChange={event => { const raw = event.target.value, count = Number(raw); setLegEntry(raw);
          if (raw.trim() && Number.isSafeInteger(count) && count >= 1 && count <= 64) update({ legCount: count }); }}/></Field>}
    </FieldRow>
    {(!validCount || !validHeights) && <p role="alert">{t('Use 1 to 64 individual legs and surface heights at least the body height.')}</p>}
  </fieldset>;
}
