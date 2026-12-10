import { t } from "../../../../localization/i18n";
import { useEffect, useState, type ReactNode } from 'react';
import { Disclosure, Field, FieldRow, Input, Select, Textarea } from '../../../../design/components';
import { isRollerKind, isTransportKind, type Component } from '../../domain/models';
import { ComponentTemplatePicker } from './ComponentTemplatePicker';
import { dimensionFactor, fromMeters, toMeters, type MetricScale } from '../../domain/measurements';
import { MetricLengthField } from './MetricLengthField';
import { curveRollerCountBounds, withCurveDriveGroups } from '../../application/curve-spacing';
import { circularMinimumCount } from '../../domain/circular-curve';
import { CircularCurveEditor } from './CircularCurveEditor';
import { CurveSpacingEditor } from './CurveSpacingEditor';
import { RollerGroupsEditor } from './RollerGroupsEditor';
import { changeComponentKind } from '../../application/roller-groups';
import { RollerDimensionsEditor } from './RollerDimensionsEditor';
import { BeltJunctionEditor } from './BeltJunctionEditor';
import { MultiBeltEditor } from './MultiBeltEditor';
import { TransportProfileEditor } from './TransportProfileEditor';
import { TaperedRollerEditor } from './TaperedRollerEditor';
export function ComponentEditor({ component, assetLinkControl, pending, change, scale, onValidityChange, positionControls, componentTypeControl }: {
  component: Component;
  assetLinkControl: ReactNode;
  pending: boolean;
  change: (component: Component) => void;
  scale?: MetricScale;
  onValidityChange?: (valid: boolean) => void;
  positionControls?: ReactNode;
  componentTypeControl?: ReactNode;
}) {
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  useEffect(() => { if (!isTransportKind(component.kind)) setInvalid(previous => previous.surface ? { ...previous, surface: false } : previous); }, [component.kind]);
  useEffect(() => { onValidityChange?.(!Object.values(invalid).some(Boolean)); }, [invalid, onValidityChange]);
  useEffect(() => () => onValidityChange?.(true), [onValidityChange]);
  const validity = (key: string, valid: boolean) => setInvalid(previous => previous[key] === !valid ? previous : { ...previous, [key]: !valid });
  const field = <K extends keyof Component>(key: K, value: Component[K]) => change({ ...component, [key]: value, verification: key === 'verification' ? value as Component['verification'] : 'provisional' });
  const curveBounds = component.circularCurve ? { min: circularMinimumCount(component.circularCurve), max: 256 } : scale && (component.kind === 'roller-curve' || component.kind === 'roller-s-curve') ? curveRollerCountBounds(component, scale) : undefined;
  const dimension = (key: 'width' | 'depth' | 'height', label: string) => scale ?
    <MetricLengthField key={key} label={t(label)} value={toMeters(component[key], key, scale)} min={dimensionFactor(scale, key) * .001} max={dimensionFactor(scale, key)} change={value => value !== null && field(key, fromMeters(value, key, scale))} onValidityChange={valid => validity(key, valid)}/> :
    <Field key={key}><span className="locator-field-label">{t(key)} {t('(schematic units)')}</span><Input type="number" min={.001} max={1} step={.001} value={component[key]} onChange={event => field(key, Number(event.target.value))}/></Field>;
  return <fieldset disabled={pending} className="locator-fields locator-component-editor"><legend>{t('Selected component')}</legend>
    {componentTypeControl}
    <Field>{t('Label')}<Input value={component.label} maxLength={160} onChange={event => field('label', event.target.value)}/></Field>
    <ComponentTemplatePicker className="locator-form-grid" kind={component.kind} editing change={kind => change(changeComponentKind(component, kind))}/>
    {component.kind === 'roller-curve' && <CircularCurveEditor key={"circular-" + component.id} component={component} scale={scale} change={change} onValidityChange={valid => validity('circular', valid)}/>}
    <fieldset className="locator-fields locator-form-section"><legend>{t('Body and transport dimensions')}</legend>
      <FieldRow className="locator-form-grid">
        {component.kind !== 'roller-curve' && <>{dimension('width', 'Length')}{dimension('depth', 'Width')}</>}{dimension('height', 'Height')}
        {scale && isTransportKind(component.kind) && !component.transportProfile && <MetricLengthField label={t('Transport surface height')} nullable
          value={component.elevation === null ? null : toMeters(component.elevation + component.height, 'elevation', scale)}
          min={(component.height - 1) * scale.vertical} max={(component.height + 1) * scale.vertical}
          change={value => field('elevation', value === null ? null : fromMeters(value, 'elevation', scale) - component.height)} onValidityChange={valid => validity('surface', valid)}/>}
      </FieldRow>
      <p className="locator-muted">{t('Dimensions describe the component body and footprint. Template details remain schematic.')}</p>
    </fieldset>
    {isTransportKind(component.kind) && <TransportProfileEditor key={component.id} component={component} scale={scale} change={change} onValidityChange={valid => validity('transport', valid)}/>}
    {component.kind === 'belt-junction' && <BeltJunctionEditor component={component} change={change} onValidityChange={valid => validity('junction', valid)}/>}
    {component.kind === 'multi-belt' && <MultiBeltEditor component={component} scale={scale} change={change} onValidityChange={valid => validity('belts', valid)}/>}
    {component.kind === 'tapered-roller-curve' && <TaperedRollerEditor component={component} change={change} onValidityChange={valid => validity('tapered', valid)}/>}
    <fieldset className="locator-fields locator-form-section"><legend>{t('Position and movement')}</legend>
      <FieldRow className="locator-form-grid">
        {(['x', 'y'] as const).map(key => scale ?
          <MetricLengthField key={key} label={t(key === 'x' ? 'Position X' : 'Position Z')} value={toMeters(component[key], key, scale)} min={0} max={dimensionFactor(scale, key)} change={value => value !== null && field(key, fromMeters(value, key, scale))} onValidityChange={valid => validity(key, valid)}/> :
          <Field key={key}><span className="locator-field-label">{key === 'y' ? 'Z' : 'X'} {t('(0\u20131)')}</span><Input type="number" min={0} max={1} step={.001} value={component[key]} onChange={event => field(key, Number(event.target.value))}/></Field>)}
        {!component.transportProfile && (scale ? <MetricLengthField label={t('Elevation (unknown if empty)')} value={component.elevation === null ? null : toMeters(component.elevation, 'elevation', scale)} min={-scale.vertical} max={scale.vertical} nullable change={value => field('elevation', value === null ? null : fromMeters(value, 'elevation', scale))} onValidityChange={valid => validity('elevation', valid)}/> :
          <Field><span className="locator-field-label">{t('Elevation (unknown if empty)')}</span><Input type="number" min={-1} max={1} step={.001} value={component.elevation ?? ''} onChange={event => field('elevation', event.target.value === '' ? null : Number(event.target.value))}/></Field>)}
        <Field><span className="locator-field-label">{t('Rotation (degrees)')}</span><Input type="number" min={-360} max={360} step={1} value={component.rotation} onChange={event => field('rotation', Number(event.target.value))}/></Field>
      </FieldRow>
      {positionControls}
    </fieldset>
    {component.kind === 'roller-s-curve' && <CurveSpacingEditor key={"spacing-" + component.id} component={component} scale={scale} change={change} onValidityChange={valid => validity('spacing', valid)}/>}
    {isRollerKind(component.kind) && <RollerGroupsEditor component={component} countBounds={curveBounds} change={next => change(!component.circularCurve && curveBounds && scale ? withCurveDriveGroups(component, next, scale) : next)}/>}
    {isRollerKind(component.kind) && !component.circularCurve && <RollerDimensionsEditor component={component} scale={scale} change={change} onValidityChange={valid => validity('rollers', valid)}/>}
    <Disclosure summary={t('Asset link and evidence')} className="locator-form-section" open={!!component.assetId}>
      <div className="locator-fields">
        {assetLinkControl}
        <Field>{t('Survey / mapping evidence')}<Textarea value={component.note} maxLength={2000} onChange={event => field('note', event.target.value)}/></Field>
        <Field>{t('Placement verification')}<Select value={component.verification} onChange={event => change({ ...component, verification: event.target.value as Component['verification'] })}><option value="provisional">{t('Provisional \u2014 physical position pending')}</option><option value="surveyed" disabled={!component.assetId || component.elevation === null || !component.note.trim()}>{t('Surveyed \u2014 explicit asset, elevation and evidence')}</option></Select></Field>
      </div>
    </Disclosure>
  </fieldset>;
}
