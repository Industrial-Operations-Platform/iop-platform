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
  const meters = entry.trim() === '' ? null : lengthMeters(Number(entry), unit);
  const valid = meters === null ? nullable : Number.isFinite(meters) && meters >= min && meters <= max;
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
      if (valid) synchronize(meters);
    }}>
    <Input disabled={disabled} aria-label={label} type="number" step="any" min={lengthValue(min, unit)} max={lengthValue(max, unit)} value={entry} aria-invalid={!valid && entry !== ''}
      onChange={event => {
        const raw = event.target.value;
        setEntry(raw);
        const next = raw === '' ? null : lengthMeters(Number(raw), unit);
        if (next === null ? nullable : Number.isFinite(next) && next >= min && next <= max) change(next);
      }}/>
    <Select disabled={disabled} aria-label={`${label} ${t('Unit')}`} value={unit} onChange={event => {
      const next = event.target.value as LengthUnit;
      setUnit(next); if (meters !== null && Number.isFinite(meters)) setEntry(measurementEntry(meters, next));
    }}><option value="m">m</option><option value="cm">cm</option></Select>
  </span></Field>
    {!valid && entry !== '' && <p role="alert" className="locator-muted">{t('Enter a measurement within the allowed range.')} {lengthValue(min, unit)}–{lengthValue(max, unit)} {unit}</p>}
  </div>;
}
