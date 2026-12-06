import type { ReactNode } from 'react';
import { Actions, ActionIcon, IconButton } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import type { CameraControls } from '../three/renderer';

function CameraGlyph({ children }: { children: ReactNode }) {
  return <svg className="iop-toolbar-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}

export function CameraToolbar({ controls, unavailable, bottom, selection }: {
  controls: () => CameraControls | null; unavailable: boolean; bottom: () => void; selection: string | readonly string[];
}) {
  const multiple = typeof selection !== 'string' && selection.length > 1;
  return <Actions className="locator-camera-toolbar">
    <div className="locator-camera-group" role="group" aria-label={t('Move view')}>
      {([{ direction: 'left', label: 'Pan left', x: -1, y: 0 }, { direction: 'up', label: 'Pan up', x: 0, y: 1 },
        { direction: 'down', label: 'Pan down', x: 0, y: -1 }, { direction: 'right', label: 'Pan right', x: 1, y: 0 }] as const).map(action =>
        <IconButton key={action.direction} label={t(action.label)} disabled={unavailable} onClick={() => controls()?.pan(action.x, action.y)}>
          <span className="locator-direction-arrow" data-direction={action.direction}><ActionIcon name="arrow"/></span>
        </IconButton>)}
    </div>
    <div className="locator-camera-group" role="group" aria-label={t('Orbit view')}>
      {([{ direction: 'left', label: 'Rotate left', move: () => controls()?.rotate(-.15) },
        { direction: 'up', label: 'Rotate up', move: () => controls()?.tilt(.15) },
        { direction: 'down', label: 'Rotate down', move: () => controls()?.tilt(-.15) },
        { direction: 'right', label: 'Rotate right', move: () => controls()?.rotate(.15) }] as const).map(action =>
        <IconButton key={action.direction} label={t(action.label)} disabled={unavailable} onClick={action.move}>
          <span className="locator-direction-arrow" data-direction={action.direction}><CameraGlyph><path d="M4 14a8 8 0 1 1 14 4M18 13v5h-5"/></CameraGlyph></span>
        </IconButton>)}
    </div>
    <div className="locator-camera-group" role="group" aria-label={t('Zoom view')}>
      <IconButton label={t('Zoom in')} disabled={unavailable} onClick={() => controls()?.zoom(.85)}><CameraGlyph><path d="M5 12h14M12 5v14"/></CameraGlyph></IconButton>
      <IconButton label={t('Zoom out')} disabled={unavailable} onClick={() => controls()?.zoom(1.15)}><CameraGlyph><path d="M5 12h14"/></CameraGlyph></IconButton>
    </div>
    <div className="locator-camera-group" role="group" aria-label={t('View presets')}>
      <IconButton label={t('Reset view')} disabled={unavailable} onClick={() => controls()?.reset()}><CameraGlyph><path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/></CameraGlyph></IconButton>
      <IconButton label={t('Top view')} disabled={unavailable} onClick={() => controls()?.top()}><CameraGlyph><path d="M5 19h14M12 4v11m-4-4 4 4 4-4"/></CameraGlyph></IconButton>
      <IconButton label={t('Bottom view')} disabled={unavailable} onClick={bottom}><CameraGlyph><path d="M5 5h14M12 20V9m-4 4 4-4 4 4"/></CameraGlyph></IconButton>
      <IconButton label={t(multiple ? 'Focus selected components' : 'Focus selected component')} disabled={unavailable || !selection.length} onClick={() => controls()?.focus(selection)}><CameraGlyph><circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></CameraGlyph></IconButton>
    </div>
  </Actions>;
}
