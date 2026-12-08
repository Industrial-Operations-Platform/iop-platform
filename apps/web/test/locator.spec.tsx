import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { LocatorWorkspace } from '../src/features/asset-locator/adapters/react/LocatorWorkspace';
import { LocatorApplication, type Gateway } from '../src/features/asset-locator/application/locator';
import { duplicateComponent, moveComponent, type Component, type Content, type Context, type Scene, type Reference } from '../src/features/asset-locator/domain/models';
import { SceneViewport } from '../src/features/asset-locator/adapters/react/SceneViewport';
import { createSceneRenderer } from '../src/features/asset-locator/adapters/three/renderer';
import { IdentityRoot } from '../src/design/components';
jest.mock('../src/features/asset-locator/adapters/three/renderer', () => ({ createSceneRenderer: jest.fn(() => { throw new Error('No WebGL'); }) }));
const component: Component = { id: 'sensor-a', kind: 'sensor', label: 'Source sensor A', x: .4, y: .5, elevation: null, rotation: 0, width: .02, depth: .02, height: .04, assetId: 'asset-a', verification: 'provisional' as const, note: 'Source reference only.' };
const reference: Reference = { id: 'private-reference', name: 'Private drawing', group: 'Fixture group', sourcePath: 'private/drawing.png', sha256: 'a'.repeat(64), width: 1600, height: 800, bytes: 24, importedAt: '2026-10-20T12:00:00Z', kind: 'schematic' };
const content: Content = { name: 'Test area', group: 'Fixture group', locationId: 'area', referenceId: reference.id, description: 'Synthetic test fixture', calibration: 'pending', surveyNote: '', components: [component] };
const scene: Scene = { id: 'scene-a', revision: 1, authorId: 'actor', createdAt: '2026-10-14T12:00:00Z', updatedAt: '2026-10-14T12:00:00Z', content };
const context: Context = { canManage: true, references: [reference], referenceDimensions: [{ id: reference.id, width: reference.width, height: reference.height }], locations: [{ id: 'area', label: 'Test area', parentId: '' }], componentCatalog: [{ kind: 'conveyor', width: .2, depth: .04, height: .025 }, { kind: 'sensor', width: .02, depth: .02, height: .04 }], coordinateSystem: 'Image-local normalized', globalCalibration: 'pending' };
beforeEach(() => { jest.clearAllMocks(); (createSceneRenderer as jest.Mock).mockImplementation(() => { throw new Error('No WebGL'); }); });
function harness(canManage = true) { const gateway: Gateway = { context: jest.fn(async () => ({ ...context, canManage, references: canManage ? context.references : [] })), query: jest.fn(async () => ({ scenes: [scene], total: 1 })), detail: jest.fn(async () => ({ scene, assets: [{ id: 'asset-a', code: 'A', name: 'Sensor A', locationId: 'area', status: 'unverified' }], problems: { items: [{ assetId: 'asset-a', kind: 'handover' as const, id: 'report-a', title: 'Reported blockage', status: 'open', recordedAt: '2026-10-14T10:00:00Z' }], coverage: [{ kind: 'handover' as const, status: 'available' as const }, { kind: 'maintenance' as const, status: 'not-authorized' as const }] } })), save: jest.fn(async (input) => ({ ...scene, revision: 2, content: input.content })), history: jest.fn(async () => ({ revisions: [], nextBefore: 0 })), search: jest.fn(async () => ({ results: [{ asset: { id: 'asset-a', code: 'A', name: 'Sensor A', locationId: 'area', status: 'unverified' }, placements: [{ sceneId: 'scene-a', sceneName: 'Test area', componentId: 'sensor-a', label: 'Source sensor A', verification: 'provisional' as const }] }], problems: { items: [], coverage: [] }, total: 1, limit: 200 })), classification: jest.fn(async assetId => ({assetId,coverage:'unmapped' as const,totalSources:0,sources:[],suggestedKind:'' as const,matchedMessages:0})), bootstrap: jest.fn(async () => ({ created: 0, referenceCount: 0 })), locate: jest.fn(async () => ({ results: [{ asset: { id: 'asset-a', code: 'A', name: 'Sensor A', locationId: 'area', status: 'unverified' }, placements: [{ sceneId: 'scene-a', sceneName: 'Test area', componentId: 'sensor-a', label: 'Source sensor A', verification: 'provisional' as const }] }], problems: { items: [], coverage: [] }, total: 1, limit: 1 })), modelPreview: jest.fn(async () => ({ models: [] })), applyModel: jest.fn(async ({ id, expectedRevision }) => ({ sceneId: id, revision: expectedRevision + 1, status: 'applied' as const })) }; return { gateway, application: new LocatorApplication(gateway, () => 'new-component') }; }

function showAllTools() { fireEvent.change(screen.getByRole('combobox', { name: 'Tool focus' }), { target: { value: 'all' } }); }

