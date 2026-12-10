import { useEffect, useRef, useState } from 'react';
import { Button, Field, FieldRow, Input } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import { circularMinimumCount, circularRollerSpacing } from '../../domain/circular-curve';
import { formatLength, type MetricScale } from '../../domain/measurements';
import type { CircularCurve, Component } from '../../domain/models';
import { circularCurveCount, configureCircularCurve, withCircularCurve, withCircularSpacing } from '../../application/circular-curve';
import { MetricLengthField } from './MetricLengthField';

function CurveGuide({ profile }: { profile: CircularCurve }) {
  const sweep = profile.angle * Math.PI / 180, inner = 45 * (1 - profile.rollerLength / profile.outerRadius);
  const arc = Array.from({ length: 65 }, (_, index) => `${60 + 45 * Math.cos(sweep * index / 64)},${60 - 45 * Math.sin(sweep * index / 64)}`).join(' ');
  return <svg width="100%" height="120" viewBox="0 0 180 120" role="img" aria-label={t('Circular curve radius and angle guide')}>
    <circle cx={60} cy={60} r={45} fill="none" stroke="currentColor" strokeDasharray="3 4" opacity={.3}/>
    <polyline points={arc} fill="none" stroke="currentColor" strokeWidth={2}/>
    {[.1, .3, .5, .7, .9].map(fraction => {
      const angle = sweep * fraction;
      return <line key={fraction} x1={60 + inner * Math.cos(angle)} y1={60 - inner * Math.sin(angle)}
        x2={60 + 45 * Math.cos(angle)} y2={60 - 45 * Math.sin(angle)} stroke="currentColor" strokeWidth={3}/>;
    })}
    <circle cx={60} cy={60} r={2} fill="currentColor"/>
    <line x1={60} y1={60} x2={105} y2={60} stroke="currentColor"/>
    <text x={80} y={55} fill="currentColor">R</text>
    <text x={120} y={60} fill="currentColor">{profile.angle}°</text>
  </svg>;
}

export function CircularCurveEditor({ component, scale, change, onValidityChange }: {
  component: Component; scale?: MetricScale; change: (component: Component) => void; onValidityChange: (valid: boolean) => void;
}) {
  const profile = component.circularCurve;
  const [angle, setAngle] = useState(String(profile?.angle ?? 90)), [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState(false);
  const report = useRef(onValidityChange); report.current = onValidityChange;
  useEffect(() => setAngle(String(profile?.angle ?? 90)), [component.id, profile?.angle]);
  const angleValid = angle.trim() !== '' && Number.isFinite(Number(angle)) && Number(angle) >= 1 && Number(angle) <= 360;
  useEffect(() => { report.current(!failed && !Object.values(invalid).some(Boolean) && (!profile || angleValid)); }, [failed, invalid, profile, angleValid]);
  useEffect(() => () => report.current(true), []);
  const attempt = (operation: () => Component) => {
    try { const next = operation(); setFailed(false); change(next); } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      setFailed(true);
    }
  };
  if (!scale) return <p className="locator-muted">{t('Set a scene scale to configure a circular curve.')}</p>;
  if (!profile) return <fieldset className="locator-fields locator-form-section"><legend>{t('Circular curve')}</legend>
    <p className="locator-muted">{t('Define the curve by angle and outer roller-tip radius instead of total length.')}</p>
    <Button variant="secondary" onClick={() => attempt(() => configureCircularCurve(component, scale))}>{t('Configure circular geometry')}</Button>
    {failed && <p role="alert">{t('Check the curve radius and roller measurements against the scene limits.')}</p>}
  </fieldset>;
  const count = circularCurveCount(component), spacing = circularRollerSpacing(profile, count) * scale.width;
  const valid = (key: string) => (value: boolean) => setInvalid(before => before[key] === !value ? before : { ...before, [key]: !value });
  const update = (key: keyof CircularCurve, value: number) => attempt(() => withCircularCurve(component, { ...profile, [key]: value }, scale));
  return <fieldset className="locator-fields locator-form-section"><legend>{t('Circular curve')}</legend>
    <CurveGuide profile={profile}/>
    <FieldRow className="locator-form-grid">
      <Field>{t('Curve angle (degrees)')}<Input type="number" min={1} max={360} step="any" value={angle} aria-invalid={!angleValid}
        onChange={event => { const raw = event.target.value; setAngle(raw);
          if (raw.trim() !== '' && Number.isFinite(Number(raw)) && Number(raw) >= 1 && Number(raw) <= 360) update('angle', Number(raw)); }}/></Field>
      <MetricLengthField label={t('Outer roller-tip radius')} value={profile.outerRadius * scale.width}
        min={(profile.rollerLength + .000001) * scale.width} max={.5 * scale.width}
        change={value => value !== null && update('outerRadius', value / scale.width)} onValidityChange={valid('radius')}/>
      <MetricLengthField label={t('Roller center spacing')} value={spacing}
        min={circularRollerSpacing(profile, 256) * scale.width} max={circularRollerSpacing(profile, circularMinimumCount(profile)) * scale.width}
        change={value => value !== null && attempt(() => withCircularSpacing(component, value, scale))} onValidityChange={valid('spacing')}/>
      <MetricLengthField label={t('Roller axial length')} value={profile.rollerLength * scale.width} min={.000001 * scale.width}
        max={(profile.outerRadius - .000001) * scale.width}
        change={value => value !== null && update('rollerLength', value / scale.width)} onValidityChange={valid('length')}/>
      <MetricLengthField label={t('Roller diameter')} value={profile.rollerDiameter * scale.width} min={.000001 * scale.width}
        max={component.height * scale.vertical} change={value => value !== null && update('rollerDiameter', Math.min(value / scale.width, component.height * .3))} onValidityChange={valid('diameter')}/>
    </FieldRow>
    <p className="locator-muted">{t('Radius is measured from the circle center to the outer roller tip. Spacing is the direct distance between roller centers; angle and radius stay fixed.')}</p>
    <p role="status" className="locator-muted">{t('Total rollers:')} {count} · {t('Actual roller spacing:')} {formatLength(spacing)}</p>
    <p className="locator-muted">{t('360 degrees closes the circle. Length and width are calculated from the circular geometry.')}</p>
    {!angleValid && <p role="alert">{t('Choose a curve angle between 1 and 360 degrees.')}</p>}
    {failed && <p role="alert">{t('Check the curve radius and roller measurements against the scene limits.')}</p>}
  </fieldset>;
}
