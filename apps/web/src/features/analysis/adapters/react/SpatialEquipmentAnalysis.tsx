import { useState, type ReactNode } from 'react';
import { Panel } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import { spatialEquipment, type SpatialEquipmentInput } from '../../domain/spatial-analysis';
import type { Report } from '../../domain/models';
import { Plot } from './Plot';

export type EquipmentLocationRenderer = (input: SpatialEquipmentInput & {
  focusedCode: string; focusVisit: number; onFocus: (code: string) => void;
}) => ReactNode;
export type EquipmentAnalysisMode = 'data' | 'combined' | 'model';

export function SpatialEquipmentAnalysis({ report, renderLocation, mode = 'data', summary, children, onEquipment }: {
  report: Report;
  renderLocation?: EquipmentLocationRenderer;
  mode?: EquipmentAnalysisMode;
  summary?: ReactNode;
  children?: ReactNode;
  onEquipment?: (code: string) => void;
}) {
  const view = renderLocation ? mode : 'data';
  const snapshot = spatialEquipment(report);
  const selectionKey = JSON.stringify(snapshot && [snapshot.input.sector, snapshot.input.area, snapshot.input.codes]);
  const [focused, setFocused] = useState({ selectionKey: '', code: '', visit: 0 });
  const select = (code: string) => {
    if (view === 'data' && onEquipment) onEquipment(code);
    else setFocused(current => ({ selectionKey, code, visit: current.visit + 1 }));
  };
  if (!snapshot) return <>{summary}{children}</>;
  const single = snapshot.input.codes.length === 1;
  const focus = focused.selectionKey === selectionKey
    ? snapshot.input.codes.includes(focused.code) ? focused.code : ''
    : single ? snapshot.input.codes[0] : '';
  return <section className="analysis-spatial" aria-label={t('Equipment analysis views')}>
    <div className="analysis-spatial-layout" data-view={view}>
      {view !== 'model' && <section className="analysis-spatial-data" aria-label={t('Analysis data')}>
        {summary}
        {!single && (snapshot.input.measures.length ? <div className="analysis-spatial-comparison">
          <Plot kind="frequency" report={snapshot.chart} title={t(view === 'combined' ? 'Equipment frequency · select to locate' : 'Equipment frequency')} onSelect={select} />
          <Plot kind="duration" report={snapshot.chart} title={t(view === 'combined' ? 'Equipment alarm time · select to locate' : 'Equipment alarm time')} onSelect={select} />
        </div> : <Panel><p>{t('Complete equipment totals are unavailable for this period.')}</p></Panel>)}
        {children}
      </section>}
      {view !== 'data' && renderLocation && <div className="analysis-spatial-model">
        {renderLocation({ ...snapshot.input, focusedCode: focus, focusVisit: focused.visit, onFocus: select })}
      </div>}
    </div>
  </section>;
}