test('a new component keeps registration in the draft across save failures and protects refresh until discard', async () => {
  const { gateway } = harness(); let sequence = 0;
  const application = new LocatorApplication(gateway, () => `draft-${++sequence}`);
  jest.mocked(gateway.search).mockResolvedValue({ results: [], total: 0, limit: 200, problems: { items: [], coverage: [] } });
  const request = { key: 'stable-registration-request' };
  const prepare = jest.fn(async () => ({ asset: { id: 'pending-code', code: 'NEW', name: 'New equipment', locationId: 'area', status: 'unverified' }, request }));
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  const view = render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId={scene.id} registerAsset={prepare}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit model' })); showAllTools();
  fireEvent.click(screen.getByRole('button', { name: 'Add reusable component at center' }));
  fireEvent.click(screen.getByRole('button', { name: 'Move right' }));
  fireEvent.change(screen.getByRole('combobox', { name: 'Registered asset link' }), { target: { value: 'NEW' } });
  fireEvent.click(await screen.findByRole('button', { name: 'Register and link asset' }));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Confirm registration' })); });
  expect(screen.getByLabelText('Label')).toHaveValue('New equipment'); expect(gateway.save).not.toHaveBeenCalled();
  const refresh = screen.getByRole('button', { name: 'Refresh' });
  expect(refresh).toBeDisabled(); fireEvent.click(refresh); expect(gateway.detail).toHaveBeenCalledTimes(1);
  const beforeUnload = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(beforeUnload); expect(beforeUnload.defaultPrevented).toBe(true);
  jest.mocked(gateway.save).mockRejectedValue(new Error('Scene save rejected'));
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Keep the new positioned component' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' })); await screen.findByText('Scene save rejected');
  expect(screen.getByLabelText('Label')).toHaveValue('New equipment');
  expect(screen.getByLabelText('Revision note')).toHaveValue('Keep the new positioned component');
  const first = jest.mocked(gateway.save).mock.calls[0][0];
  expect(first.registrations).toEqual([{ componentId: 'draft-1', request }]);
  expect(first.content.components[1]).toMatchObject({ id: 'draft-1', assetId: 'pending-code', x: .51 });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  await waitFor(() => expect(gateway.save).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Save scene revision' })).toBeEnabled());
  expect(jest.mocked(gateway.save).mock.calls[1][0]).toEqual(first); expect(prepare).toHaveBeenCalledTimes(1);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Discard draft changes' })); });
  expect(refresh).toBeEnabled();
  const cleanUnload = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(cleanUnload); expect(cleanUnload.defaultPrevented).toBe(false);
  view.unmount();
});

test('a placement conflict keeps the edited scene and revision note available for correction', async () => {
  const { application, gateway } = harness();
  const message = 'Each asset can be linked to only one point in this site. Remove its existing link and save that scene before linking it elsewhere.';
  jest.mocked(gateway.save).mockRejectedValue(new Error(message));
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId={scene.id}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit model' })); showAllTools();
  fireEvent.click(screen.getByRole('button', { name: 'Source sensor A — sensor' }));
  fireEvent.change(screen.getByLabelText('Label'), { target: { value: 'Retained draft label' } });
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Retained revision note' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(screen.getByLabelText('Label')).toHaveValue('Retained draft label');
  expect(screen.getByLabelText('Revision note')).toHaveValue('Retained revision note');
  expect(screen.getByRole('button', { name: 'Save scene revision' })).toBeEnabled();
  expect(gateway.detail).toHaveBeenCalledTimes(1);
});

test('an acknowledged scene save remains saved when the follow-up detail refresh fails', async () => {
  const { application, gateway } = harness();
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId={scene.id}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit model' })); showAllTools();
  fireEvent.click(screen.getByRole('button', { name: 'Source sensor A — sensor' }));
  fireEvent.change(screen.getByLabelText('Label'), { target: { value: 'Acknowledged new label' } });
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Committed revision' } });
  jest.mocked(gateway.detail).mockRejectedValue(new Error('Detail refresh unavailable'));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' })); });
  expect(await screen.findByText('Detail refresh unavailable')).toBeInTheDocument();
  expect(screen.getByLabelText('Label')).toHaveValue('Acknowledged new label');
  expect(screen.getByRole('button', { name: 'Refresh' })).toBeEnabled();
  fireEvent.change(screen.getByLabelText('Label'), { target: { value: 'Later rename' } });
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Next valid revision' } });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' })); });
  expect(jest.mocked(gateway.save).mock.calls[1][0].expectedRevision).toBe(2);
});

test('persistent icon actions discard invalid fields, restore deleted components and cancel placement without saving', async () => {
  const { application, gateway } = harness(), detail = await gateway.detail(scene.id);
  jest.mocked(gateway.detail).mockResolvedValue({ ...detail, scene: { ...scene, content: { ...content, widthMeters: 20 } } });
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId={scene.id}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit model' })); showAllTools();
  fireEvent.click(screen.getByRole('button', { name: 'Source sensor A — sensor' }));
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Length' }), { target: { value: '-2' } });
  expect(screen.getByRole('button', { name: 'Discard draft changes' })).toBeEnabled();
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Discard draft changes' })); });
  fireEvent.change(screen.getByLabelText('Label'), { target: { value: 'Unsaved label' } });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Length' }), { target: { value: '-2' } });
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Invalid draft' } });
  expect(screen.getByRole('button', { name: 'Save scene revision' })).toBeDisabled();
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Discard draft changes' })); });
  expect(screen.getByLabelText('Label')).toHaveValue(component.label);
  expect(screen.getByRole('spinbutton', { name: 'Length' })).toHaveValue(.4);
  expect(screen.getByLabelText('Revision note')).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Discard draft changes' })).toBeDisabled();
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Remove component from draft scene' })); });
  expect(screen.queryByRole('button', { name: 'Source sensor A — sensor' })).toBeNull();
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Discard draft changes' })); });
  expect(screen.getByRole('button', { name: 'Source sensor A — sensor' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Place on reference' }));
  expect(screen.getByRole('button', { name: 'Cancel placement' })).toBeEnabled();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel placement' }));
  expect(screen.getByRole('button', { name: 'Close model editor' })).toBeEnabled();
  for (const label of ['Save scene revision', 'Discard draft changes', 'Duplicate component', 'Remove component from draft scene', 'Close model editor']) {
    const button = screen.getByRole('button', { name: label }); expect(button.textContent).toBe(''); expect(button).toHaveAttribute('title', label);
  }
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Close model editor' })); });
  expect(screen.getByRole('button', { name: 'Edit model' })).toBeInTheDocument();
  expect(gateway.save).not.toHaveBeenCalled();
});

test('live link suggestions retain identity until an exact choice and save only that selected component link', async () => {
  const { application, gateway } = harness();
  const next = { id: 'canonical-b', code: 'VR-076', name: 'Registered drive', locationId: 'area', status: 'unverified' };
  const detail = await gateway.detail(scene.id);
  jest.mocked(gateway.save).mockImplementation(async input => {
    const saved = { ...scene, revision: input.expectedRevision + 1, content: input.content };
    jest.mocked(gateway.detail).mockResolvedValue({ ...detail, scene: saved, assets: [...detail.assets, next] });
    return saved;
  });
  jest.mocked(gateway.search).mockResolvedValue({ results: [{ asset: next, placements: [] }], total: 1, limit: 200, problems: { items: [], coverage: [] } });
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId={scene.id}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit model' })); showAllTools();
  fireEvent.click(screen.getByRole('button', { name: 'Source sensor A — sensor' }));
  const input = screen.getByRole('combobox', { name: 'Registered asset link' });
  fireEvent.change(input, { target: { value: 'VR-076' } });
  expect(screen.getByText('Linked asset: A — Sensor A')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Save scene revision' })).toBeDisabled();
  const option = await screen.findByRole('option', { name: 'VR-076 — Registered drive' });
  expect(gateway.search).toHaveBeenCalledWith({ search: 'VR-076', unplacedOnly: false });
  await act(async () => { fireEvent.click(option); });
  expect(screen.getByText('Linked asset: VR-076 — Registered drive')).toBeInTheDocument();
  expect(screen.getByLabelText('Label')).toHaveValue(next.name);
  fireEvent.change(input, { target: { value: 'Arbitrary unregistered draft' } });
  fireEvent.keyDown(input, { key: 'Escape' });
  expect(screen.getByText('Linked asset: VR-076 — Registered drive')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Link the reviewed registered drive' } });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' })); });
  await waitFor(() => expect(gateway.save).toHaveBeenCalledWith({ id: scene.id, expectedRevision: 1, note: 'Link the reviewed registered drive', content: { ...content, components: [{ ...component, label: next.name, assetId: next.id }] } }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Unlink asset' })).toBeEnabled());
  expect(screen.getByText('Linked asset: VR-076 — Registered drive')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Label'), { target: { value: 'Locally renamed drive' } });
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Rename without registering again' } });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' })); });
  await waitFor(() => expect(gateway.save).toHaveBeenLastCalledWith(expect.objectContaining({ expectedRevision: 2,
    content: { ...content, components: [{ ...component, label: 'Locally renamed drive', assetId: next.id }] } })));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Unlink asset' })).toBeEnabled());
  expect(screen.getByLabelText('Label')).toHaveValue('Locally renamed drive');
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Unlink asset' })); });
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Remove this placement link' } });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' })); });
  await waitFor(() => expect(gateway.save).toHaveBeenLastCalledWith(expect.objectContaining({ expectedRevision: 3, content: { ...content, components: [{ ...component, label: 'Locally renamed drive', assetId: '' }] } })));
  await screen.findByText('Scene revision saved.');
});

