import { t } from "../../../../localization/i18n";
import { useEffect, useState, type ReactNode } from 'react';
import { Actions, Button, DeleteButton, Disclosure, Field, FieldRow, Input, Select, Textarea } from '../../../../design/components';
import { isRollerKind, isTransportKind, type Component, type Asset } from '../../domain/models';
import { ComponentTemplatePicker } from './ComponentTemplatePicker';
import { dimensionFactor, fromMeters, toMeters, type MetricScale } from '../../domain/measurements';
import { MetricLengthField } from './MetricLengthField';
import { RollerGroupsEditor } from './RollerGroupsEditor';
import { changeComponentKind } from '../../application/roller-groups';
import { RollerDimensionsEditor } from './RollerDimensionsEditor';
export function ComponentEditor({ component, assets, pending, change, duplicate, remove, scale, onValidityChange, positionControls }: {
  component: Component;
  assets: Asset[];
  pending: boolean;
  change: (component: Component) => void;
  duplicate: () => void;
  remove: () => void;
  scale?: MetricScale;
  onValidityChange?: (valid: boolean) => void;
  positionControls?: ReactNode;
}) {
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  useEffect(() => { if (!isTransportKind(component.kind)) setInvalid(previous => previous.surface ? { ...previous, surface: false } : previous); }, [component.kind]);
  useEffect(() => { onValidityChange?.(!Object.values(invalid).some(Boolean)); }, [invalid, onValidityChange]);
  useEffect(() => () => onValidityChange?.(true), [onValidityChange]);
  const validity = (key: string, valid: boolean) => setInvalid(previous => previous[key] === !valid ? previous : { ...previous, [key]: !valid });
  const field = <K extends keyof Component>(key: K, value: Component[K]) => change({ ...component, [key]: value, verification: key === 'verification' ? value as Component['verification'] : 'provisional' });
  const dimension = (key: 'width' | 'depth' | 'height', label: string) => scale ?
    <MetricLengthField key={key} label={t(label)} value={toMeters(component[key], key, scale)} min={dimensionFactor(scale, key) * .001} max={dimensionFactor(scale, key)} change={value => value !== null && field(key, fromMeters(value, key, scale))} onValidityChange={valid => validity(key, valid)}/> :
    <Field key={key}><span className="locator-field-label">{t(key)} {t('(schematic units)')}</span><Input type="number" min={.001} max={1} step={.001} value={component[key]} onChange={event => field(key, Number(event.target.value))}/></Field>;
  return <fieldset disabled={pending} className="locator-fields locator-component-editor"><legend>{t('Selected component')}</legend>
    <Field>{t('Label')}<Input value={component.label} maxLength={160} onChange={event => field('label', event.target.value)}/></Field>
    <ComponentTemplatePicker className="locator-form-grid" kind={component.kind} editing change={kind => change(changeComponentKind(component, kind))}/>
    <fieldset className="locator-fields locator-form-section"><legend>{t('Body and transport dimensions')}</legend>
      <FieldRow className="locator-form-grid">
        {dimension('width', 'Length')}{dimension('depth', 'Width')}{dimension('height', 'Height')}
        {scale && isTransportKind(component.kind) && <MetricLengthField label={t('Transport surface height')} nullable
          value={component.elevation === null ? null : toMeters(component.elevation + component.height, 'elevation', scale)}
          min={(component.height - 1) * scale.vertical} max={(component.height + 1) * scale.vertical}
          change={value => field('elevation', value === null ? null : fromMeters(value, 'elevation', scale) - component.height)} onValidityChange={valid => validity('surface', valid)}/>}
      </FieldRow>
      <p className="locator-muted">{t('Dimensions describe the component body and footprint. Template details remain schematic.')}</p>
    </fieldset>
    <fieldset className="locator-fields locator-form-section"><legend>{t('Position and movement')}</legend>
      <FieldRow className="locator-form-grid">
        {(['x', 'y'] as const).map(key => scale ?
          <MetricLengthField key={key} label={t(key === 'x' ? 'Position X' : 'Position Y')} value={toMeters(component[key], key, scale)} min={0} max={dimensionFactor(scale, key)} change={value => value !== null && field(key, fromMeters(value, key, scale))} onValidityChange={valid => validity(key, valid)}/> :
          <Field key={key}><span className="locator-field-label">{key.toUpperCase()} {t('(0\u20131)')}</span><Input type="number" min={0} max={1} step={.001} value={component[key]} onChange={event => field(key, Number(event.target.value))}/></Field>)}
        {scale ? <MetricLengthField label={t('Elevation (unknown if empty)')} value={component.elevation === null ? null : toMeters(component.elevation, 'elevation', scale)} min={-scale.vertical} max={scale.vertical} nullable change={value => field('elevation', value === null ? null : fromMeters(value, 'elevation', scale))} onValidityChange={valid => validity('elevation', valid)}/> :
          <Field><span className="locator-field-label">{t('Elevation (unknown if empty)')}</span><Input type="number" min={-1} max={1} step={.001} value={component.elevation ?? ''} onChange={event => field('elevation', event.target.value === '' ? null : Number(event.target.value))}/></Field>}
        <Field><span className="locator-field-label">{t('Rotation (degrees)')}</span><Input type="number" min={-360} max={360} step={1} value={component.rotation} onChange={event => field('rotation', Number(event.target.value))}/></Field>
      </FieldRow>
      {positionControls}
    </fieldset>
    {isRollerKind(component.kind) && <RollerGroupsEditor component={component} change={change}/>}
    {isRollerKind(component.kind) && <RollerDimensionsEditor component={component} scale={scale} change={change} onValidityChange={valid => validity('rollers', valid)}/>}
    <Disclosure summary={t('Asset link and evidence')} className="locator-form-section" open={!!component.assetId}>
      <div className="locator-fields">
        <Field>{t('Registered asset link')}<Select value={component.assetId} onChange={event => field('assetId', event.target.value)}><option value="">{t('Unlinked schematic component')}</option>{assets.map(asset => <option key={asset.id} value={asset.id}>{asset.code}{' \u2014 '}{asset.name}</option>)}</Select></Field>
        <Field>{t('Survey / mapping evidence')}<Textarea value={component.note} maxLength={2000} onChange={event => field('note', event.target.value)}/></Field>
        <Field>{t('Placement verification')}<Select value={component.verification} onChange={event => change({ ...component, verification: event.target.value as Component['verification'] })}><option value="provisional">{t('Provisional \u2014 physical position pending')}</option><option value="surveyed" disabled={!component.assetId || component.elevation === null || !component.note.trim()}>{t('Surveyed \u2014 explicit asset, elevation and evidence')}</option></Select></Field>
      </div>
    </Disclosure>
    <Actions><Button variant="secondary" onClick={duplicate}>{t('Duplicate component')}</Button><DeleteButton label={t('Remove component from draft scene')} onClick={remove}/></Actions>
  </fieldset>;
}
