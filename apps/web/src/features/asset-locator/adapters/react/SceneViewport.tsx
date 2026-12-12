import { locale, t } from '../../../../localization/i18n';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, Disclosure } from '../../../../design/components';
import { identity, darkIdentity } from '../../../../design/identity';
import { useAppearance } from '../../../../design/useAppearance';
import type { Scene, ReferenceDimensions } from '../../domain/models';
import type { CameraControls, CameraState, HoverTarget } from '../three/renderer';
import { equipmentShare, sphereMeasure, type EquipmentHeat, type HeatMeasure } from '../../application/equipment-heat';
import { referenceUrl } from '../http/gateway';
import { recenterCamera } from './camera-state';
import { formatLength, metricScale, sceneUnits } from '../../domain/measurements';
import { CameraToolbar } from './CameraToolbar';
import { useCameraPreset } from './useCameraPreset';
import type { CameraPreset } from '../three/camera-motion';

export function SceneViewport({ scene, reference, selectedId, selectedIds, previewId, problemAssetIds, heat, componentCodes, onSelect, onPlace, showGuide = false, cameraState, onCameraChange, focusRequest, compact = false, active: isActive = true }: {
  active?: boolean;
  compact?: boolean;
  scene: Scene;
  reference?: ReferenceDimensions;
  selectedId: string;
  selectedIds?: readonly string[];
  previewId?: string;
  problemAssetIds: Set<string>;
  heat?: EquipmentHeat & { metric: HeatMeasure };
  componentCodes?: ReadonlyMap<string, readonly string[]>;
  onSelect: (id: string, additive?: boolean) => void;
  onPlace?: (point: { x: number; y: number }) => void;
  showGuide?: boolean;
  cameraState?: CameraState;
  onCameraChange?: (camera: CameraState) => void;
  focusRequest?: { componentId: string; visit: number };
}) {
  const element = useRef<HTMLDivElement>(null), renderer = useRef<CameraControls | null>(null);
  const camera = useRef<CameraState | undefined>(cameraState), sceneId = useRef(scene.id), focused = useRef('');
  const select = useRef(onSelect), place = useRef(onPlace), cameraChanged = useRef(onCameraChange), selection = useRef<string | readonly string[]>(selectedIds ?? selectedId), focus = useRef(focusRequest);
  select.current = onSelect; place.current = onPlace; cameraChanged.current = onCameraChange; selection.current = previewId || (selectedIds ?? selectedId); focus.current = focusRequest;
  const [unavailable, setUnavailable] = useState(false), [imageError, setImageError] = useState(false);
  const [ready, setReady] = useState(false);
  const [showBase, setShowBase] = useState(true);
  const { selectedPreset, selectPreset, cameraMoved } = useCameraPreset();
  const [hovered, setHovered] = useState<HoverTarget | null>(null);
  const tooltip = useRef<HTMLDivElement>(null);
  const hoveredComponent = scene.content.components.find(component => component.id === hovered?.id);
  const activity = hoveredComponent && heat?.values.get(hoveredComponent.id);
  const sphereMetric = heat && sphereMeasure(heat.metric);
  const codes = hoveredComponent && (componentCodes?.get(hoveredComponent.id) ?? activity?.codes);
  useLayoutEffect(() => {
    if (!hovered || !tooltip.current || !element.current) return;
    const label = tooltip.current, host = element.current;
    label.style.left = `${Math.max(8, Math.min(hovered.x + 12, host.clientWidth - label.offsetWidth - 8))}px`;
    label.style.top = `${Math.max(8, Math.min(hovered.y + 12, host.clientHeight - label.offsetHeight - 8))}px`;
  }, [hovered, codes, activity]);
  const { resolved } = useAppearance();
  const scale = metricScale(scene.content.widthMeters, reference ? reference.width / reference.height : sceneUnits.defaultAspect);
  const applyFocus = (view: CameraControls) => {
    const request = focus.current, key = request ? `${scene.id}:${request.componentId}:${request.visit}` : '';
    if (request && focused.current !== key) { view.focus(request.componentId); focused.current = key; }
  };
  useLayoutEffect(() => {
    setReady(false);
    if (!isActive || !element.current) return;
    setUnavailable(false); setImageError(false); setHovered(null);
    let view: CameraControls | null = null, active = true;
    const host = element.current;
    void import('../three/renderer').then(({ createSceneRenderer }) => {
      if (!active) return;
      if (sceneId.current !== scene.id) { camera.current = recenterCamera(camera.current); sceneId.current = scene.id; }
      view = createSceneRenderer(host, {
        scene, aspect: reference ? reference.width / reference.height : 1.65,
        referenceUrl: showGuide && reference ? referenceUrl(reference.id) : undefined,
        palette: resolved === 'dark' ? darkIdentity : identity, selectedId: typeof selection.current === 'string' ? selection.current : '', selectedIds: typeof selection.current === 'string' ? undefined : selection.current, showBase, problemAssetIds, heat, cameraState: camera.current,
        onCameraChange: value => { if (active) { cameraMoved(value); setHovered(null); camera.current = value; cameraChanged.current?.(value); } },
        onSelect: (id, additive) => select.current(id, additive), onPlace: point => place.current?.(point),
        onHover: target => { if (active) setHovered(target); },
        onReferenceError: () => { if (active) setImageError(true); },
        onContextLost: () => {
          if (!active) return;
          if (view) { camera.current = view.snapshot(); cameraChanged.current?.(camera.current); view.dispose(); view = null; }
          renderer.current = null;
          setReady(false);
          setHovered(null);
          setUnavailable(true);
        },
      });
      renderer.current = view;
      view.select(selection.current);
      applyFocus(view);
      setReady(true);
    }).catch(() => { if (active) { setUnavailable(true); setHovered(null); host.replaceChildren(); } });
    return () => {
      active = false;
      if (view) { camera.current = view.snapshot(); cameraChanged.current?.(camera.current); view.dispose(); }
      renderer.current = null;
    };
  }, [scene, reference, problemAssetIds, heat, resolved, showGuide, showBase, isActive]);
  useEffect(() => { renderer.current?.select(previewId || (selectedIds ?? selectedId)); }, [selectedId, selectedIds, previewId]);
  useEffect(() => { if (renderer.current) applyFocus(renderer.current); }, [scene.id, focusRequest?.componentId, focusRequest?.visit]);
  const preset = (value: CameraPreset) => {
    const view = renderer.current;
    if (!view) return;
    view.preset(value); selectPreset(value, view.snapshot());
    if (value === 'bottom') setShowBase(false);
  };
  const key = (event: React.KeyboardEvent) => {
    if (!renderer.current) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => event.shiftKey ? renderer.current?.rotate(-.15) : renderer.current?.pan(-1, 0),
      ArrowRight: () => event.shiftKey ? renderer.current?.rotate(.15) : renderer.current?.pan(1, 0),
      ArrowUp: () => event.shiftKey ? renderer.current?.tilt(.15) : renderer.current?.pan(0, 1),
      ArrowDown: () => event.shiftKey ? renderer.current?.tilt(-.15) : renderer.current?.pan(0, -1),
      '+': () => renderer.current?.zoom(.85), '=': () => renderer.current?.zoom(.85), '-': () => renderer.current?.zoom(1.15),
      Home: () => renderer.current?.reset(), t: () => preset('top'), b: () => preset('bottom'),
    };
    if (actions[event.key]) { event.preventDefault(); actions[event.key](); }
  };
  return <div className="locator-viewer" data-unavailable={unavailable}>
    <div className="locator-scene-canvas" hidden={unavailable} onKeyDown={event => { if (event.key === 'Escape') setHovered(null); }} onBlur={() => setHovered(null)}>
    <div ref={element} className="locator-canvas" hidden={unavailable} role="region" tabIndex={0} aria-label={t('3D schematic scene. Arrow keys move; Shift and arrows orbit; plus and minus zoom; Home resets.')} onKeyDown={key}/>
    {hoveredComponent && <div ref={tooltip} className="locator-area-tooltip locator-component-tooltip" role="tooltip">
      <strong>{codes?.length ? codes.join(', ') : hoveredComponent.label}</strong>
      {!!codes?.length && hoveredComponent.label !== codes.join(', ') && <span>{hoveredComponent.label}</span>}
      {heat && <span>{activity ? t('Frequency: {0} · Alarm minutes: {1}', [
        new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(activity.frequency),
        new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(activity.seconds / 60),
      ]) : t('No selected analytical data')}</span>}
      {activity && heat && sphereMetric && <span>{t('Share of selected total')}: {new Intl.NumberFormat(locale(), {
        style: 'percent', maximumFractionDigits: 2,
      }).format(equipmentShare(activity[sphereMetric], heat.total[sphereMetric]))}</span>}
    </div>}
    </div>
    {!unavailable && <CameraToolbar controls={() => renderer.current} unavailable={!ready || !isActive} onPreset={preset} selectedPreset={selectedPreset} selection={selectedIds ?? selectedId}/>}
    <label className="locator-guide-control"><input type="checkbox" checked={showBase} disabled={unavailable || !ready || !isActive} onChange={event => setShowBase(event.target.checked)}/>{t('Show base plane')}</label>
    <Disclosure summary={t('Scale and navigation help')} open={!compact}>
    {scene.content.scaleEstimate && <p className="locator-muted">{t('Estimated dimensions — assumed belt width:')} {formatLength(scene.content.scaleEstimate.referenceWidthMeters)}. {t('Lengths and other sizes follow the model proportions; physical measurements remain pending.')}</p>}
    {scale ? <p className="locator-muted locator-measurement-reference"><span className="locator-metric-swatch" aria-hidden="true"/>{t('Scale bar:')} {formatLength(scale.width / 10)} · {t('Grid spacing:')} {formatLength(scale.width / sceneUnits.gridDivisions)} · {t('Scene size:')} {formatLength(scale.width)} × {formatLength(scale.depth)}</p>
      : <p className="locator-muted">{t('Metric scale is not set. Add a known measurement in model editing to use m and cm.')}</p>}
    <p className="locator-muted">{t('Drag to orbit; right-drag to pan; scroll to zoom. Schematic positions remain provisional.')}</p>
    </Disclosure>
    {unavailable && <><Alert>{t('3D rendering is unavailable on this device. Use the component list below to inspect the model.')}</Alert>{showGuide && reference && <img className="locator-reference" src={referenceUrl(reference.id)} alt={t('Private source schematic — historical reference only')}/>}</>}
    {showGuide && imageError && <Alert>{t('The private source image could not be loaded. Reload after checking your current access.')}</Alert>}
  </div>;
}