test('movement step survives switching components and single/multiple selection in the reorganized inspector', async () => {
  const { application, gateway } = harness(), detail = await gateway.detail(scene.id);
  const second = { ...component, id: 'drive-b', label: 'Drive B', kind: 'motor' as const, assetId: '' };
  jest.mocked(gateway.detail).mockResolvedValue({ ...detail, scene: { ...scene, content: { ...content, widthMeters: 20, components: [component, second] } } });
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId={scene.id}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit model' })); showAllTools();
  fireEvent.click(screen.getByRole('button', { name: 'Source sensor A — sensor' }));
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Movement step' }), { target: { value: '10' } });
  fireEvent.click(screen.getByRole('button', { name: 'Drive B — motor' }));
  expect(screen.getByRole('spinbutton', { name: 'Movement step' })).toHaveValue(10);
  fireEvent.click(screen.getByLabelText('Select component: Source sensor A'));
  expect(screen.getByRole('spinbutton', { name: 'Movement step' })).toHaveValue(10);
  fireEvent.click(screen.getByRole('button', { name: 'Move right' }));
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Retain the selected physical step' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  await waitFor(() => expect(gateway.save).toHaveBeenCalledTimes(1));
  for (const saved of jest.mocked(gateway.save).mock.calls[0][0].content.components) expect(saved.x).toBeCloseTo(.405);
});

