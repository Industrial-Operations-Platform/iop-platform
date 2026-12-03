import { t } from "../../../../localization/i18n";
import { useEffect, useState } from 'react';
import { Actions, Button, DeleteButton, Field, FieldRow, Input, Select, Textarea } from '../../../../design/components';
import { componentLabel } from './component-label';
import { componentKinds, isRollerKind, type Component, type Asset } from '../../domain/models';
import { dimensionFactor, fromMeters, toMeters, type MetricScale } from '../../domain/measurements';
import { MetricLengthField } from './MetricLengthField';
import { RollerGroupsEditor } from './RollerGroupsEditor';
import { changeComponentKind } from '../../application/roller-groups';
export function ComponentEditor({ component, assets, pending, change, duplicate, remove, scale, onValidityChange }: {
  component: Component;
  assets: Asset[];
  pending: boolean;
  change: (component: Component) => void;
  duplicate: () => void;
  remove: () => void;
  scale?: MetricScale;
  onValidityChange?: (valid: boolean) => void;
}) {
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  useEffect(() => { onValidityChange?.(!Object.values(invalid).some(Boolean)); }, [invalid, onValidityChange]);
  useEffect(() => () => onValidityChange?.(true), [onValidityChange]);
  const validity = (key: string, valid: boolean) => setInvalid(previous => previous[key] === !valid ? previous : { ...previous, [key]: !valid });
  const field = <K extends keyof Component>(key: K, value: Component[K]) => change({ ...component, [key]: value, verification: key === 'verification' ? value as Component['verification'] : 'provisional' });
  return <fieldset disabled={pending} className="locator-fields locator-component-editor"><legend>{t("Selected component")}</legend>
  <Field>{t("Label")}<Input value={component.label} maxLength={160} onChange={e => field('label', e.target.value)}/></Field>
  <Field>{t("Reusable component")}<Select value={component.kind} onChange={e => change(changeComponentKind(component, e.target.value as Component['kind']))}>{componentKinds.map(k => <option key={k} value={k}>{componentLabel(k)}</option>)}</Select></Field>
  {scale ? <>
    <FieldRow>{([['width', 'Length'], ['depth', 'Width'], ['height', 'Height']] as const).map(([key, label]) => <MetricLengthField key={key} label={t(label)} value={toMeters(component[key], key, scale)} min={dimensionFactor(scale, key) * .001} max={dimensionFactor(scale, key)} change={value => value !== null && field(key, fromMeters(value, key, scale))} onValidityChange={valid => validity(key, valid)}/>)}</FieldRow>
    <FieldRow>{([['x', 'Position X'], ['y', 'Position Y']] as const).map(([key, label]) => <MetricLengthField key={key} label={t(label)} value={toMeters(component[key], key, scale)} min={0} max={dimensionFactor(scale, key)} change={value => value !== null && field(key, fromMeters(value, key, scale))} onValidityChange={valid => validity(key, valid)}/>)}
      <MetricLengthField label={t('Elevation (unknown if empty)')} value={component.elevation === null ? null : toMeters(component.elevation, 'elevation', scale)} min={-scale.vertical} max={scale.vertical} nullable change={value => field('elevation', value === null ? null : fromMeters(value, 'elevation', scale))} onValidityChange={valid => validity('elevation', valid)}/></FieldRow>
    <p className="locator-muted">{t('Dimensions describe the component body and footprint. Template details remain schematic.')}</p>
  </> : <>
    <FieldRow>{(['width', 'depth', 'height'] as const).map(k => <Field key={k}>{t(k)}{t("(schematic units)")}<Input type="number" min={0.001} max={1} step={0.001} value={component[k]} onChange={e => field(k, Number(e.target.value))}/></Field>)}</FieldRow>
    <FieldRow>{(['x', 'y'] as const).map(k => <Field key={k}>{k.toUpperCase()}{t("(0\u20131)")}<Input type="number" min={0} max={1} step={0.001} value={component[k]} onChange={e => field(k, Number(e.target.value))}/></Field>)}<Field>{t("Elevation (unknown if empty)")}<Input type="number" min={-1} max={1} step={0.001} value={component.elevation ?? ''} onChange={e => field('elevation', e.target.value === '' ? null : Number(e.target.value))}/></Field></FieldRow>
  </>}
  <Field>{t("Rotation (degrees)")}<Input type="number" min={-360} max={360} step={1} value={component.rotation} onChange={e => field('rotation', Number(e.target.value))}/></Field>
  {isRollerKind(component.kind) && <RollerGroupsEditor component={component} change={change}/>}
  <Field>{t("Registered asset link")}<Select value={component.assetId} onChange={e => field('assetId', e.target.value)}><option value="">{t("Unlinked schematic component")}</option>{assets.map(a => <option key={a.id} value={a.id}>{a.code}{t(" \u2014 ")}{a.name}</option>)}</Select></Field>
  <Field>{t("Survey / mapping evidence")}<Textarea value={component.note} maxLength={2000} onChange={e => field('note', e.target.value)}/></Field>
  <Field>{t("Placement verification")}<Select value={component.verification} onChange={e => change({ ...component, verification: e.target.value as Component['verification'] })}><option value="provisional">{t("Provisional \u2014 physical position pending")}</option><option value="surveyed" disabled={!component.assetId || component.elevation === null || !component.note.trim()}>{t("Surveyed \u2014 explicit asset, elevation and evidence")}</option></Select></Field>
  <Actions><Button variant="secondary" onClick={duplicate}>{t("Duplicate component")}</Button><DeleteButton label={t("Remove component from draft scene")} onClick={remove}/></Actions>
 </fieldset>;
}
