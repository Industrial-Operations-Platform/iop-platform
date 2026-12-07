import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Panel } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import { spatialEquipment, type SpatialEquipmentInput } from '../../domain/spatial-analysis';
import type { Report } from '../../domain/models';
import { Plot } from './Plot';

export type EquipmentLocationRenderer = (input: SpatialEquipmentInput & {
  focusedCode: string; previewCode?: string; focusVisit: number; onFocus: (code: string) => void;
}) => ReactNode;
export type EquipmentAnalysisMode = 'data' | 'combined' | 'model';
export interface EquipmentLocateRequest { code: string; visit: number }

export function SpatialEquipmentAnalysis({ report, renderLocation, mode = 'data', summary, children, onEquipment, locateRequest }: {
  report: Report;
  renderLocation?: EquipmentLocationRenderer;
  mode?: EquipmentAnalysisMode;
  summary?: ReactNode;
  children?: ReactNode;
  onEquipment?: (code: string) => void;
  locateRequest?: EquipmentLocateRequest;
}) {
  const view = renderLocation ? mode : 'data';
  const snapshot = useMemo(() => spatialEquipment(report), [report]);
  const selectionKey = JSON.stringify(snapshot && [snapshot.input.sector, snapshot.input.area, snapshot.input.codes]);
  const [focused, setFocused] = useState({ selectionKey: '', code: '', visit: 0 });
  const [hovered, setHovered] = useState<{ report: Report; code: string }>();
  const previewEquipment = useCallback((code: string) => setHovered(current =>
    current?.report === report && current.code === code ? current : { report, code }), [report]);
  useEffect(() => setHovered(undefined), [report, view]);
  const focusEquipment = (code: string) => setFocused(current => ({ selectionKey, code, visit: current.visit + 1 }));
  const select = (code: string) => {
    if (view !== 'data' || !onEquipment) focusEquipment(code);
    if (onEquipment) onEquipment(code);
  };
  useEffect(() => {
    if (locateRequest && snapshot?.input.codes.includes(locateRequest.code)) focusEquipment(locateRequest.code);
  }, [locateRequest?.visit]);
  if (!snapshot) return <>{summary}{children}</>;
  const single = snapshot.input.codes.length === 1;
  const focus = focused.selectionKey === selectionKey
    ? snapshot.input.codes.includes(focused.code) ? focused.code : ''
    : single ? snapshot.input.codes[0] : '';
  return <section className="analysis-spatial" aria-label={t('Equipment analysis views')}>
    <div className="analysis-spatial-layout" data-view={view}>
      {view !== 'data' && renderLocation && <div className="analysis-spatial-model">
        {renderLocation({ ...snapshot.input, focusedCode: focus, previewCode: view === 'combined' && hovered?.report === report ? hovered.code : '', focusVisit: focused.visit, onFocus: focusEquipment })}
      </div>}
      {view !== 'model' && <section className="analysis-spatial-data" aria-label={t('Analysis data')}>
        {summary}
        {!single && (snapshot.input.measures.length ? <div className="analysis-spatial-comparison">
          <Plot kind="frequency" report={snapshot.chart} title={t('Equipment frequency')} onSelect={select} onHover={view === 'combined' ? previewEquipment : undefined} />
          <Plot kind="duration" report={snapshot.chart} title={t('Equipment alarm time')} onSelect={select} onHover={view === 'combined' ? previewEquipment : undefined} />
        </div> : <Panel><p>{t('Complete equipment totals are unavailable for this period.')}</p></Panel>)}
        {children}
      </section>}
    </div>
  </section>;
}