async function editMultiple(allTools = true) {
  const fixture = harness(), detail = await fixture.gateway.detail(scene.id);
  const components: Component[] = [
    { ...component, id: 'motor-a', label: 'Drive A', kind: 'motor', elevation: .1, verification: 'surveyed' },
    { ...component, id: 'motor-b', label: 'Drive B', kind: 'motor', x: .7, elevation: null },
    { ...component, id: 'belt', label: 'Belt', kind: 'conveyor' },
    { ...component, id: 'beam', label: 'Beam', kind: 'photoelectric-sensor' },
  ];
  jest.mocked(fixture.gateway.detail).mockResolvedValue({ ...detail, scene: { ...scene, content: { ...content, components } } });
  const view = render(<IdentityRoot><LocatorWorkspace profile="administrator" application={fixture.application} initialSceneId={scene.id}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit model' }));
  if (allTools) showAllTools();
  return { ...fixture, view, components };
}

test('task focus folds unrelated tools and selecting a component reveals editing without losing filters', async () => {
  const { view } = await editMultiple(false);
  const focus = screen.getByRole('combobox', { name: 'Tool focus' });
  const opened = () => [...view.container.querySelectorAll('details[data-tool][open]')].map(element => element.getAttribute('data-tool'));
  expect(opened()).toEqual(['components']);
  expect(screen.getByRole('button', { name: 'Add reusable component at center' })).not.toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Drive A — motor' }));
  expect(opened()).toEqual(['modify', 'components']);
  fireEvent.change(focus, { target: { value: 'components' } });
  fireEvent.click(screen.getByRole('button', { name: 'Drive A — motor' }));
  expect(opened()).toEqual(['modify', 'components']);
  fireEvent.change(focus, { target: { value: 'filters' } });
  expect(opened()).toEqual(['filters']);
  const inspector = screen.getByRole('region', { name: 'Component properties' });
  inspector.scrollTop = 120;
  fireEvent.click(screen.getByRole('button', { name: 'Show only: Photoelectric sensor' }));
  expect(opened()).toEqual(['filters']);
  expect(inspector.scrollTop).toBe(120);
  fireEvent.change(focus, { target: { value: 'components' } });
  expect(screen.queryByRole('button', { name: 'Drive A — motor' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Beam — Photoelectric sensor' }));
  expect(opened()).toEqual(['modify', 'components']);
  fireEvent.click(screen.getByRole('button', { name: 'Collapse all tool sections' }));
  expect(opened()).toEqual([]);
  expect(screen.getByRole('button', { name: 'Collapse all tool sections' })).toBeDisabled();
  expect(screen.getByLabelText('Revision note')).toBeVisible();
});

test('folded fields retain invalid typed measurements and prevent saving until corrected', async () => {
  const { gateway } = await editMultiple(false);
  fireEvent.click(screen.getByRole('button', { name: 'Belt — conveyor' }));
  fireEvent.change(screen.getByRole('combobox', { name: 'Tool focus' }), { target: { value: 'scene' } });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Known component length' }), { target: { value: '3' } });
  fireEvent.click(screen.getByRole('button', { name: 'Apply metric scale' }));
  fireEvent.change(screen.getByRole('combobox', { name: 'Tool focus' }), { target: { value: 'modify' } });
  const length = screen.getByRole('spinbutton', { name: 'Length' });
  fireEvent.change(screen.getByLabelText('Label'), { target: { value: 'Draft belt label' } });
  fireEvent.change(length, { target: { value: '-2' } });
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Preserve folded draft' } });
  fireEvent.click(screen.getByRole('button', { name: 'Collapse all tool sections' }));
  expect(length).not.toBeVisible();
  expect(screen.getByRole('button', { name: 'Save scene revision' })).toBeDisabled();
  expect(gateway.save).not.toHaveBeenCalled();
  fireEvent.change(screen.getByRole('combobox', { name: 'Tool focus' }), { target: { value: 'modify' } });
  expect(screen.getByRole('spinbutton', { name: 'Length' })).toBe(length);
  expect(length).toHaveValue(-2);
  expect(screen.getByLabelText('Label')).toHaveValue('Draft belt label');
  fireEvent.change(length, { target: { value: '2' } });
  fireEvent.click(screen.getByRole('button', { name: 'Collapse all tool sections' }));
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  await waitFor(() => expect(gateway.save).toHaveBeenCalledTimes(1));
  expect(jest.mocked(gateway.save).mock.calls[0][0].content.components).toEqual([
    expect.anything(), expect.anything(), expect.objectContaining({ id: 'belt', label: 'Draft belt label' }), expect.anything(),
  ]);
});

test('a real reference enables metric dimensions and invalid edits cannot save a revision', async () => {
  const { gateway } = await editMultiple();
  fireEvent.click(screen.getByRole('button', { name: 'Belt — conveyor' }));
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Known component length' }), { target: { value: '3' } });
  fireEvent.click(screen.getByRole('button', { name: 'Apply metric scale' }));
  expect(screen.getByRole('spinbutton', { name: 'Length' })).toHaveValue(3);
  expect(screen.getByRole('combobox', { name: 'Height Unit' })).toHaveValue('m');
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Known component reference' } });
  const length = screen.getByRole('spinbutton', { name: 'Length' });
  fireEvent.change(length, { target: { value: '-2' } });
  expect(screen.getByRole('button', { name: 'Save scene revision' })).toBeDisabled();
  expect(gateway.save).not.toHaveBeenCalled();
  fireEvent.change(length, { target: { value: '2' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  await waitFor(() => expect(gateway.save).toHaveBeenCalledTimes(1));
  const saved = jest.mocked(gateway.save).mock.calls[0][0].content;
  expect(saved.widthMeters).toBe(150);
  expect(saved.components.find(component => component.id === 'belt')!.width).toBeCloseTo(2 / 150);
  expect(saved.components.find(component => component.id === 'motor-a')!.verification).toBe('provisional');
});

test('readers inspect persisted metric measurements without scale or dimension editing controls', async () => {
  const { application, gateway } = harness(false), detail = await gateway.detail(scene.id);
  jest.mocked(gateway.detail).mockResolvedValue({ ...detail, scene: { ...scene, content: { ...content, widthMeters: 10 } } });
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId={scene.id} readOnly/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Source sensor A — sensor' }));
  for (const measurement of ['20 cm', '10 cm', '12 cm']) expect(screen.getByText(measurement)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Apply metric scale' })).toBeNull();
  expect(screen.queryByRole('spinbutton', { name: 'Length' })).toBeNull();
  expect(gateway.save).not.toHaveBeenCalled();
});

test('a scoped assumed belt width shows estimated units immediately and a normal revision persists their provenance', async () => {
  const { application, gateway } = harness(), detail = await gateway.detail(scene.id);
  const belt: Component = { ...component, id: 'belt-reference', kind: 'conveyor', label: 'Reference belt', width: .2, depth: .04, height: .02, rotation: 90 };
  jest.mocked(gateway.context).mockResolvedValue({ ...context, assumedConveyorWidthMeters: .52 });
  jest.mocked(gateway.detail).mockResolvedValue({ ...detail, scene: { ...scene, content: { ...content, components: [belt] } } });
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId={scene.id}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Reference belt — conveyor' }));
  expect(screen.getByText(/Estimated dimensions — assumed belt width:/)).toBeInTheDocument();
  expect(screen.getByText('5.2 m')).toBeInTheDocument();
  expect(screen.getByText('15.6 cm')).toBeInTheDocument();
  expect(gateway.save).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Edit model' })); showAllTools();
  expect(screen.getByRole('spinbutton', { name: 'Assumed belt width' })).toHaveValue(.52);
  fireEvent.click(screen.getByRole('button', { name: 'Apply metric scale' }));
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Estimate dimensions from an approximate belt width' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  await waitFor(() => expect(gateway.save).toHaveBeenCalledTimes(1));
  const saved = jest.mocked(gateway.save).mock.calls[0][0].content;
  expect(saved).toMatchObject({ widthMeters: 26, scaleEstimate: { referenceWidthMeters: .52, referenceComponentId: belt.id } });
  expect(saved.components).toEqual([belt]);
});

test('filter unions and checkboxes select visible components, and a filtered save retains the whole scene', async () => {
  const { gateway } = await editMultiple();
  fireEvent.click(screen.getByRole('button', { name: 'Show only: motor' }));
  expect(screen.queryByRole('button', { name: 'Belt — conveyor' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Select all visible' }));
  expect(screen.getByLabelText('Select component: Drive A')).toBeChecked();
  expect(screen.getByLabelText('Select component: Drive B')).toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: 'Move right' }));
  fireEvent.change(screen.getByLabelText('Elevation for selection (-1 to 1)'), { target: { value: '-0.2' } });
  fireEvent.click(screen.getByRole('button', { name: 'Apply elevation to selection' }));
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Lower both motors below the belt' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  await waitFor(() => expect(gateway.save).toHaveBeenCalledTimes(1));
  const saved = jest.mocked(gateway.save).mock.calls[0][0];
  expect(saved.expectedRevision).toBe(1); expect(saved.content.components).toHaveLength(4);
  expect(saved.content.components[0]).toMatchObject({ id: 'motor-a', x: .41, elevation: -.2, verification: 'provisional', assetId: 'asset-a' });
  expect(saved.content.components[1]).toMatchObject({ id: 'motor-b', x: .71, elevation: -.2 });
  expect(saved.content.components.slice(2).map(c => c.id)).toEqual(['belt', 'beam']);
});

test('hiding selected types clears their selection so later moves affect only visible checked components', async () => {
  const { gateway, components } = await editMultiple();
  fireEvent.click(screen.getByRole('button', { name: 'Select all visible' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show only: Photoelectric sensor' }));
  expect(screen.getByLabelText('Select component: Beam')).toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: 'Move lower' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show all types' }));
  expect(screen.getByLabelText('Select component: Drive A')).not.toBeChecked();
  expect(screen.getByLabelText('Select component: Drive B')).not.toBeChecked();
  fireEvent.click(screen.getByLabelText('Select component: Drive A'));
  expect(screen.getByLabelText('Select component: Beam')).toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
  expect(screen.queryByRole('button', { name: 'Move lower' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Hide all types' }));
  expect(screen.getByText('No components match the selected types.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Select all visible' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Adjust optical component only' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  await waitFor(() => expect(gateway.save).toHaveBeenCalledTimes(1));
  const saved = jest.mocked(gateway.save).mock.calls[0][0].content.components;
  expect(saved.slice(0, 3)).toEqual(components.slice(0, 3));
  expect(saved[3]).toMatchObject({ id: 'beam', elevation: -.01 });
});
test('no-WebGL fallback retains selection, explicit source evidence, editing and revision save', async () => { const { application, gateway } = harness(), onProblem = jest.fn(); render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId="scene-a" onProblem={onProblem}/></IdentityRoot>); await screen.findByText(/3D rendering is unavailable/); fireEvent.click(await screen.findByRole('button', {name:'Edit model'})); showAllTools(); fireEvent.click(screen.getByRole('button', { name: 'Source sensor A — sensor' })); await screen.findByRole('button', { name: 'Reported blockage' }); fireEvent.click(screen.getByRole('button', { name: 'Reported blockage' })); expect(onProblem).toHaveBeenCalledWith('handover', 'report-a'); fireEvent.click(screen.getByRole('button', { name: 'Move right' })); fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Adjusted provisional image-local position' } }); fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' })); await waitFor(() => expect(gateway.save).toHaveBeenCalledWith(expect.objectContaining({ id: 'scene-a', expectedRevision: 1, note: 'Adjusted provisional image-local position', content: expect.objectContaining({ components: [expect.objectContaining({ x: expect.any(Number), verification: 'provisional' as const, elevation: null })] }) }))); expect((gateway.save as jest.Mock).mock.calls[0][0].content.components[0].x).toBeCloseTo(.41, 6); });
test('asset search shows placement navigation and finite result context', async () => { const { application, gateway } = harness(); render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application}/></IdentityRoot>); await screen.findByRole('button', { name: 'Asset search' }); fireEvent.click(screen.getByRole('button', { name: 'Asset search' })); fireEvent.change(screen.getByLabelText('Registered asset code or name'), { target: { value: 'A' } }); await screen.findByRole('button', { name: 'Test area / Source sensor A — provisional' }); fireEvent.click(screen.getByLabelText('Unplaced assets only')); await waitFor(() => expect(gateway.search).toHaveBeenCalledWith({ search: 'A', unplacedOnly: true })); expect(screen.getByText(/Up to 200 matches/)).toBeInTheDocument(); });
test('duplication separates physical links and movement cannot claim surveyed placement', () => { const surveyed = { ...component, verification: 'surveyed' as const, elevation: .2, note: 'Survey evidence' }; expect(duplicateComponent(surveyed, 'copy')).toMatchObject({ id: 'copy', assetId: '', verification: 'provisional' as const, note: '' }); expect(moveComponent(surveyed, -2, 2)).toMatchObject({ x: 0, y: 1, verification: 'provisional' as const }); });

test('reader exact asset navigation selects its reported problem without exposing mutation controls', async () => {
  const { application, gateway } = harness(), create = jest.fn();
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialAssetId="asset-a" readOnly onCreateAsset={create}/></IdentityRoot>);
  await screen.findByText('Reported blockage');
  expect(gateway.locate).toHaveBeenCalledWith('asset-a');
  expect(screen.getByRole('button', {name: 'Source sensor A — sensor'})).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByLabelText('Registered asset link')).not.toBeInTheDocument();
  expect(screen.queryByLabelText('Label')).not.toBeInTheDocument();
  expect(screen.queryByLabelText('Revision note')).not.toBeInTheDocument();
  for (const name of ['Move right', 'Add reusable component at center', 'Save scene revision', 'Register a new asset'])
    expect(screen.queryByRole('button', {name})).not.toBeInTheDocument();
  expect(gateway.search).not.toHaveBeenCalled(); expect(gateway.save).not.toHaveBeenCalled();
});
test('administrator can register a new identifier from a selected scene without inferring its link', async () => {
  const { application, gateway } = harness(), create = jest.fn();
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId="scene-a" onCreateAsset={create}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', {name:'Edit model'})); showAllTools();
  fireEvent.click(await screen.findByRole('button', {name: 'Register a new asset'}));
  expect(create).toHaveBeenCalledTimes(1); expect(gateway.save).not.toHaveBeenCalled();
});
test('unplaced exact identity remains explicitly pending and never opens a guessed component', async () => {
  const { application, gateway } = harness();
  (gateway.locate as jest.Mock).mockResolvedValue({results: [{asset:{id:'unplaced',code:'NEW',name:'New sensor'},placements:[]}],problems:{items:[],coverage:[]},total:1,limit:1});
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialAssetId="unplaced" readOnly/></IdentityRoot>);
  await screen.findByText('Placement pending'); expect(gateway.detail).not.toHaveBeenCalled();
});
test('administrator reviews imported message provenance and explicitly changes only the selected draft type', async () => {
  const {application, gateway} = harness();
  (gateway.classification as jest.Mock).mockResolvedValue({assetId:'asset-a',coverage:'limited',totalSources:1,suggestedKind:'photoelectric-sensor',matchedMessages:1,sources:[{sourceId:'source',area:'Original area',code:'Original code',origin:'exact-alias',mappingId:'',mappingRevision:0,total:400,evidence:[{importId:'source-import',sourceRecordNumber:42,reportingDate:'2026-10-14',message:'Lichtschranke zu lange belegt'}]}]});
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId="scene-a"/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button',{name:'Edit model'})); showAllTools();
  fireEvent.click(await screen.findByRole('button',{name:'Source sensor A — sensor'}));
  fireEvent.click(screen.getByRole('button',{name:'Check imported alarm evidence'}));
  await screen.findByText('Lichtschranke zu lange belegt');
  expect(screen.getByText(/Evidence is a bounded sample/)).toBeInTheDocument();
  expect(screen.getByText(/source-import/)).toHaveTextContent('Source record 42');
  expect(screen.getByLabelText('Reusable component')).toHaveValue('sensor');
  fireEvent.click(screen.getByRole('button',{name:'Apply suggestion to draft'}));
  expect(screen.getByLabelText('Reusable component')).toHaveValue('photoelectric-sensor');
  expect(screen.getByText('Linked asset: A — Sensor A')).toBeInTheDocument();
  expect(gateway.save).not.toHaveBeenCalled();
  expect(screen.getByLabelText('Revision note')).toHaveValue('Reviewed provisional component classification against exact imported source-message evidence.');
});
test('prepared models are reviewed first and only ready revisions are submitted', async () => {
  const {application,gateway} = harness();
  const ready={referenceId:'a'.repeat(64),referenceName:'Source ready',sceneId:'ready',expectedRevision:4,status:'ready',componentCount:3,motors:1,photoelectricSensors:1,conveyors:1};
  (gateway.modelPreview as jest.Mock).mockResolvedValue({models:[ready,{...ready,referenceId:'b'.repeat(64),referenceName:'Operator adjusted',sceneId:'manual',status:'manual-edits-preserved'}]});
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button',{name:'Review prepared models'}));
  await screen.findByText('Manual edits preserved');
  expect(gateway.applyModel).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:'Apply ready models (1)'}));
  await waitFor(()=>expect(gateway.applyModel).toHaveBeenCalledTimes(1));
  expect(gateway.applyModel).toHaveBeenCalledWith({id:'ready',expectedRevision:4});
  await screen.findByText(/Prepared scenes: 1 \/ 1/);
});

test('guide images are absent from normal cards, fallback and details; administrator authoring explicitly controls visibility', async () => {
  const {application,gateway} = harness();
  const reference={id:'a'.repeat(64),sha256:'a'.repeat(64),name:'Private drawing',group:'Fixture group',sourcePath:'Private/drawing.png',width:1600,height:900,bytes:100,kind:'schematic' as const,importedAt:'2026-10-14T12:00:00Z'};
  const sourced={...scene,content:{...scene.content,referenceId:reference.id}};
  (gateway.context as jest.Mock).mockResolvedValue({...context,references:[reference],referenceDimensions:[{id:reference.id,width:reference.width,height:reference.height}]});
  (gateway.query as jest.Mock).mockResolvedValue({scenes:[sourced],total:1});
  const original=await gateway.detail(scene.id);
  (gateway.detail as jest.Mock).mockResolvedValue({...original,scene:sourced});
  const view=render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button',{name:/Test area Fixture group/}));
  await screen.findByText(/3D rendering is unavailable/);
  expect(view.container.querySelectorAll('img')).toHaveLength(0);
  expect(screen.queryByLabelText('Registered asset link')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Edit model'})); showAllTools();
  expect(view.container.querySelectorAll('img').length).toBeGreaterThan(0);
  expect(screen.getByLabelText('Show guide image')).toBeChecked();
  fireEvent.click(screen.getByLabelText('Show guide image'));
  expect(screen.getByAltText('Reference image preview')).toBeInTheDocument();
  fireEvent.change(screen.getByRole('combobox', { name: 'Tool focus' }), { target: { value: 'filters' } });
  expect(view.container.querySelectorAll('img')).toHaveLength(0);
  fireEvent.click(screen.getByLabelText('Show guide image'));
  fireEvent.click(screen.getByRole('button',{name:'Finish editing'}));
  expect(view.container.querySelectorAll('img')).toHaveLength(0);
  fireEvent.click(screen.getByRole('button',{name:'Edit model'})); showAllTools();
  view.rerender(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} readOnly/></IdentityRoot>);
  expect(view.container.querySelectorAll('img')).toHaveLength(0);
  expect(screen.queryByRole('button',{name:'Finish editing'})).not.toBeInTheDocument();
  expect(screen.queryByLabelText('Show guide image')).not.toBeInTheDocument();
  expect(gateway.save).not.toHaveBeenCalled();
});

test('read-only users inspect an area without configuration or disabled editor fields', async () => {
  const { application, gateway } = harness(false);
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId="scene-a"/></IdentityRoot>);
  await screen.findByText(/3D rendering is unavailable/);
  expect(screen.queryByRole('button', { name: 'Edit model' })).toBeNull();
  expect(screen.queryByLabelText('Registered asset link')).toBeNull();
  expect(screen.queryByLabelText('Revision note')).toBeNull();
  expect(screen.queryByText('Scene details and private reference')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Source sensor A — sensor' }));
  expect(screen.getByRole('button', { name: 'Source sensor A — sensor' })).toHaveAttribute('aria-pressed', 'true');
  expect(document.querySelector('img')).toBeNull();
  expect(gateway.save).not.toHaveBeenCalled();
  expect(gateway.search).not.toHaveBeenCalled();
});

test('component selection reuses the renderer and context loss switches to the accessible fallback', async () => {
  const controls = { snapshot: jest.fn(() => ({ position: [1, 2, 3], target: [0, 0, 0] })), reset: jest.fn(), top: jest.fn(), zoom: jest.fn(), rotate: jest.fn(), focus: jest.fn(), select: jest.fn(), dispose: jest.fn() };
  (createSceneRenderer as jest.Mock).mockReturnValue(controls);
  const problems = new Set<string>();
  const props = { scene, problemAssetIds: problems, onSelect: jest.fn() };
  const view = render(<IdentityRoot><SceneViewport {...props} selectedId=""/></IdentityRoot>);
  await waitFor(() => expect(createSceneRenderer).toHaveBeenCalledTimes(1));
  view.rerender(<IdentityRoot><SceneViewport {...props} selectedId="sensor-a"/></IdentityRoot>);
  expect(createSceneRenderer).toHaveBeenCalledTimes(1);
  expect(controls.select).toHaveBeenLastCalledWith('sensor-a');
  const input = (createSceneRenderer as jest.Mock).mock.calls[0][1];
  act(() => input.onContextLost());
  expect(screen.getByText(/3D rendering is unavailable/)).toBeInTheDocument();
  expect(controls.dispose).toHaveBeenCalledTimes(1);
  view.unmount();
});


test('private fallback previews appear only during Administrator editing and disappear on exit', async () => {
  const { application } = harness();
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId="scene-a"/></IdentityRoot>);
  await screen.findByText(/3D rendering is unavailable/);
  expect(document.querySelector('img')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Edit model' })); showAllTools();
  await screen.findByAltText('Private source schematic — historical reference only');
  fireEvent.click(screen.getByRole('button', { name: 'Finish editing' }));
  await waitFor(() => expect(document.querySelector('img')).toBeNull());
});

test.each(['team-leader', 'task-force'])('%s cannot expose reference images even with stale browser management context', async profile => {
  const { application } = harness(true);
  render(<IdentityRoot><LocatorWorkspace profile={profile} application={application} initialSceneId="scene-a"/></IdentityRoot>);
  await screen.findByText(/3D rendering is unavailable/);
  expect(screen.queryByRole('button', { name: 'Edit model' })).toBeNull();
  expect(document.querySelector('img')).toBeNull();
});

test('viewer keeps the reference aspect ratio without passing an image URL to the renderer', async () => {
  const controls = { snapshot: jest.fn(() => ({ position: [1, 2, 3], target: [0, 0, 0] })), reset: jest.fn(), top: jest.fn(), zoom: jest.fn(), rotate: jest.fn(), focus: jest.fn(), select: jest.fn(), dispose: jest.fn() };
  (createSceneRenderer as jest.Mock).mockReturnValue(controls);
  const props = { scene, reference, selectedId: '', problemAssetIds: new Set<string>(), onSelect: jest.fn() };
  const view = render(<IdentityRoot><SceneViewport {...props}/></IdentityRoot>);
  await waitFor(() => expect(createSceneRenderer).toHaveBeenCalledTimes(1));
  expect((createSceneRenderer as jest.Mock).mock.calls[0][1]).toMatchObject({ aspect: 2, referenceUrl: undefined });
  view.rerender(<IdentityRoot><SceneViewport {...props} showGuide/></IdentityRoot>);
  await waitFor(() => expect(createSceneRenderer).toHaveBeenCalledTimes(2));
  expect((createSceneRenderer as jest.Mock).mock.calls[1][1].referenceUrl).toContain('/references/private-reference');
  view.rerender(<IdentityRoot><SceneViewport {...props}/></IdentityRoot>);
  await waitFor(() => expect(createSceneRenderer).toHaveBeenCalledTimes(3));
  expect((createSceneRenderer as jest.Mock).mock.calls[2][1].referenceUrl).toBeUndefined();
  expect(controls.dispose).toHaveBeenCalledTimes(2);
});


test('reader overview uses geometry-only tiles without private catalog, image previews or editor searches', async () => {
  const { application, gateway } = harness();
  render(<IdentityRoot><LocatorWorkspace profile="team-leader" application={application}/></IdentityRoot>);
  await screen.findByRole('button', { name: /Test area.*Fixture group/ });
  await waitFor(() => expect(createSceneRenderer).toHaveBeenCalled());
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 250)); });
  for (const [, input] of (createSceneRenderer as jest.Mock).mock.calls) {
    expect(input.referenceUrl).toBeUndefined();
    expect(input.tiles?.every((tile: { referenceUrl?: string }) => !tile.referenceUrl)).toBe(true);
    expect(input.tiles?.[0].aspect).toBe(2);
  }
  expect(document.querySelector('img')).toBeNull();
  expect(gateway.search).not.toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: 'Create scene' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Synchronize imported reference scenes' })).toBeNull();
  expect(screen.queryByText(/Private source catalog/)).toBeNull();
});

