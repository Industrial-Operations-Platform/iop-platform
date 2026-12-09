import { useEffect, useRef, useState } from 'react';
import { Field, Input, Select } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import { automaticLengthUnit, lengthMeters, lengthValue, type LengthUnit } from '../../domain/measurements';

const measurementEntry = (meters: number, unit: LengthUnit) => String(Number(lengthValue(meters, unit).toFixed(6)));

export function MetricLengthField({ label, value, min, max, change, nullable = false, onValidityChange, disabled = false }: {
  label: string; value: number | null; min: number; max: number; change: (meters: number | null) => void;
  nullable?: boolean; onValidityChange?: (valid: boolean) => void;
  disabled?: boolean;
}) {
  const [unit, setUnit] = useState<LengthUnit>(value === null ? 'm' : automaticLengthUnit(value));
  const [entry, setEntry] = useState(value === null ? '' : measurementEntry(value, automaticLengthUnit(value)));
  const active = useRef(false);
  // Validate the precision the operator can actually enter/display. Preserve
  // exact domain bounds when conversion rounds a boundary slightly outside it.
  const minimumEntry = Number(measurementEntry(min, unit)), maximumEntry = Number(measurementEntry(max, unit));
  const inRange = (raw: string) => raw.trim() !== '' && Number.isFinite(Number(raw)) && Number(raw) >= minimumEntry && Number(raw) <= maximumEntry;
  const boundedMeters = (raw: string) => Math.max(min, Math.min(max, lengthMeters(Number(raw), unit)));
  const meters = entry.trim() === '' ? null : lengthMeters(Number(entry), unit);
  const valid = meters === null ? nullable : inRange(entry);
  const synchronize = (next: number | null) => {
    const nextUnit = next === null ? 'm' : automaticLengthUnit(next);
    setUnit(nextUnit); setEntry(next === null ? '' : measurementEntry(next, nextUnit));
  };
  useEffect(() => { if (!active.current) synchronize(value); }, [value]);
  useEffect(() => { onValidityChange?.(valid); }, [valid, onValidityChange]);
  return <div className="locator-fields locator-metric-field"><Field><span className="locator-field-label">{label}</span><span className="locator-length-control"
    onFocus={() => { active.current = true; }} onBlur={event => {
      if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
      active.current = false;
      if (valid) synchronize(meters === null ? null : boundedMeters(entry));
    }}>
    <Input disabled={disabled} aria-label={label} type="number" step="any" min={minimumEntry} max={maximumEntry} value={entry} aria-invalid={!valid && entry !== ''}
      onChange={event => {
        const raw = event.target.value;
        setEntry(raw);
        if (raw === '' ? nullable : inRange(raw)) change(raw === '' ? null : boundedMeters(raw));
      }}/>
    <Select disabled={disabled} aria-label={`${label} ${t('Unit')}`} value={unit} onChange={event => {
      const next = event.target.value as LengthUnit;
      const convertedMeters = meters !== null && valid ? boundedMeters(entry) : meters;
      setUnit(next); if (convertedMeters !== null && Number.isFinite(convertedMeters)) setEntry(measurementEntry(convertedMeters, next));
    }}><option value="m">m</option><option value="cm">cm</option></Select>
  </span></Field>
    {!valid && entry !== '' && <p role="alert" className="locator-muted">{t('Enter a measurement within the allowed range.')} {lengthValue(min, unit)}–{lengthValue(max, unit)} {unit}</p>}
  </div>;
}
