import { useEffect, useMemo, useRef, useState } from 'react';
import { Actions, Alert, Button, CompactSelect, DetailFacts, Disclosure, Panel, RefreshButton,
  Table, TableText, TableViewport } from '../../../../design/components';
import { locale, t } from '../../../../localization/i18n';
import type { LocatorApplication } from '../../application/locator';
import { equipmentHeat, equipmentShare, registeredRingTracks, sphereMeasure, type HeatMeasure } from '../../application/equipment-heat';
import type { EquipmentLocations, EquipmentMeasure } from '../../domain/models';
import { SceneViewport } from './SceneViewport';
import './locator.css';

const noProblems = new Set<string>();
const number = (value: number) => new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(value);
const placementKey = (sceneId: string, componentId: string) => JSON.stringify([sceneId, componentId]);
const stateLabel = (item: EquipmentLocations['equipment'][number]) => item.state === 'mapped'
  ? item.placements.length > 1 ? t('Multiple placements require review') : item.placements.length ? t('Located') : t('No saved placement')
  : item.state === 'ambiguous' ? t('Ambiguous identity') : item.state === 'pending' ? t('Mapping pending')
    : item.state === 'rejected' ? t('Mapping rejected') : t('Not linked');

export function EquipmentAnalysisScene({ application, sector, area, codes, measures, focusedCode, previewCode, focusVisit = 0, onFocus }: {
  application: LocatorApplication; sector: string; area: string; codes: string[];
  measures: EquipmentMeasure[];
  focusedCode: string; previewCode?: string; focusVisit?: number; onFocus: (code: string) => void;
}) {
  const key = JSON.stringify([sector, area, codes]);
  const [loaded, setLoaded] = useState<{ key: string; value: EquipmentLocations }>();
  const [failed, setFailed] = useState<{ key: string; message: string }>();
  const [refresh, setRefresh] = useState(0), [busy, setBusy] = useState(false);
  const [sceneId, setSceneId] = useState(''), [componentId, setComponentId] = useState('');
  const [placement, setPlacement] = useState(''), [visit, setVisit] = useState(0);
  const [metric, setMetric] = useState<HeatMeasure>('both');
  const modelSelection = useRef<{ code: string; sceneId: string; componentId: string } | undefined>(undefined);
  const result = loaded?.key === key ? loaded.value : undefined;
  const failure = failed?.key === key ? failed.message : undefined;
  const focused = result?.equipment.find(item => item.code === focusedCode);
  const scene = result?.scenes.find(value => value.id === sceneId) ?? result?.scenes[0];
  const preview = result?.equipment.find(item => item.code === previewCode && item.state === 'mapped');
  const previewPlacement = preview?.placements.length === 1 ? preview.placements[0]
    : previewCode === focusedCode ? preview?.placements.find(value => placementKey(value.sceneId, value.componentId) === placement) : undefined;
  const previewId = previewPlacement?.sceneId === scene?.id ? previewPlacement?.componentId : undefined;
  const measureKey = JSON.stringify(measures);
  const heat = useMemo(() => {
    if (!result || !scene) return undefined;
    const all = equipmentHeat(result, measures);
    return { metric, maximum: all.maximum, total: all.total, registeredTracks: registeredRingTracks(result, scene.id), values: new Map(scene.content.components.flatMap(component => {
      const value = all.values.get(placementKey(scene.id, component.id));
      return value === undefined ? [] : [[component.id, value] as const];
    })) };
  }, [result, scene, measureKey, metric]);
  const componentCodes = useMemo(() => new Map(scene?.content.components.map(component => [component.id,
    result?.equipment.filter(item => item.state === 'mapped' && item.placements.some(value =>
      value.sceneId === scene.id && value.componentId === component.id)).map(item => item.code) ?? [],
  ])), [result, scene]);
  useEffect(() => {
    let live = true;
    setBusy(true); setLoaded(undefined); setFailed(undefined); setPlacement(''); setComponentId('');
    void application.locateEquipment({ sector, area, codes }).then(value => {
      if (live) setLoaded({ key, value });
    }).catch(error => {
      if (live) setFailed({ key, message: error instanceof Error ? error.message : 'Equipment location is unavailable.' });
    }).finally(() => { if (live) setBusy(false); });
    return () => { live = false; };
  }, [application, key, refresh]);
  const choosePlacement = (choice: string) => {
    const target = focused?.placements.find(value => placementKey(value.sceneId, value.componentId) === choice);
    if (!target) return;
    setPlacement(choice); setSceneId(target.sceneId); setComponentId(target.componentId); setVisit(value => value + 1);
  };
  useEffect(() => {
    const manual = modelSelection.current;
    modelSelection.current = undefined;
    if (manual && manual.code === focusedCode && result?.scenes.some(value => value.id === manual.sceneId)) {
      setPlacement(placementKey(manual.sceneId, manual.componentId)); setSceneId(manual.sceneId); setComponentId(manual.componentId);
      setVisit(value => value + 1); return;
    }
    setPlacement(''); setComponentId('');
    if (focused?.placements.length === 1) choosePlacement(placementKey(focused.placements[0].sceneId, focused.placements[0].componentId));
  }, [result, focusedCode, focusVisit]);
  const selectComponent = (id: string) => {
    setComponentId(id);
    const linked = result?.equipment.filter(item => item.placements.some(value => value.sceneId === scene?.id && value.componentId === id));
    if (scene) {
      const code = linked?.[0]?.code ?? '';
      modelSelection.current = { code, sceneId: scene.id, componentId: id };
      onFocus(code);
    }
  };
  const focusedMeasure = measures.find(value => value.code === focusedCode);
  const sphereMetric = sphereMeasure(metric);
  const activeMeasure = sphereMetric ?? (metric === 'seconds' ? 'seconds' : 'frequency');
  const selectedComponent = scene?.content.components.find(value => value.id === componentId);
  const mapped = result?.equipment.filter(item => item.placements.length).length ?? 0;
  return <Panel className="locator-analysis-panel">
    <div className="locator-toolbar"><div className="locator-analysis-heading"><h2>{t('3D analysis model')}</h2>
      <p className="locator-muted">{sector} · {area}</p></div>
      <RefreshButton label="Refresh equipment locations" busy={busy} onClick={() => setRefresh(value => value + 1)} />
    </div>
    {busy && <p role="status">{t('Loading equipment locations…')}</p>}
    {failure && <Alert>{t(failure)} <Button variant="secondary" onClick={() => setRefresh(value => value + 1)}>{t('Retry')}</Button></Alert>}
    {result && <>
      {!!result.scenes.length && scene && <>
        <SceneViewport scene={scene} reference={result.referenceDimensions.find(value => value.id === scene.content.referenceId)}
          selectedId={componentId} previewId={previewId} problemAssetIds={noProblems} heat={heat} componentCodes={componentCodes} compact onSelect={selectComponent}
          focusRequest={componentId ? { componentId, visit } : undefined} />
        <Actions>
          <CompactSelect caption="3D" label="Analysis scene" value={scene.id}
            choices={result.scenes.map(value => ({ id: value.id, label: value.content.name }))}
            onChange={id => { setSceneId(id); setComponentId(''); setPlacement(''); }} />
          <CompactSelect caption="Visualization" value={metric}
            choices={[{ id: 'both', label: t('Dual rings') }, { id: 'frequency', label: t('Frequency surface') }, { id: 'seconds', label: t('Alarm-time surface') },
              { id: 'frequency-spheres', label: t('Frequency spheres') }, { id: 'seconds-spheres', label: t('Alarm-time spheres') }]}
            onChange={value => setMetric(value as typeof metric)} />
        </Actions>
        {!measures.length && <p>{t('Complete equipment totals are unavailable for this period. The model has no analytical colors.')}</p>}
        {heat && measures.length > 0 && <div className="locator-heat-legend" role="note" aria-label={t('Analytical heat scale')}>
          {metric === 'both' ? <>
            <span className="locator-metric-key"><i className="locator-frequency-swatch" aria-hidden="true" />{t('Frequency')}: 0–{number(heat.maximum.frequency)} {t('occurrences')}</span>
            <span className="locator-metric-key"><i className="locator-duration-swatch" aria-hidden="true" />{t('Alarm minutes')}: 0–{number(heat.maximum.seconds / 60)}</span>
          </> : <span className="locator-surface-scale">
            <strong>{t(activeMeasure === 'frequency' ? 'Frequency' : 'Accumulated alarm minutes')}{sphereMetric && <> · {t('Relative intensity')}</>}</strong>
            <span>0</span><i className={sphereMetric ? 'locator-sphere-gradient' : 'locator-surface-gradient'} aria-hidden="true" />
            <span>{number(activeMeasure === 'frequency' ? heat.maximum.frequency : heat.maximum.seconds / 60)} {t(activeMeasure === 'frequency' ? 'occurrences' : 'min')}</span>
          </span>}
          <span className="locator-metric-key"><i className="locator-selected-swatch" aria-hidden="true" />{t('Selected component')}</span>
          <span>{sphereMetric
            ? t('Color and opacity compare sensors with the highest mapped value across the selected scenes. Green: measured zero; yellow and orange: intermediate values; intense red: selected maximum. Missing data has no sphere. The center stays opaque in the same color; the edge fades smoothly. Hover and details retain the share of the selected total. Gold: selected component. Size is illustrative, not a physical influence radius.')
            : metric === 'both'
            ? t('Outer ring: frequency. Inner ring: alarm time. Each arc shows its value relative to the selected maximum. Registered components retain empty rings for zero or unavailable data; hover for values. Gold outline: selected component.')
            : t('Height and color compare values with the selected maximum. The surface is interpolated across the scene; background color does not indicate measured activity. Dots identify exact component values; baseline dots are zero. Missing data has no dot. The enlarged gold dot and halo identify the highlighted component. Hover a chart to preview; select equipment to keep it highlighted.')}</span>
        </div>}
      </>}
      {focused && <div className="locator-analysis-selection" aria-live="polite">
        <div className="locator-analysis-selection-heading"><h3>{focused.code}</h3><span className="locator-muted">{stateLabel(focused)}</span></div>
        <DetailFacts items={[
          { label: t('Frequency'), value: focusedMeasure ? number(focusedMeasure.frequency) : t('Unavailable') },
          { label: t('Accumulated alarm minutes'), value: focusedMeasure ? number(focusedMeasure.seconds / 60) : t('Unavailable') },
          ...sphereMetric && heat ? [{ label: t('Share of selected total'), value: focusedMeasure
            ? `${number(equipmentShare(focusedMeasure[sphereMetric], heat.total[sphereMetric]) * 100)}%` : t('Unavailable') }] : [],
        ]} />
        {focused.placements.length > 1 && <CompactSelect caption="Placement" label="Equipment placement" value={placement}
          choices={[{ id: '', label: t('Choose an explicit placement') }, ...focused.placements.map(value => ({
            id: placementKey(value.sceneId, value.componentId), label: `${value.sceneName} · ${value.label} (${t(value.verification === 'surveyed' ? 'Surveyed' : 'Provisional')})`,
          }))]} onChange={choosePlacement} />}
      </div>}
      {result.equipment.some(item => item.state === 'mapped' && item.placements.length > 1) &&
        <p role="note">{t('Equipment with multiple placements has no analytical markers. Review its links in Asset Locator.')}</p>}
      <p role="status" className="locator-muted">{t('{0} of {1} selected equipment items have a saved placement.', [mapped, codes.length])}</p>
      {scene && <>
        <Disclosure summary={t('Browse model components')}>
          <CompactSelect caption="Model component" value={componentId}
            choices={[{ id: '', label: t('Select a component') }, ...scene.content.components.map(value => ({ id: value.id, label: value.label }))]}
            onChange={selectComponent} />
          {selectedComponent && <p>{selectedComponent.label} · {t(selectedComponent.verification === 'surveyed' ? 'Surveyed' : 'Provisional')}
            {!result.equipment.some(item => item.placements.some(value => value.sceneId === scene.id && value.componentId === componentId)) && <> · {t('No selected analytical equipment is linked to this component.')}</>}</p>}
        </Disclosure>
      </>}
      {!result.scenes.length && <p>{t('No physical placement is available for this selection yet. Statistics remain available in Data Analysis.')}</p>}
      <Disclosure summary={t('Equipment location details')}>
      <p className="locator-muted">{t('Only explicit source mappings or exact analytical aliases are located. Register and link missing equipment in Asset Locator, then refresh here.')}</p>
      <p className="locator-muted">{t('Colors compare the selected equipment across all available scenes for this reporting period. Alarm time is accumulated, may overlap and is not downtime or live health.')}</p>
      <TableViewport><Table className="locator-analysis-equipment">
        <caption>{t('Selected equipment · physical coverage and measures')}</caption>
        <thead><tr><th scope="col" data-align="text">{t('Equipment code')}</th><th scope="col" data-align="text">{t('Location status')}</th>
          <th scope="col" data-align="number">{t('Frequency')}</th><th scope="col" data-align="number">{t('Alarm minutes')}</th></tr></thead>
        <tbody>{codes.map(code => {
          const item = result.equipment.find(value => value.code === code), measure = measures.find(value => value.code === code);
          return <tr key={code} data-selected={code === focusedCode}><th scope="row" data-align="text">
            <Button variant="text" aria-pressed={code === focusedCode} onClick={() => onFocus(code)}><TableText>{code}</TableText></Button></th>
            <td data-align="text">{item ? stateLabel(item) : t('Unavailable')}</td>
            <td data-align="number">{measure ? number(measure.frequency) : t('Unavailable')}</td>
            <td data-align="number">{measure ? number(measure.seconds / 60) : t('Unavailable')}</td></tr>;
        })}</tbody>
      </Table></TableViewport>
      </Disclosure>
    </>}
  </Panel>;
}