function navigationFixture() {
  const fixture = harness(false);
  const other: Scene = { ...scene, id: 'scene-b', content: { ...content, name: 'Other area', group: 'Other group' } };
  (fixture.gateway.query as jest.Mock).mockResolvedValue({ scenes: [scene, other], total: 2 });
  return fixture;
}

test.each(['Back to overview', 'Fixture group', 'Plant overview'])('%s returns above the viewer with the original group and search intact', async action => {
  const { application, gateway } = navigationFixture();
  render(<IdentityRoot><LocatorWorkspace profile="team-leader" application={application}/></IdentityRoot>);
  await screen.findByRole('option', { name: 'Fixture group' });
  fireEvent.change(screen.getByLabelText('Source group'), { target: { value: 'Fixture group' } });
  fireEvent.change(screen.getByLabelText('Scene search'), { target: { value: 'Test' } });
  fireEvent.click(screen.getByRole('button', { name: /^Test area Fixture group/ }));
  const breadcrumb = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));
  await breadcrumb.findByRole('button', { name: 'Back to overview' });
  expect(breadcrumb.getByText('Test area')).toHaveAttribute('aria-current', 'page');
  fireEvent.click(breadcrumb.getByRole('button', { name: action }));
  expect(screen.getByLabelText('Source group')).toHaveValue('Fixture group');
  expect(screen.getByLabelText('Scene search')).toHaveValue('Test');
  expect(screen.queryByRole('button', { name: /^Other area Other group/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /^Test area Fixture group/ }));
  fireEvent.click(await breadcrumb.findByRole('button', { name: 'All scenes' }));
  expect(screen.getByLabelText('Source group')).toHaveValue('');
  expect(screen.getByLabelText('Scene search')).toHaveValue('');
  expect(screen.getByRole('button', { name: /^Other area Other group/ })).toBeVisible();
  expect(gateway.save).not.toHaveBeenCalled();
  await act(async () => {});
});

