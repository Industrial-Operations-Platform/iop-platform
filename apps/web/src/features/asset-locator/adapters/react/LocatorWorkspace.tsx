import { t } from "../../../../localization/i18n";
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActionIcon, Actions, AddButton, Alert, Badge, Button, CompactSelect, DeleteButton, Disclosure, Field, FieldRow, IconButton, Input, Panel, RefreshButton, SectionHeading, Select, Textarea, ViewNavigation } from '../../../../design/components';
import type { LocatorApplication, RegisterAsset } from '../../application/locator';
import { templateDefinition } from '../../domain/component-catalog';
import { componentKinds, duplicateComponent, emptyContent, type Component, type ComponentKind, type Context, type Detail, type Scene, type Content, type SearchResults, type History, type Asset, type Save, type Reference } from '../../domain/models';
import { filterComponents, positionSelection, selectComponent, visibleSelection, type PositionChange } from '../../application/component-editing';
import { referenceUrl } from '../http/gateway';
import { SceneViewport } from './SceneViewport';
import { ComponentEditor } from './ComponentEditor';
import { AssetLinkPicker } from './AssetLinkPicker';
import { assignedAssetIds, type ReportedEquipmentLookup } from '../../application/asset-link-options';
import { ComponentFilters } from './ComponentFilters';
import { SelectionEditor, useSelectionSettings } from './SelectionEditor';
import { SceneScaleEditor } from './SceneScaleEditor';
import { estimateMetricContent, formatLength, metricScale, sceneUnits, toMeters, withMetricWidth } from '../../domain/measurements';
import { PlantOverview } from './PlantOverview';
import { ClassificationHint } from './ClassificationHint';
import { ModelPreparation } from './ModelPreparation';
import { componentLabel } from './component-label';
import type { CameraState } from '../three/renderer';
import { recenterCamera } from './camera-state';
import { changeComponentKind } from '../../application/roller-groups';
import { ComponentTemplatePicker } from './ComponentTemplatePicker';
import { ComponentTypePicker } from './ComponentTypePicker';
import { ComponentTypeCatalog } from './ComponentTypeCatalog';
import { withComponentType } from '../../application/component-types';
import { ReferenceImageEditor } from './ReferenceImageEditor';
import { replaceReference } from '../../application/reference-image';
import { EditorToolSection } from './EditorToolSection';
import { setToolOpen, toolFocus, toolIds, toolLabels, type ToolId } from './tool-state';
import './locator.css';
const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Asset Locator is unavailable.';
export function LocatorWorkspace({ application, profile, onAsset, onProblem, initialSceneId = '', initialAssetId = '', readOnly = false, onCreateAsset, registerAsset, reportedEquipment, homeVisit = 0, active = true }: {
  active?: boolean;
  application: LocatorApplication;
  profile?: string;
  onAsset?: (id: string) => void;
  onProblem?: (kind: 'handover' | 'maintenance', id: string) => void;
  initialSceneId?: string;
  initialAssetId?: string;
  readOnly?: boolean;
  onCreateAsset?: () => void;
  registerAsset?: RegisterAsset;
  reportedEquipment?: ReportedEquipmentLookup;
  homeVisit?: number;
}) {
  const [context, setContext] = useState<Context>(), [scenes, setScenes] = useState<Scene[]>([]), [detail, setDetail] = useState<Detail>(), [baseDraft, setDraft] = useState<Content>(), [selectedIds, setSelectedIds] = useState<string[]>([]), [dirty, setDirty] = useState(false);
  const draft = useMemo(() => {
    if (!baseDraft) return undefined;
    const reference = context?.referenceDimensions.find(value => value.id === baseDraft.referenceId);
    return estimateMetricContent(baseDraft, reference ? reference.width / reference.height : sceneUnits.defaultAspect, context?.assumedConveyorWidthMeters);
  }, [baseDraft, context]);
  const [visibleKinds, setVisibleKinds] = useState<ComponentKind[]>([...componentKinds]);
  const [metricInputValid, setMetricInputValid] = useState(true);
  const [resetVisit, setResetVisit] = useState(0);
  const [referenceChange, setReferenceChange] = useState<Save['referenceChange']>();
  const movementSettings = useSelectionSettings();
  const setSelected = (id: string) => setSelectedIds(id ? [id] : []);
  const [loading, setLoading] = useState(true), [pending, setPending] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState('');
  const [tab, setTab] = useState('overview'), [group, setGroup] = useState(''), [sceneSearch, setSceneSearch] = useState(''), [assetSearch, setAssetSearch] = useState(''), [unplaced, setUnplaced] = useState(false), [results, setResults] = useState<SearchResults>(), [resolvedAssets, setResolvedAssets] = useState<Asset[]>([]);
  const [registrations, setRegistrations] = useState<Record<string, { assetId: string; request: unknown }>>({});
  useEffect(() => {
    if (!dirty) return;
    const protectDraft = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', protectDraft);
    return () => window.removeEventListener('beforeunload', protectDraft);
  }, [dirty]);
  const [history, setHistory] = useState<History>(), [note, setNote] = useState(''), [kind, setKind] = useState<ComponentKind>('conveyor'), [placing, setPlacing] = useState<ComponentKind | ''>(''), [trace, setTrace] = useState(false), [traceStart, setTraceStart] = useState<{
    x: number;
    y: number;
  }>();
  const [editingModel, setEditingModel] = useState(false), [showGuide, setShowGuide] = useState(true);
  const [addTypeId, setAddTypeId] = useState('');
  const types = context?.componentTypes ?? [];
  const changeTypes = (componentTypes: NonNullable<Context['componentTypes']>) => setContext(current => current ? { ...current, componentTypes } : current);
  const [focusRequest, setFocusRequest] = useState<{ componentId: string; visit: number }>();
  const camera = useRef<CameraState | undefined>(undefined), focusVisit = useRef(0);
  const rememberCamera = (value: CameraState) => { camera.current = value; };
  const canManage = !!context?.canManage && profile === 'administrator' && !readOnly;
  const canEdit = canManage && editingModel;
  const availableTemplates = context?.componentCatalog.map(template => template.kind) ?? [];
  useEffect(() => {
    if (context && !context.componentCatalog.some(template => template.kind === kind) && context.componentCatalog.length) setKind(context.componentCatalog[0].kind);
  }, [context, kind]);
  const visibleComponents = useMemo(() => filterComponents(draft?.components ?? [], canEdit ? visibleKinds : componentKinds), [draft?.components, canEdit, visibleKinds]);
  const selection = useMemo(() => visibleSelection(selectedIds, visibleComponents), [selectedIds, visibleComponents]);
  const selected = selection.length === 1 ? selection[0] : '';
  const editorPane = useRef<HTMLDivElement>(null), inspector = useRef<HTMLDivElement>(null);
  const [openTools, setOpenTools] = useState<readonly ToolId[]>(['components']);
  const previousToolsSelection = useRef({ editing: false, key: '' });
  const pendingToolFocus = useRef<ToolId | 'all' | undefined>(undefined);
  const selectionKey = selection.length ? JSON.stringify(selection) : '';
  useEffect(() => {
    const previous = previousToolsSelection.current;
    previousToolsSelection.current = { editing: canEdit, key: selectionKey };
    if (!canEdit) return;
    if (!previous.editing) {
      editorPane.current?.scrollIntoView?.({ block: 'start' });
      setOpenTools(selectionKey ? ['modify'] : ['components']);
      if (inspector.current) inspector.current.scrollTop = 0;
    } else if (selectionKey && selectionKey !== previous.key) {
      setOpenTools(current => setToolOpen(current, 'modify', true));
      if (inspector.current) inspector.current.scrollTop = 0;
    }
  }, [canEdit, selectionKey]);
  useEffect(() => {
    const tool = pendingToolFocus.current, host = inspector.current;
    pendingToolFocus.current = undefined;
    if (!host || !tool) return;
    const section = host.querySelector('[data-tool="' + tool + '"]');
    if (tool === 'all') host.scrollTop = 0;
    else if (section) host.scrollTop += section.getBoundingClientRect().top - host.getBoundingClientRect().top;
  }, [openTools]);
  const focusTools = (value: string) => {
    if (value === 'all' || toolIds.includes(value as ToolId)) {
      pendingToolFocus.current = value as ToolId | 'all';
      setOpenTools(value === 'all' ? [...toolIds] : [value as ToolId]);
    }
  };
  const toggleTool = (tool: ToolId, open: boolean) => setOpenTools(current => setToolOpen(current, tool, open));
  useEffect(() => { if (!canEdit) { setVisibleKinds([...componentKinds]); setSelectedIds(ids => ids.slice(0, 1)); } }, [canEdit]);
  const requestNumber = useRef(0), mounted = useRef(true);
  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [ctx, page] = await Promise.all([application.context(), application.query()]);
      if (!mounted.current)
        return;
      setContext(ctx);
      setScenes(page.scenes);
    }
    catch (e) {
      if (mounted.current)
        setError(errorMessage(e));
    }
    finally {
      if (mounted.current)
        setLoading(false);
    }
  };
  useEffect(() => {
    mounted.current = true;
    if (!initialSceneId && !initialAssetId) showOverview();
    void load();
    return () => { mounted.current = false; requestNumber.current++; };
  }, [application, homeVisit]);
  const open = async (id: string, { componentId = '', editing = false, focus = false, preserveEditor = false }: {
    componentId?: string; editing?: boolean; focus?: boolean; preserveEditor?: boolean;
  } = {}) => {
    const token = ++requestNumber.current;
    setLoading(true);
    setError('');
    setHistory(undefined);
    try {
      const result = await application.detail(id);
      if (!mounted.current || token !== requestNumber.current)
        return;
      setDetail(result);
      setRegistrations({});
      setResolvedAssets([]);
      setReferenceChange(undefined);
      setDraft({ ...result.scene.content, components: result.scene.content.components.map(c => ({ ...c })) });
      if (preserveEditor) {
        setSelectedIds(ids => ids.filter(id => result.scene.content.components.some(component => component.id === id)));
      } else {
        setSelected(componentId);
        setVisibleKinds([...componentKinds]);
        setShowGuide(true);
        setFocusRequest(focus && componentId ? { componentId, visit: ++focusVisit.current } : undefined);
      }
      setEditingModel(editing);
      setDirty(false);
      setNote('');
      setPlacing('');
      setTrace(false);
      setTraceStart(undefined);
    }
    catch (e) {
      if (token === requestNumber.current)
        setError(errorMessage(e));
    }
    finally {
      if (token === requestNumber.current)
        setLoading(false);
    }
  };
  useEffect(() => {
    if (initialSceneId && !initialAssetId)
      void open(initialSceneId);
  }, [initialSceneId, initialAssetId, homeVisit]);
  useEffect(() => {
    if (!initialAssetId) return;
    const token = ++requestNumber.current;
    setLoading(true); setError(''); setResults(undefined); setDetail(undefined); setDraft(undefined);
    setSelected(''); setDirty(false); setAssetSearch(''); setUnplaced(false); setTab('search');
    void application.locate(initialAssetId).then(result => {
      if (!mounted.current || token !== requestNumber.current) return;
      setResults(result);
      const placements = result.results[0]?.placements ?? [];
      if (placements.length === 1) void open(placements[0].sceneId, { componentId: placements[0].componentId, focus: true });
    }).catch(e => { if (mounted.current && token === requestNumber.current) setError(errorMessage(e)); })
      .finally(() => { if (mounted.current && token === requestNumber.current) setLoading(false); });
    return () => { requestNumber.current++; };
  }, [application, initialAssetId, homeVisit]);
  useEffect(() => {
    if (tab !== 'search' || (initialAssetId && !assetSearch && !unplaced))
      return;
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      application.search(assetSearch, unplaced).then(r => {
        if (active)
          setResults(r);
      }).catch(e => {
        if (active)
          setError(errorMessage(e));
      }).finally(() => {
        if (active)
          setLoading(false);
      });
    }, 200);
    return () => { active = false; clearTimeout(timer); };
  }, [application, tab, assetSearch, unplaced, initialAssetId]);
  const update = (content: Content) => { if (!canEdit) return; setDraft(content); setDirty(true); setMessage(''); };
  const backToList = () => {
    requestNumber.current++;
    setDetail(undefined); setDraft(undefined); setHistory(undefined); setSelected('');
    setEditingModel(false); setFocusRequest(undefined); setDirty(false); setNote('');
    setResolvedAssets([]);
    setRegistrations({});
    setReferenceChange(undefined);
    setPlacing(''); setTrace(false); setTraceStart(undefined);
    setError(''); setMessage(''); setLoading(false);
  };
  const showOverview = () => {
    backToList();
    setTab('overview'); setGroup(''); setSceneSearch('');
    setAssetSearch(''); setUnplaced(false); setResults(undefined);
  };
  const act = async (work: () => Promise<void>) => {
    setPending(true);
    setError('');
    setMessage('');
    try {
      await work();
    }
    catch (e) {
      setError(errorMessage(e));
    }
    finally {
      if (mounted.current)
        setPending(false);
    }
  };
  const initialize = () => canManage && act(async () => { const result = await application.bootstrap(); await load(); setMessage(`${result.created} ${t('provisional scenes created. Existing scene edits were preserved.')}`); });
  const newScene = () => { if (!canManage) return; backToList(); setEditingModel(true); const scene: Scene = { id: 'draft-' + application.newId(), revision: 0, authorId: '', createdAt: '', updatedAt: '', content: emptyContent() }; setDetail({ scene, assets: [], problems: { items: [], coverage: [] } }); setDraft(scene.content); setDirty(true); };
  const add = (at?: {
    x: number;
    y: number;
  }, componentKind = kind) => {
    if (!draft || !context || !canEdit)
      return;
    const type = types.find(type => type.id === addTypeId), chosenKind = type?.kind ?? componentKind;
    let component: Component;
    try { component = application.component(chosenKind, context.componentCatalog, at, { defaults: context.templateDefaults, scale: measurements }); }
    catch (error) { setError(errorMessage(error)); return; }
    if (type) component = withComponentType(component, type);
    update({ ...draft, components: [...draft.components, component] });
    setVisibleKinds(kinds => kinds.includes(chosenKind) ? kinds : [...kinds, chosenKind]);
    setSelected(component.id);
    setPlacing('');
  };
  const place = (point: {
    x: number;
    y: number;
  }) => {
    if (!draft || !context || !canEdit)
      return;
    if (trace) {
      if (!traceStart) {
        setTraceStart(point);
        return;
      }
      const reference = context.references.find(r => r.id === draft.referenceId), aspect = reference ? reference.width / reference.height : 1.65, dx = point.x - traceStart.x, dy = (point.y - traceStart.y) / aspect, length = Math.hypot(dx, dy);
      if (length < 0.001) {
        setError('Choose two distinct conveyor endpoints.');
        return;
      }
      let component: Component;
      try { component = application.component('conveyor', context.componentCatalog, { x: (point.x + traceStart.x) / 2, y: (point.y + traceStart.y) / 2 }, { defaults: context.templateDefaults, scale: measurements }); }
      catch (error) { setError(errorMessage(error)); return; }
      component.width = Math.min(1, length);
      component.rotation = Math.atan2(dy, dx) * 180 / Math.PI;
      component.note = 'Manually traced from the schematic reference; physical dimensions and position pending.';
      update({ ...draft, components: [...draft.components, component] });
      setVisibleKinds(kinds => kinds.includes('conveyor') ? kinds : [...kinds, 'conveyor']);
      setSelected(component.id);
      setTraceStart(undefined);
      return;
    }
    if (placing)
      add(point, placing);
  };
  const modify = (component: Component) => {
    if (draft && !pending) {
      update({ ...draft, components: draft.components.map(c => c.id === component.id ? component : c) });
      if (!visibleKinds.includes(component.kind)) setSelected('');
    }
  };
  const changeFilter = (kinds: ComponentKind[]) => {
    setVisibleKinds(kinds);
    setSelectedIds(ids => visibleSelection(ids, filterComponents(draft?.components ?? [], kinds)));
  };
  const pickComponent = (id: string, additive = false) => {
    if (pending || !visibleComponents.some(component => component.id === id)) return;
    setSelectedIds(ids => selectComponent(visibleSelection(ids, visibleComponents), id, canEdit && additive));
    if (canEdit && !additive) {
      setOpenTools(current => setToolOpen(current, 'modify', true));
      if (inspector.current) inspector.current.scrollTop = 0;
    }
  };
  const position = (change: PositionChange) => {
    if (!draft || !canEdit || pending || !selection.length) return;
    try { update({ ...draft, components: positionSelection(draft.components, selection, change) }); setError(''); }
    catch { setError(t('The selection would move outside the schematic limits.')); }
  };
  const component = draft?.components.find(c => c.id === selected);
  const sceneReference = context?.referenceDimensions.find(reference => reference.id === draft?.referenceId);
  const sceneAspect = sceneReference ? sceneReference.width / sceneReference.height : sceneUnits.defaultAspect;
  const measurements = metricScale(draft?.widthMeters, sceneAspect);
  const linkedAssets = useMemo(() => [...new Map([...resolvedAssets, ...(detail?.assets ?? [])].map(a => [a.id, a])).values()], [resolvedAssets, detail?.assets]);
  const assetLinkControl = component && <AssetLinkPicker key={component.id} application={application} value={component.assetId}
    reportedEquipment={reportedEquipment}
    sceneId={detail?.scene.id}
    assignedIds={assignedAssetIds(scenes, detail?.scene.id ?? '', draft?.components ?? [], component.id)}
    assignedCodes={linkedAssets.filter(asset => draft?.components.some(item => item.id !== component.id && item.assetId === asset.id)).map(asset => asset.code)}
    registration={canEdit && registerAsset ? {
      newKey: () => application.newId(),
      register: async (code, key, source, assetId) => {
        const prepared = await registerAsset({ key, code, type: templateDefinition(component.kind).label, locationId: draft?.locationId ?? '', ...(source ? { source, assetId } : {}) });
        setRegistrations(previous => {
          const next = { ...previous }; delete next[component.id];
          if (prepared.request !== undefined) next[component.id] = { assetId: prepared.asset.id, request: prepared.request };
          return next;
        });
        return prepared.asset;
      },
    } : undefined}
    asset={linkedAssets.find(asset => asset.id === component.assetId)} change={asset => {
      setRegistrations(previous => {
        if (!previous[component.id] || previous[component.id].assetId === asset?.id) return previous;
        const next = { ...previous }; delete next[component.id]; return next;
      });
      const retained = new Set(draft?.components.filter(item => item.id !== component.id).map(item => item.assetId));
      setResolvedAssets(previous => [...previous.filter(item => item.id !== asset?.id && retained.has(item.id)), ...(asset ? [asset] : [])]);
      modify({ ...component, label: asset?.name ?? component.label, assetId: asset?.id ?? '', verification: 'provisional' });
    }}/>;
  const problemAssets = useMemo(() => new Set(detail?.problems.items.map(p => p.assetId) ?? []), [detail?.problems]);
  const visibleScenes = useMemo(() => scenes.filter(s => (!group || s.content.group === group) && (!sceneSearch || [s.content.name, s.content.group].some(v => v.toLowerCase().includes(sceneSearch.toLowerCase())))), [scenes, group, sceneSearch]);
  const preview = useMemo(() => detail && draft ? { ...detail.scene, content: { ...draft, components: visibleComponents } } : undefined, [detail?.scene, draft, visibleComponents]);
  const listLabel = tab === 'search' ? t('Asset search') : t('Plant overview');
  const discardLabel = dirty ? ' ' + t('(discard draft)') : '';
  const saveScene = () => {
    if (!canEdit || !detail || !draft) return;
    void act(async () => {
      const pendingRegistrations = Object.entries(registrations).filter(([id, registration]) => draft.components.some(component => component.id === id && component.assetId === registration.assetId))
        .map(([componentId, registration]) => ({ componentId, request: registration.request }));
      const saved = await application.save({ id: detail.scene.revision === 0 ? '' : detail.scene.id, expectedRevision: detail.scene.revision, note, content: draft, ...(referenceChange ? { referenceChange } : {}), ...(pendingRegistrations.length ? { registrations: pendingRegistrations } : {}) });
      const savedAssets = linkedAssets.map(asset => {
        const component = draft.components.find(component => component.assetId === asset.id);
        const canonicalId = saved.content.components.find(current => current.id === component?.id)?.assetId;
        return canonicalId ? { ...asset, id: canonicalId } : asset;
      });
      setDetail({ ...detail, scene: saved, assets: savedAssets }); setDraft(saved.content);
      setResolvedAssets(savedAssets); setRegistrations({}); setReferenceChange(undefined); setDirty(false); setNote('');
      await open(saved.id, { editing: true, preserveEditor: true });
      const page = await application.query(); setScenes(page.scenes); setMessage(t('Scene revision saved.'));
    });
  };
  const cancelPlacement = () => { setPlacing(''); setTrace(false); setTraceStart(undefined); };
  const discardDraft = () => {
    if (!canEdit || pending || (!dirty && metricInputValid) || !detail) return;
    setDraft({ ...detail.scene.content, components: detail.scene.content.components.map(component => ({ ...component })) }); setDirty(false); setNote('');
    setMetricInputValid(true); setResetVisit(value => value + 1); cancelPlacement();
    setSelectedIds(ids => ids.filter(id => detail.scene.content.components.some(component => component.id === id)));
    setResolvedAssets([]); setRegistrations({}); setError(''); setMessage(t('Draft changes discarded.'));
    setReferenceChange(undefined);
  };
  const duplicateSelected = () => {
    if (!component || !draft || !canEdit || pending) return;
    const copy = duplicateComponent(component, application.newId());
    update({ ...draft, components: [...draft.components, copy] }); setSelected(copy.id);
  };
  const removeSelected = () => {
    if (!draft || !canEdit || pending || !selection.length) return;
    update({ ...draft, components: draft.components.filter(component => !selection.includes(component.id)) }); setSelected('');
  };
  const importReference = (reference: Reference) => setContext(previous => {
    if (!previous) return previous;
    const references = [...new Map([...previous.references, reference].map(value => [value.id, value])).values()];
    return { ...previous, references, referenceDimensions: references.filter(value => value.kind === 'schematic').map(({ id, width, height }) => ({ id, width, height })) };
  });
  const applyReference = (referenceId: string, keepComponents: boolean) => {
    if (!draft || !detail || pending || !canEdit) return;
    update(replaceReference(draft, referenceId, keepComponents));
    setReferenceChange(detail.scene.revision > 0 && referenceId !== detail.scene.content.referenceId ? { fromReferenceId: detail.scene.content.referenceId, keepComponents } : undefined);
    setResetVisit(value => value + 1); setMetricInputValid(true); setSelected(''); setShowGuide(!!referenceId); cancelPlacement();
  };
  const historyAction = detail && detail.scene.revision > 0 && <Button variant="secondary" disabled={pending} onClick={() => act(async () => setHistory(await application.history(detail.scene.id)))}>{t('Revision history')}</Button>;
  const trail = detail ? [
    { label: listLabel + discardLabel, onSelect: backToList },
    ...(tab === 'overview' && group ? [{ label: group + discardLabel, onSelect: backToList }] : []),
    { label: detail.scene.content.name },
  ] : undefined;
  const historyPanel = history && detail && <Panel><h2>{t("Immutable revision history")}</h2><ul>{history.revisions.map(r => <li key={r.scene.revision}>{t("Revision ")}{r.scene.revision}{t(" \u2014 ")}{r.at}{t(" \u2014 ")}{r.note}{t("(")}{r.actorId}{t(")")}</li>)}</ul>{history.nextBefore > 0 && <Button variant="secondary" onClick={() => act(async () => { const next = await application.history(detail.scene.id, history.nextBefore); setHistory({ revisions: [...history.revisions, ...next.revisions], nextBefore: next.nextBefore }); })}>{t("Load earlier revisions")}</Button>}</Panel>;
  const selectionControls = <SelectionEditor key={!!measurements ? 'metric' : 'schematic'} count={selection.length} pending={pending} change={position} scale={measurements} settings={movementSettings}/>;
  const selectionEvidence = detail && <>
  {component && canEdit && <ClassificationHint key={component.id} application={application} assetId={component.assetId} kind={component.kind} disabled={pending} onApply={kind => { modify(changeComponentKind(component, kind)); setNote(previous => previous || 'Reviewed provisional component classification against exact imported source-message evidence.'); }}/>}
  {component && <>{!canEdit && <dl className="locator-identity"><dt>{t('Label')}</dt><dd>{component.label}</dd><dt>{t('Reusable component')}</dt><dd>{componentLabel(component.kind)}</dd><dt>{t('Placement verification')}</dt><dd>{t(component.verification === 'provisional' ? 'Position pending' : 'Surveyed')}</dd>{component.note && <><dt>{t('Survey / mapping evidence')}</dt><dd>{component.note}</dd></>}</dl>}<p>{t("Linked asset: ")}{linkedAssets.find(a => a.id === component.assetId)?.code || t('Unlinked schematic component')}</p>{component.assetId && canManage && onAsset && <Button variant="secondary" onClick={() => onAsset(component.assetId)}>{t("Open asset record")}</Button>}<h3>{t("Reported problems")}</h3><div className="locator-problems">{detail.problems.items.filter(p => p.assetId === component.assetId).map(p => <div className="locator-problem" key={p.kind + ':' + p.id}>{onProblem ? <Button variant="text" onClick={() => onProblem(p.kind, p.id)}>{p.title}</Button> : <strong>{p.title}</strong>}<p className="locator-muted">{t(p.kind)}{t(" \u00B7 ")}{t(p.status)}{t(" \u00B7 ")}{p.recordedAt}</p></div>)}</div>{!detail.problems.items.some(p => p.assetId === component.assetId) && <p className="locator-muted">{t("No reported problem in the available source evidence. This does not establish equipment health.")}</p>}</>}
  {detail.problems.coverage.map(c => <p key={t(c.kind)} className="locator-muted">{t(c.kind)}{t(" evidence: ")}{t(c.status)}</p>)}
  </>;
  return <div className="locator-fields">
  <SectionHeading section="Asset Locator" view={detail ? detail.scene.content.name : listLabel}
    trail={trail} onHome={showOverview}
    description="Versioned 3D schematic layouts and explicitly registered asset placements."
    actions={<Actions>
      {detail && <>
        <Button variant="secondary" onClick={backToList} disabled={pending}>
          {tab === 'search' ? t('Back to asset search') : t('Back to overview')}{discardLabel}
        </Button>
        <Button variant="secondary" onClick={showOverview} disabled={pending}>
          {t('All scenes')}{discardLabel}
        </Button>
      </>}
      <RefreshButton busy={loading || pending} disabled={dirty} title={dirty ? t('Save or discard the draft before refreshing.') : undefined} onClick={() => detail ? void open(detail.scene.id, { componentId: selected, editing: editingModel }) : void load()}/>
      {detail && canManage && <Button variant="secondary" aria-pressed={editingModel} disabled={pending || dirty}
        onClick={() => { setEditingModel(value => !value); setPlacing(''); setTrace(false); setTraceStart(undefined); }}>
        {t(editingModel ? 'Finish editing' : 'Edit model')}
      </Button>}
      {!detail && canManage && <AddButton label={t("Create scene")} onClick={newScene} disabled={pending}/>}
    </Actions>}/>
  {error && <Alert>{error}</Alert>}{message && <p role="status">{message}</p>}{loading && <p role="status">{t("Loading locator\u2026")}</p>}
  {dirty && <p className="locator-muted" role="status">{t('Save or discard the draft before refreshing.')}</p>}
  <div className="locator-readiness"><strong>{t("Physical calibration pending.")}</strong>{t(" Area references are WinCC schematics, including independent sections. Whole-plant alignment, dimensions, elevations and exact sensor positions still require survey. Problem markers show reported evidence, never live health.")}</div>
  {!detail && <><ViewNavigation items={[{ id: 'overview', label: 'Plant overview' }, { id: 'search', label: 'Asset search' }]} label={t("Asset Locator views")} selected={tab} onSelect={id => setTab(String(id))}/>
   {tab === 'overview' && <><div className="locator-toolbar"><Field>{t("Scene search")}<Input value={sceneSearch} onChange={e => setSceneSearch(e.target.value)} maxLength={160}/></Field><Field>{t("Source group")}<Select value={group} onChange={e => setGroup(e.target.value)}><option value="">{t("All groups")}</option>{[...new Set(scenes.map(s => s.content.group))].filter(Boolean).sort().map(g => <option key={g}>{g}</option>)}</Select></Field>{canManage && <Button variant="secondary" onClick={initialize} disabled={pending || loading}>{t(scenes.length ? 'Synchronize imported reference scenes' : 'Initialize reference and example scenes')}</Button>}</div>
  <p className="locator-muted">{t("Uncalibrated area tiles \u2014 ordering does not represent physical adjacency.")}{visibleScenes.length}{t(" scenes.")}</p>
  {!loading && !scenes.length && <Panel variant="empty">{t("No scenes are initialized. Import private source diagrams and initialize the reference scenes, or create a scene.")}</Panel>}
  <PlantOverview active={active} scenes={visibleScenes} references={context?.referenceDimensions ?? []} cameraState={recenterCamera(camera.current)} onCameraChange={rememberCamera} onScene={id => void open(id)}/><div className="locator-scene-grid">{visibleScenes.map(s => { return <button className="locator-scene-card" key={s.id} onClick={() => void open(s.id)}><span className="locator-scene-name">{s.content.name}</span><span>{s.content.group || t('Unassigned group')}</span><span className="locator-muted">{s.content.components.length}{t(" components \u00B7 revision ")}{s.revision}{t(" \u00B7 ")}{t(s.content.calibration === 'pending' ? 'calibration pending' : 'survey evidence recorded')}</span></button>; })}</div>
  {canManage && <ModelPreparation application={application} disabled={pending || loading} refresh={load}/>}
  {canManage && <ComponentTypeCatalog application={application} types={types} changed={changeTypes} disabled={pending || loading}/>}
  {canManage && <Disclosure summary={`${t('Private source catalog')} (${context?.references.length ?? 0})`}><p className="locator-muted">{t("Original external filenames and hashes preserve provenance. Reference colors remain historical.")}</p><ul>{context?.references.map(r => <li key={r.id}>{r.group}{t(" / ")}{r.name}{t(" \u2014 ")}{r.width}{t(" \u00D7 ")}{r.height}{t(";")}{t(r.kind)}</li>)}</ul></Disclosure>}
   </>}
   {tab === 'search' && <Panel><div className="locator-toolbar"><Field>{t("Registered asset code or name")}<Input value={assetSearch} onChange={e => setAssetSearch(e.target.value)} maxLength={160}/></Field><label><input type="checkbox" checked={unplaced} onChange={e => setUnplaced(e.target.checked)}/>{t("Unplaced assets only")}</label></div><p className="locator-muted">{t("Up to 200 matches. Refine the search to find other assets. An unlinked source symbol is not a registered asset.")}</p><ul className="locator-list">{results?.results.map(r => <li key={r.asset.id}><strong>{r.asset.code}</strong>{t(" \u2014 ")}{r.asset.name}{canManage && onAsset && <Button variant="text" onClick={() => onAsset(r.asset.id)}>{t("Asset record")}</Button>}{!r.placements.length ? <Badge>{t("Placement pending")}</Badge> : r.placements.map(p => <Button key={p.sceneId + ':' + p.componentId} variant="secondary" onClick={() => void open(p.sceneId, { componentId: p.componentId, focus: true })}>{p.sceneName}{t(" / ")}{p.label}{t(" \u2014 ")}{t(p.verification)}</Button>)}</li>)}</ul>{results && !results.results.length && !loading && <p>{t("No registered assets match this selection.")}</p>}</Panel>}
  </>}
  {detail && draft && preview && context && <>
   <div ref={editorPane} className="locator-layout" data-editing={canEdit}><Panel className="locator-model-pane">

  <SceneViewport active={active} compact={canEdit} scene={preview} reference={context.referenceDimensions.find(r => r.id === draft.referenceId)} selectedId={selected} selectedIds={canEdit ? selection : undefined} problemAssetIds={problemAssets} componentCodes={new Map(draft.components.map(component => [component.id, linkedAssets.filter(asset => asset.id === component.assetId).map(asset => asset.code)]))} onSelect={pickComponent} onPlace={canEdit ? place : undefined} showGuide={canEdit && showGuide} cameraState={recenterCamera(camera.current)} onCameraChange={rememberCamera} focusRequest={focusRequest}/>
  <ul className="locator-legend" aria-label={t('Component colors')}><li><span className="locator-photoelectric-swatch" aria-hidden="true"/>{t('Photoelectric sensor')}</li><li><span className="locator-equipment-swatch" aria-hidden="true"/>{t('Conveyors and motors')}</li><li><span className="locator-selected-swatch" aria-hidden="true"/>{t('Selected component')}</li></ul>

   </Panel><Panel className="locator-inspector">
  {canEdit && <Actions className="locator-inspector-nav"><CompactSelect caption="Tools" label="Tool focus" value={toolFocus(openTools)} onChange={focusTools} emptyLabel="Choose a task" choices={[{ id: 'all', label: t('All tools') }, ...toolIds.map(id => ({ id, label: t(toolLabels[id]) }))]}/><IconButton label={t('Collapse all tool sections')} disabled={!openTools.length} onClick={() => setOpenTools([])}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h14M8 12l4-4 4 4M8 19l4-4 4 4"/></svg></IconButton></Actions>}
  {canEdit && (placing || trace) && <p role="status">{trace ? t(traceStart ? 'Select the second conveyor endpoint.' : 'Select the first conveyor endpoint.') : (t('Select a point on the reference plane to place') + ' ' + t(placing) + '.')}{t("Positions stay provisional.")}</p>}
  <div ref={inspector} className="locator-inspector-body" role={canEdit ? 'region' : undefined} aria-label={canEdit ? t('Component properties') : undefined} tabIndex={canEdit ? 0 : undefined}>
  <EditorToolSection tool="modify" editing={canEdit} open={openTools.includes('modify')} onToggle={toggleTool}>
  {component && canEdit ? <ComponentEditor key={`${component.id}:${!!measurements}:${resetVisit}`} component={component} assetLinkControl={assetLinkControl} pending={pending} scale={measurements} positionControls={selectionControls} onValidityChange={setMetricInputValid} change={modify}
    componentTypeControl={<ComponentTypePicker types={types} value={component.componentTypeId ?? ''} pending={pending} change={id => modify(withComponentType(component, types.find(type => type.id === id)))}/>}/> : !selection.length && <p>{t("Select a component to inspect its identity and placement.")}</p>}
  {canEdit && selection.length > 1 && selectionControls}
  {canEdit && selectionEvidence}
  </EditorToolSection>
  {canEdit && <EditorToolSection tool="filters" editing={canEdit} open={openTools.includes('filters')} onToggle={toggleTool}>
  {canEdit && <ComponentFilters components={draft.components} kinds={visibleKinds} change={changeFilter} selectedCount={selection.length} visibleCount={visibleComponents.length} selectAll={() => setSelectedIds(visibleComponents.map(component => component.id))} clear={() => setSelected('')} pending={pending}/>}
  {canEdit && <label className="locator-guide-control"><input type="checkbox" checked={showGuide && !!draft.referenceId} onChange={e => setShowGuide(e.target.checked)} disabled={!draft.referenceId}/>{t('Show guide image')}</label>}
  </EditorToolSection>}
  <EditorToolSection tool="components" editing={canEdit} open={openTools.includes('components')} onToggle={toggleTool}>
  <h2>{t("Components (")}{visibleComponents.length}{t(")")}</h2><p className="locator-muted">{t("The list is an accessible alternative to selecting objects in 3D.")}</p><ul className="locator-list">{visibleComponents.map(c => <li key={c.id} className="locator-component-row">{canEdit && <input type="checkbox" aria-label={`${t('Select component')}: ${c.label}`} checked={selection.includes(c.id)} disabled={pending} onChange={() => pickComponent(c.id, true)}/>}<Button variant={selection.includes(c.id) ? 'primary' : 'secondary'} aria-pressed={selection.includes(c.id)} disabled={pending} onClick={event => pickComponent(c.id, event.shiftKey || event.ctrlKey || event.metaKey)}>{c.label}{t(" \u2014 ")}{componentLabel(c.kind)}</Button>{c.assetId && problemAssets.has(c.assetId) && <Badge>{t("Reported problem")}</Badge>}<Badge>{t(c.verification === 'provisional' ? 'Position pending' : 'Surveyed')}</Badge></li>)}</ul>
  {canEdit && !!draft.components.length && !visibleComponents.length && <p>{t('No components match the selected types.')}</p>}
  {!draft.components.length && <p>{t("No geometry is traced yet. Add components using the reference and keep physical positions pending.")}</p>}

  </EditorToolSection>
  {canEdit && <EditorToolSection tool="add" editing={canEdit} open={openTools.includes('add')} onToggle={toggleTool}>
  <ComponentTypePicker types={types} value={addTypeId} pending={pending} change={id => { setAddTypeId(id); setPlacing(''); const type = types.find(type => type.id === id); if (type) setKind(type.kind); }}/>
  {canEdit && <div className="locator-toolbar"><ComponentTemplatePicker kind={kind} allowed={availableTemplates} change={value => { setKind(value); setAddTypeId(''); setPlacing(''); }}/><AddButton label={t("Add reusable component at center")} onClick={() => add()} disabled={pending || draft.components.length >= 1000 || !availableTemplates.includes(kind)}/><Button variant="secondary" onClick={() => { setPlacing(kind); setTrace(false); setTraceStart(undefined); }} disabled={pending || !availableTemplates.includes(kind)}>{t("Place on reference")}</Button><Button variant="secondary" onClick={() => { setTrace(!trace); setPlacing(''); setTraceStart(undefined); }} aria-pressed={trace} disabled={pending}>{t("Trace conveyor")}</Button></div>}
  <ComponentTypeCatalog application={application} types={types} changed={changeTypes} disabled={pending}/>
  {context.templateDefaults && <p className="locator-muted">{t('Metric template defaults apply when a scene scale is available. Dimensions remain provisional and editable.')}</p>}
  </EditorToolSection>}
  {canEdit && <EditorToolSection tool="reference" editing={canEdit} open={openTools.includes('reference')} onToggle={toggleTool}>
    <ReferenceImageEditor key={`${detail.scene.id}:${resetVisit}`} application={application} references={context.references} value={draft.referenceId} group={draft.group}
      canUpload={!!context.canUploadReference} visible={openTools.includes('reference')} pending={pending} busy={setPending} imported={importReference} apply={applyReference}/>
  </EditorToolSection>}
  {canEdit && <EditorToolSection tool="scene" editing={canEdit} open={openTools.includes('scene')} onToggle={toggleTool}>
  {canEdit && <SceneScaleEditor key={`${detail.scene.id}:${component?.id ?? ''}:${draft.widthMeters ?? ''}:${resetVisit}`} widthMeters={draft.widthMeters} aspect={sceneAspect} component={component} pending={pending} assumedConveyorWidthMeters={context.assumedConveyorWidthMeters} estimate={draft.scaleEstimate} change={(width, estimate) => update(withMetricWidth(draft, width, estimate ?? null))}/>}
  {canEdit && <>{onCreateAsset && <Button variant="secondary" onClick={onCreateAsset}>{t('Register a new asset')}</Button>}<p className="locator-muted">{t('Reuse the registered equipment identifier and link it to the selected component. Register an identifier only for new equipment.')}</p></>}
  {canEdit && <Disclosure summary="Scene details and private reference" open={detail.scene.revision === 0}><Panel><fieldset disabled={pending || !canEdit} className="locator-fields"><FieldRow><Field>{t("Scene name")}<Input value={draft.name} maxLength={160} onChange={e => update({ ...draft, name: e.target.value })}/></Field><Field>{t("Group")}<Input value={draft.group} maxLength={160} onChange={e => update({ ...draft, group: e.target.value })}/></Field></FieldRow><Field>{t("Configured location")}<Select value={draft.locationId} onChange={e => update({ ...draft, locationId: e.target.value })}><option value="">{t("Mapping pending")}</option>{context.locations.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}</Select></Field><Field>{t("Description")}<Textarea value={draft.description} maxLength={4000} onChange={e => update({ ...draft, description: e.target.value })}/></Field><Field>{t("Calibration evidence")}<Textarea value={draft.surveyNote} maxLength={2000} onChange={e => update({ ...draft, surveyNote: e.target.value })}/></Field><Field>{t("Calibration state")}<Select value={draft.calibration} onChange={e => update({ ...draft, calibration: e.target.value as Content['calibration'] })}><option value="pending">{t("Pending physical calibration")}</option><option value="surveyed" disabled={!draft.surveyNote.trim()}>{t("Survey evidence recorded")}</option></Select></Field></fieldset></Panel></Disclosure>}
  {canEdit && historyAction}
  {canEdit && historyPanel}
  </EditorToolSection>}

  {component && !canEdit && measurements && <dl className="locator-identity"><dt>{t('Length')}</dt><dd>{formatLength(toMeters(component.width, 'width', measurements))}</dd><dt>{t('Width')}</dt><dd>{formatLength(toMeters(component.depth, 'depth', measurements))}</dd><dt>{t('Height')}</dt><dd>{formatLength(toMeters(component.height, 'height', measurements))}</dd><dt>{t('Elevation (unknown if empty)')}</dt><dd>{component.elevation === null ? t('Unknown') : formatLength(toMeters(component.elevation, 'elevation', measurements))}</dd></dl>}
  {!canEdit && selectionEvidence}
  </div>
  {canEdit && <div className="locator-editor-save"><Field>{t('Revision note')}<Input value={note} maxLength={2000} onChange={event => setNote(event.target.value)} placeholder={t('Describe the geometry, mapping or survey change')} disabled={pending}/></Field>
    <Actions className="locator-editor-actions">
      <IconButton label={t('Save scene revision')} disabled={pending || !dirty || !note.trim() || !metricInputValid} onClick={saveScene}><ActionIcon name="save"/></IconButton>
      <IconButton label={t('Discard draft changes')} disabled={pending || (!dirty && metricInputValid)} onClick={discardDraft}><ActionIcon name="discard"/></IconButton>
      <IconButton label={t('Duplicate component')} disabled={pending || !component || draft.components.length >= 1000} onClick={duplicateSelected}><ActionIcon name="copy"/></IconButton>
      <DeleteButton label={t(selection.length > 1 ? 'Remove selected components from draft scene' : 'Remove component from draft scene')} disabled={pending || !selection.length} onClick={removeSelected}/>
      <IconButton label={t(placing || trace ? 'Cancel placement' : 'Close model editor')} disabled={pending || (!placing && !trace && dirty)} onClick={() => placing || trace ? cancelPlacement() : setEditingModel(false)}><ActionIcon name="close"/></IconButton>
    </Actions>{dirty && <p className="locator-muted">{t('Unsaved draft changes.')}</p>}</div>}
   </Panel></div>
   {!canEdit && <Disclosure summary="Scene details"><Panel><p>{draft.description}</p><p>{draft.group} · {t(draft.calibration === 'pending' ? 'Pending physical calibration' : 'Survey evidence recorded')}</p></Panel></Disclosure>}
   {!canEdit && <Panel><Actions>{historyAction}</Actions></Panel>}
   {!canEdit && historyPanel}
  </>}
 </div>;
}
