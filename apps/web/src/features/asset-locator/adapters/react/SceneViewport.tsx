import { t } from '../../../../localization/i18n';
import { useEffect, useRef, useState } from 'react';
import { Actions, Alert, Button, Disclosure } from '../../../../design/components';
import { identity, darkIdentity } from '../../../../design/identity';
import { useAppearance } from '../../../../design/useAppearance';
import type { Scene, ReferenceDimensions } from '../../domain/models';
import type { CameraControls, CameraState } from '../three/renderer';
import { referenceUrl } from '../http/gateway';
import { recenterCamera } from './camera-state';
import { formatLength, metricScale, sceneUnits } from '../../domain/measurements';

export function SceneViewport({ scene, reference, selectedId, selectedIds, problemAssetIds, heat, onSelect, onPlace, showGuide = false, cameraState, onCameraChange, focusRequest, compact = false }: {
  compact?: boolean;
  scene: Scene;
  reference?: ReferenceDimensions;
  selectedId: string;
  selectedIds?: readonly string[];
  problemAssetIds: Set<string>;
  heat?: { values: ReadonlyMap<string, number>; maximum: number };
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
  select.current = onSelect; place.current = onPlace; cameraChanged.current = onCameraChange; selection.current = selectedIds ?? selectedId; focus.current = focusRequest;
  const [unavailable, setUnavailable] = useState(false), [imageError, setImageError] = useState(false);
  const [showBase, setShowBase] = useState(true);
  const { resolved } = useAppearance();
  const scale = metricScale(scene.content.widthMeters, reference ? reference.width / reference.height : sceneUnits.defaultAspect);
  const applyFocus = (view: CameraControls) => {
    const request = focus.current, key = request ? `${scene.id}:${request.componentId}:${request.visit}` : '';
    if (request && focused.current !== key) { view.focus(request.componentId); focused.current = key; }
  };
  useEffect(() => {
    if (!element.current) return;
    setUnavailable(false); setImageError(false);
    let view: CameraControls | null = null, active = true;
    const host = element.current;
    void import('../three/renderer').then(({ createSceneRenderer }) => {
      if (!active) return;
      if (sceneId.current !== scene.id) { camera.current = recenterCamera(camera.current); sceneId.current = scene.id; }
      view = createSceneRenderer(host, {
        scene, aspect: reference ? reference.width / reference.height : 1.65,
        referenceUrl: showGuide && reference ? referenceUrl(reference.id) : undefined,
        palette: resolved === 'dark' ? darkIdentity : identity, selectedId: typeof selection.current === 'string' ? selection.current : '', selectedIds: typeof selection.current === 'string' ? undefined : selection.current, showBase, problemAssetIds, heat, cameraState: camera.current,
        onCameraChange: value => { if (active) { camera.current = value; cameraChanged.current?.(value); } },
        onSelect: (id, additive) => select.current(id, additive), onPlace: point => place.current?.(point),
        onReferenceError: () => { if (active) setImageError(true); },
        onContextLost: () => {
          if (!active) return;
          if (view) { camera.current = view.snapshot(); cameraChanged.current?.(camera.current); view.dispose(); view = null; }
          renderer.current = null;
          setUnavailable(true);
        },
      });
      renderer.current = view;
      view.select(selection.current);
      applyFocus(view);
    }).catch(() => { if (active) { setUnavailable(true); host.replaceChildren(); } });
    return () => {
      active = false;
      if (view) { camera.current = view.snapshot(); cameraChanged.current?.(camera.current); view.dispose(); }
      renderer.current = null;
    };
  }, [scene, reference, problemAssetIds, heat, resolved, showGuide, showBase]);
  useEffect(() => { renderer.current?.select(selectedIds ?? selectedId); }, [selectedId, selectedIds]);
  useEffect(() => { if (renderer.current) applyFocus(renderer.current); }, [scene.id, focusRequest?.componentId, focusRequest?.visit]);
  const bottom = () => { renderer.current?.bottom(); setShowBase(false); };
  const key = (event: React.KeyboardEvent) => {
    if (!renderer.current) return;
    const actions: Record<string, () => void> = { ArrowLeft: () => renderer.current?.rotate(-0.15), ArrowRight: () => renderer.current?.rotate(0.15), '+': () => renderer.current?.zoom(0.85), '=': () => renderer.current?.zoom(0.85), '-': () => renderer.current?.zoom(1.15), Home: () => renderer.current?.reset(), t: () => renderer.current?.top(), b: bottom };
    if (actions[event.key]) { event.preventDefault(); actions[event.key](); }
  };
  return <div className="locator-viewer"><Actions>
    <Button variant="secondary" onClick={() => renderer.current?.reset()} disabled={unavailable}>{t('Reset view')}</Button>
    <Button variant="secondary" onClick={() => renderer.current?.top()} disabled={unavailable}>{t('Top view')}</Button>
    <Button variant="secondary" onClick={bottom} disabled={unavailable}>{t('Bottom view')}</Button>
    <Button variant="secondary" aria-label={t('Zoom in')} onClick={() => renderer.current?.zoom(0.85)} disabled={unavailable}>{t('+')}</Button>
    <Button variant="secondary" aria-label={t('Zoom out')} onClick={() => renderer.current?.zoom(1.15)} disabled={unavailable}>{t('−')}</Button>
    <Button variant="secondary" onClick={() => renderer.current?.focus(selectedIds ?? selectedId)} disabled={unavailable || (!selectedId && !selectedIds?.length)}>{selectedIds && selectedIds.length > 1 ? t('Focus selected components') : t('Focus selected component')}</Button>
  </Actions>
    <label className="locator-guide-control"><input type="checkbox" checked={showBase} disabled={unavailable} onChange={event => setShowBase(event.target.checked)}/>{t('Show base plane')}</label>
    <div ref={element} className="locator-canvas" hidden={unavailable} role="region" tabIndex={0} aria-label={t('3D schematic scene. Arrow keys rotate; plus and minus zoom; Home resets; T shows top view; B shows bottom view.')} onKeyDown={key}/>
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