test('module heading returns from an asset placement to all scenes while Back retains asset search', async () => {
  const { application, gateway } = navigationFixture();
  render(<IdentityRoot><LocatorWorkspace profile="team-leader" application={application}/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Asset search' }));
  fireEvent.change(screen.getByLabelText('Registered asset code or name'), { target: { value: 'A' } });
  fireEvent.click(screen.getByLabelText('Unplaced assets only'));
  const placement = 'Test area / Source sensor A — provisional';
  fireEvent.click(await screen.findByRole('button', { name: placement }));
  fireEvent.click(await screen.findByRole('button', { name: 'Back to asset search' }));
  expect(screen.getByLabelText('Registered asset code or name')).toHaveValue('A');
  expect(screen.getByLabelText('Unplaced assets only')).toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: placement }));
  await screen.findByRole('button', { name: 'Back to asset search' });
  fireEvent.click(screen.getByRole('button', { name: 'Asset Locator' }));
  expect(screen.getByLabelText('Source group')).toHaveValue('');
  expect(screen.getByRole('button', { name: /^Other area Other group/ })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Asset search' }));
  expect(screen.getByLabelText('Registered asset code or name')).toHaveValue('');
  expect(screen.getByLabelText('Unplaced assets only')).not.toBeChecked();
  expect(gateway.save).not.toHaveBeenCalled();
  await act(async () => {});
});

