import { useState } from 'react';
import { t } from '../../../../localization/i18n';
import { Actions, Button, Field, Input } from '../../../../design/components';
import type { PositionChange } from '../../application/component-editing';

export function SelectionEditor({ count, pending, change }: { count: number; pending: boolean; change: (value: PositionChange) => void }) {
  const [elevation, setElevation] = useState('');
  const valid = elevation.trim() !== '' && Number.isFinite(Number(elevation)) && Number(elevation) >= -1 && Number(elevation) <= 1;
  return <fieldset className="locator-fields locator-component-editor" disabled={pending}>
    <legend>{t('Position selected components')} ({count})</legend>
    <Actions>
      <Button variant="secondary" onClick={() => change({ x: -.01 })}>{t('Move left')}</Button>
      <Button variant="secondary" onClick={() => change({ x: .01 })}>{t('Move right')}</Button>
      <Button variant="secondary" onClick={() => change({ y: -.01 })}>{t('Move up')}</Button>
      <Button variant="secondary" onClick={() => change({ y: .01 })}>{t('Move down')}</Button>
      <Button variant="secondary" onClick={() => change({ elevationDelta: -.01 })}>{t('Move lower')}</Button>
      <Button variant="secondary" onClick={() => change({ elevationDelta: .01 })}>{t('Move higher')}</Button>
    </Actions>
    <Field>{t('Elevation for selection (-1 to 1)')}<Input type="number" min={-1} max={1} step={.001} value={elevation} onChange={event => setElevation(event.target.value)}/></Field>
    <Actions><Button variant="secondary" disabled={!valid} onClick={() => change({ elevation: Number(elevation) })}>{t('Apply elevation to selection')}</Button></Actions>
    <p className="locator-muted">{t('Movement step: 0.01 schematic units. Unknown elevation starts at zero when moved vertically. Changes remain provisional until saved.')}</p>
  </fieldset>;
}
