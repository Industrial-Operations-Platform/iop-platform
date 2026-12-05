import { useState, type ReactNode } from 'react';
import { Actions, Button, Panel } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import { spatialEquipment, type SpatialEquipmentInput } from '../../domain/spatial-analysis';
import type { Report } from '../../domain/models';
import { Plot } from './Plot';

export type EquipmentLocationRenderer = (input: SpatialEquipmentInput & {
  focusedCode: string; focusVisit: number; onFocus: (code: string) => void;
}) => ReactNode;

export function SpatialEquipmentAnalysis({ report, renderLocation }: {
  report: Report; renderLocation: EquipmentLocationRenderer;
}) {
  const [view, setView] = useState<'split' | 'model'>('split');
  const [focused, setFocused] = useState({ code: '', visit: 0 });
  const select = (code: string) => setFocused(current => ({ code, visit: current.visit + 1 }));
  const snapshot = spatialEquipment(report);
  if (!snapshot) return null;
  const focus = snapshot.input.codes.includes(focused.code) ? focused.code : '';
  return <section className="analysis-spatial" aria-label={t('Physical context in analysis')}>
    <Panel><h2>{t('Physical context in analysis')}</h2>
      <p>{t('Select equipment in a chart or in the model. Your analysis filters and reporting period stay applied.')}</p>
      <Actions>
        <Button variant={view === 'split' ? 'primary' : 'secondary'} aria-pressed={view === 'split'} onClick={() => setView('split')}>{t('Charts and model')}</Button>
        <Button variant={view === 'model' ? 'primary' : 'secondary'} aria-pressed={view === 'model'} onClick={() => setView('model')}>{t('Model only')}</Button>
      </Actions>
    </Panel>
    <div className="analysis-spatial-layout" data-view={view}>
      {view === 'split' && <div className="analysis-spatial-charts">
        {snapshot.input.measures.length ? <>
          <Plot kind="frequency" report={snapshot.chart} title={t('Equipment frequency · select to locate')} onSelect={select} />
          <Plot kind="duration" report={snapshot.chart} title={t('Equipment alarm time · select to locate')} onSelect={select} />
        </> : <Panel><p>{t('Complete equipment totals are unavailable for this period. The model has no analytical colors.')}</p></Panel>}
      </div>}
      <div className="analysis-spatial-model">{renderLocation({ ...snapshot.input, focusedCode: focus, focusVisit: focused.visit, onFocus: select })}</div>
    </div>
  </section>;
}