test('sidebar home visit closes the scene and clears the previous group and search', async () => {
  const { application } = navigationFixture();
  const view = render(<IdentityRoot><LocatorWorkspace application={application} homeVisit={1}/></IdentityRoot>);
  await screen.findByRole('option', { name: 'Fixture group' });
  fireEvent.change(screen.getByLabelText('Source group'), { target: { value: 'Fixture group' } });
  fireEvent.change(screen.getByLabelText('Scene search'), { target: { value: 'Test' } });
  fireEvent.click(screen.getByRole('button', { name: /^Test area Fixture group/ }));
  await screen.findByRole('button', { name: 'Back to overview' });
  view.rerender(<IdentityRoot><LocatorWorkspace application={application} homeVisit={2}/></IdentityRoot>);
  await screen.findByRole('button', { name: /^Other area Other group/ });
  expect(screen.getByLabelText('Source group')).toHaveValue('');
  expect(screen.getByLabelText('Scene search')).toHaveValue('');
  expect(screen.queryByRole('button', { name: 'Back to overview' })).toBeNull();
  await act(async () => {});
});

test.each([false, true])('sidebar home rejects a late scene response after %s exact-asset entry', async exactAsset => {
  const { application, gateway } = navigationFixture();
  let finish!: (value: Awaited<ReturnType<Gateway['detail']>>) => void;
  (gateway.detail as jest.Mock).mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  const view = render(<IdentityRoot><LocatorWorkspace application={application} initialAssetId={exactAsset ? 'asset-a' : ''} homeVisit={1}/></IdentityRoot>);
  if (!exactAsset) fireEvent.click(await screen.findByRole('button', { name: /^Test area Fixture group/ }));
  await waitFor(() => expect(gateway.detail).toHaveBeenCalledWith('scene-a'));
  view.rerender(<IdentityRoot><LocatorWorkspace application={application} initialAssetId="" homeVisit={2}/></IdentityRoot>);
  await screen.findByRole('button', { name: /^Other area Other group/ });
  await act(async () => { finish({ scene, assets: [], problems: { items: [], coverage: [] } }); });
  expect(screen.getByRole('button', { name: /^Other area Other group/ })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Back to overview' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Source sensor A — sensor' })).toBeNull();
});

test('top return actions explicitly discard an unsaved model draft without saving', async () => {
  const { application, gateway } = harness();
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={application} initialSceneId="scene-a"/></IdentityRoot>);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit model' })); showAllTools();
  fireEvent.click(screen.getByRole('button', { name: 'Source sensor A — sensor' }));
  fireEvent.click(screen.getByRole('button', { name: 'Move right' }));
  const breadcrumb = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));
  expect(breadcrumb.getByRole('button', { name: 'All scenes (discard draft)' })).toBeVisible();
  fireEvent.click(breadcrumb.getByRole('button', { name: 'Back to overview (discard draft)' }));
  expect(screen.queryByText('Unsaved draft changes.')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /^Test area Fixture group/ }));
  expect(await screen.findByRole('button', { name: 'Back to overview' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Finish editing' })).toBeNull();
  expect(gateway.save).not.toHaveBeenCalled();
  await act(async () => {});
});
