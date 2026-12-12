import type { ReactNode } from 'react';
import { Actions, ActionIcon, CompactSelect, IconButton } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { CameraControls } from '../three/renderer';
import type { CameraPreset } from '../three/camera-motion';

function CameraGlyph({ children }: { children: ReactNode }) {
  return <svg className="iop-toolbar-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}

export function CameraPresetSelect({ unavailable, onPreset, selectedPreset }: { unavailable: boolean; onPreset: (preset: CameraPreset) => void; selectedPreset: CameraPreset | '' }) {
  return <div className="locator-camera-preset"><CompactSelect caption="View" label="View preset" value={selectedPreset} disabled={unavailable}
    choices={[{ id: '', label: t('Choose a view') },
      { id: 'isometric-front', label: t('Isometric front') },
      { id: 'isometric-front-right', label: t('Isometric front right') },
      { id: 'isometric-front-left', label: t('Isometric front left') },
      { id: 'isometric-back-right', label: t('Isometric back right') },
      { id: 'isometric-back-left', label: t('Isometric back left') },
      { id: 'top', label: t('Top view') }, { id: 'bottom', label: t('Bottom view') },
      { id: 'front', label: t('Front view') }, { id: 'back', label: t('Back view') },
      { id: 'left', label: t('Left view') }, { id: 'right', label: t('Right view') }]}
    onChange={value => { if (value) onPreset(value as CameraPreset); }} /></div>;
}

export function CameraToolbar({ controls, unavailable, onPreset, selection, selectedPreset }: {
  controls: () => CameraControls | null; unavailable: boolean; onPreset: (preset: CameraPreset) => void; selection: string | readonly string[]; selectedPreset: CameraPreset | '';
}) {
  const multiple = typeof selection !== 'string' && selection.length > 1;
  return <Actions className="locator-camera-toolbar">
    <div className="locator-camera-group" role="group" aria-label={t('Move view')}>
      <span className="locator-camera-caption">{t('Move view')}</span>
      <div className="locator-direction-pad">
      {([{ direction: 'left', label: 'Pan left', x: -1, y: 0 }, { direction: 'up', label: 'Pan up', x: 0, y: 1 },
        { direction: 'down', label: 'Pan down', x: 0, y: -1 }, { direction: 'right', label: 'Pan right', x: 1, y: 0 }] as const).map(action =>
        <IconButton key={action.direction} className={`locator-move-${action.direction}`} label={t(action.label)} disabled={unavailable} onClick={() => controls()?.pan(action.x, action.y)}>
          <span className="locator-direction-arrow" data-direction={action.direction}><ActionIcon name="arrow"/></span>
        </IconButton>)}
        <span className="locator-pad-center" aria-hidden="true"><CameraGlyph><path d="M12 3v18M3 12h18"/></CameraGlyph></span>
      </div>
    </div>
    <div className="locator-camera-group" role="group" aria-label={t('Orbit view')}>
      <span className="locator-camera-caption">{t('Orbit view')}</span>
      <div className="locator-direction-pad">
      {([{ direction: 'left', label: 'Rotate left', move: () => controls()?.rotate(-.15) },
        { direction: 'up', label: 'Rotate up', move: () => controls()?.tilt(.15) },
        { direction: 'down', label: 'Rotate down', move: () => controls()?.tilt(-.15) },
        { direction: 'right', label: 'Rotate right', move: () => controls()?.rotate(.15) }] as const).map(action =>
        <IconButton key={action.direction} className={`locator-move-${action.direction}`} label={t(action.label)} disabled={unavailable} onClick={action.move}>
          <span className="locator-direction-arrow" data-direction={action.direction}><ActionIcon name="arrow"/></span>
        </IconButton>)}
        <span className="locator-pad-center" aria-hidden="true"><CameraGlyph><circle cx="12" cy="12" r="7"/><path d="m8 4 4 1-2 4"/></CameraGlyph></span>
      </div>
    </div>
    <div className="locator-camera-group" role="group" aria-label={t('Zoom view')}>
      <span className="locator-camera-caption">{t('Zoom view')}</span>
      <div className="locator-camera-actions">
      <IconButton label={t('Zoom in')} disabled={unavailable} onClick={() => controls()?.zoom(.85)}><CameraGlyph><path d="M5 12h14M12 5v14"/></CameraGlyph></IconButton>
      <IconButton label={t('Zoom out')} disabled={unavailable} onClick={() => controls()?.zoom(1.15)}><CameraGlyph><path d="M5 12h14"/></CameraGlyph></IconButton>
      </div>
    </div>
    <div className="locator-camera-group" role="group" aria-label={t('View presets')}>
      <span className="locator-camera-caption">{t('View presets')}</span>
      <CameraPresetSelect unavailable={unavailable} onPreset={onPreset} selectedPreset={selectedPreset}/>
      <div className="locator-camera-actions">
      <IconButton label={t('Reset view')} disabled={unavailable} onClick={() => controls()?.reset()}><CameraGlyph><path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/></CameraGlyph></IconButton>
      <IconButton label={t(multiple ? 'Focus selected components' : 'Focus selected component')} disabled={unavailable || !selection.length} onClick={() => controls()?.focus(selection)}><CameraGlyph><circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></CameraGlyph></IconButton>
      </div>
    </div>
  </Actions>;
}
