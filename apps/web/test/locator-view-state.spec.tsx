import { PerspectiveCamera, Vector3 } from 'three';
import { panCamera, presetCamera, tiltCamera } from '../src/features/asset-locator/adapters/three/camera-motion';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IdentityRoot } from '../src/design/components';
import { setAppearance } from '../src/design/appearance';
import { setLanguage, t } from '../src/localization/i18n';
import { LocatorApplication, type Gateway } from '../src/features/asset-locator/application/locator';
import { LocatorWorkspace } from '../src/features/asset-locator/adapters/react/LocatorWorkspace';
import { SceneViewport } from '../src/features/asset-locator/adapters/react/SceneViewport';
import { PlantOverview } from '../src/features/asset-locator/adapters/react/PlantOverview';
import { createSceneRenderer, type CameraControls, type CameraState } from '../src/features/asset-locator/adapters/three/renderer';
import type { Component, Context, Reference, Scene } from '../src/features/asset-locator/domain/models';

jest.mock('../src/features/asset-locator/adapters/three/renderer', () => ({ createSceneRenderer: jest.fn() }));

type RendererInput = Parameters<typeof createSceneRenderer>[1];
interface FakeView {
  input: RendererInput;
  controls: CameraControls;
  move(state: CameraState, notify?: boolean): void;
}
const views: FakeView[] = [];
let unavailable = false;
const copy = (state: CameraState): CameraState => ({ position: [...state.position], target: [...state.target] });
const offset = (state: CameraState) => state.position.map((value, index) => value - state.target[index]);
const camera: CameraState = { position: [52, 71, 94], target: [12, 4, -8] };
const component: Component = { id: 'sensor-a', kind: 'sensor', label: 'Sensor A', x: .4, y: .5, elevation: null, rotation: 0, width: .02, depth: .02, height: .04, assetId: 'asset-a', verification: 'provisional', note: 'Synthetic placement.' };
const reference: Reference = { id: 'a'.repeat(64), name: 'Private source A', group: 'Fixture', sourcePath: 'private/area-a.png', sha256: 'a'.repeat(64), width: 2000, height: 1000, bytes: 100, importedAt: '2026-10-14T12:00:00Z', kind: 'schematic' };
const scene: Scene = { id: 'scene-a', revision: 1, authorId: 'actor', createdAt: '2026-10-14T12:00:00Z', updatedAt: '2026-10-14T12:00:00Z', content: { name: 'Area A', group: 'Fixture', locationId: 'area', referenceId: reference.id, description: 'Synthetic lifecycle fixture.', calibration: 'pending', surveyNote: '', components: [component, { ...component, id: 'sensor-b', label: 'Sensor B', x: .7 }] } };
const second: Scene = { ...scene, id: 'scene-b', content: { ...scene.content, name: 'Area B' } };
const problems = new Set<string>();

function fakeRenderer(_container: HTMLElement, input: RendererInput): CameraControls {
  if (unavailable) throw new Error('WebGL unavailable in lifecycle fixture.');
  let state = copy(input.cameraState ?? { position: [80, 95, 105], target: [0, 0, 0] });
  const move = (next: CameraState, notify = true) => {
    state = copy(next);
    if (notify) input.onCameraChange?.(copy(state));
  };
  const controls: CameraControls = {
    snapshot: jest.fn(() => copy(state)),
    reset: jest.fn(() => move({ position: [80, 95, 105], target: [0, 0, 0] })),
    top: jest.fn(() => controls.preset('top')),
    bottom: jest.fn(() => controls.preset('bottom')),
    preset: jest.fn(value => {
      const view = new PerspectiveCamera(), target = new Vector3().fromArray(state.target);
      view.position.fromArray(state.position); presetCamera(view, target, value);
      move({ position: view.position.toArray(), target: target.toArray() });
    }),
    zoom: jest.fn(factor => move({ position: state.position.map((value, index) => state.target[index] + (value - state.target[index]) * factor), target: state.target })),
    rotate: jest.fn(delta => {
      const distance = offset(state), cosine = Math.cos(delta), sine = Math.sin(delta);
      move({ position: [state.target[0] + distance[0] * cosine + distance[2] * sine, state.position[1], state.target[2] - distance[0] * sine + distance[2] * cosine], target: state.target });
    }),
    pan: jest.fn((horizontal, vertical) => {
      const view = new PerspectiveCamera(45), target = new Vector3().fromArray(state.target);
      view.position.fromArray(state.position); view.lookAt(target);
      panCamera(view, target, horizontal, vertical);
      move({ position: view.position.toArray(), target: target.toArray() });
    }),
    tilt: jest.fn(delta => {
      const view = new PerspectiveCamera(), target = new Vector3().fromArray(state.target);
      view.position.fromArray(state.position); tiltCamera(view, target, delta);
      move({ position: view.position.toArray(), target: target.toArray() });
    }),
    focus: jest.fn(id => {
      if (!input.scene.content.components.some(value => typeof id === 'string' ? value.id === id : id.includes(value.id))) return;
      move({ position: [30, 45, 60], target: [10, 0, 20] });
    }),
    select: jest.fn(ids => { if (typeof ids === 'string') input.selectedId = ids; else input.selectedIds = ids; }),
    dispose: jest.fn(),
  };
  views.push({ input, controls, move });
  return controls;
}
const latest = () => views.at(-1)!;
const focusCalls = () => views.flatMap(view => (view.controls.focus as jest.Mock).mock.calls.map(([id]) => id));
async function rendererReady(id: string, after = 0) {
  await waitFor(() => { expect(views.length).toBeGreaterThan(after); expect(latest().input.scene.id).toBe(id); });
  return latest();
}
beforeEach(() => {
  views.length = 0;
  unavailable = false;
  jest.clearAllMocks();
  setAppearance('light');
  jest.mocked(createSceneRenderer).mockImplementation(fakeRenderer);
});
afterEach(() => { cleanup(); setAppearance('light'); setLanguage('en'); });

test.each(['scene', 'overview'] as const)('%s waits for its renderer before accepting camera commands', async kind => {
  const props = { scene, selectedId: 'sensor-a', problemAssetIds: problems, onSelect: jest.fn() };
  const content = (active = true) => kind === 'scene'
    ? <SceneViewport {...props} active={active}/>
    : <PlantOverview scenes={[scene]} references={[reference]} onScene={jest.fn()} active={active}/>;
  const mounted = render(content());
  const preset = screen.getByRole('combobox', { name: 'View preset' });
  const zoom = screen.getByRole('button', { name: 'Zoom in' });
  expect(preset).toBeDisabled(); expect(zoom).toBeDisabled();
  const id = kind === 'scene' ? scene.id : 'uncalibrated-area-overview';
  await rendererReady(id);
  expect(preset).toBeEnabled(); expect(zoom).toBeEnabled();
  mounted.rerender(content(false));
  expect(preset).toBeDisabled(); expect(zoom).toBeDisabled();
  const count = views.length;
  mounted.rerender(content());
  expect(preset).toBeDisabled();
  await rendererReady(id, count);
  fireEvent.change(preset, { target: { value: 'isometric-front' } });
  expect(latest().controls.preset).toHaveBeenCalledWith('isometric-front');
  expect(preset).toHaveValue('isometric-front');
});

test('base redraw waits for the replacement renderer before bottom view and focus', async () => {
  render(<SceneViewport scene={scene} selectedId="sensor-a" problemAssetIds={problems} onSelect={jest.fn()}/>);
  await rendererReady(scene.id);
  const first = latest(), count = views.length;
  const base = screen.getByRole('checkbox', { name: 'Show base plane' });
  const preset = screen.getByRole('combobox', { name: 'View preset' });
  const focus = screen.getByRole('button', { name: 'Focus selected component' });
  fireEvent.click(base);
  expect(first.controls.dispose).toHaveBeenCalledTimes(1);
  expect(preset).toBeDisabled(); expect(focus).toBeDisabled(); expect(base).toBeDisabled();
  await rendererReady(scene.id, count);
  expect(base).toBeEnabled();
  fireEvent.change(preset, { target: { value: 'bottom' } });
  expect(latest().controls.preset).toHaveBeenCalledWith('bottom');
  expect(preset).toHaveValue('bottom'); expect(base).not.toBeChecked();
  fireEvent.click(focus);
  expect(latest().controls.focus).toHaveBeenCalledWith('sensor-a');
});

test('suspending a hidden scene disposes WebGL and restores its camera and selection on return', async () => {
  const props = { scene, selectedId: component.id, problemAssetIds: problems, onSelect: jest.fn() };
  const view = render(<SceneViewport {...props}/>);
  const first = await rendererReady(scene.id);
  act(() => first.move(camera));
  view.rerender(<SceneViewport {...props} active={false}/>);
  expect(first.controls.dispose).toHaveBeenCalledTimes(1);
  const count = views.length;
  view.rerender(<SceneViewport {...props} active={false}/>);
  expect(views).toHaveLength(count);
  view.rerender(<SceneViewport {...props}/>);
  await waitFor(() => expect(views).toHaveLength(count + 1));
  const restored = views.at(-1)!;
  expect(restored.controls.snapshot()).toEqual(camera);
  expect(restored.controls.select).toHaveBeenCalledWith(component.id);
});

test('component hover exposes exact source codes and both measures, and clears on navigation, Escape, context loss and scene changes', async () => {
  const heat = { metric: 'both' as const, values: new Map([[component.id, { frequency: 8, seconds: 90, codes: ['=EXACT-S1'] }]]),
    maximum: { frequency: 8, seconds: 90 }, total: { frequency: 8, seconds: 90 } };
  const props = { scene, selectedId: '', problemAssetIds: problems, onSelect: jest.fn() };
  const view = render(<SceneViewport {...props} heat={heat}/>);
  const first = await rendererReady(scene.id);
  act(() => first.input.onHover?.({ id: component.id, x: 20, y: 30 }));
  expect(screen.getByRole('tooltip')).toHaveTextContent('=EXACT-S1');
  expect(screen.getByRole('tooltip')).toHaveTextContent('Frequency: 8 · Alarm minutes: 1.5');
  act(() => first.move(camera));
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => first.input.onHover?.({ id: component.id, x: 20, y: 30 }));
  fireEvent.keyDown(screen.getByRole('region'), { key: 'Escape' });
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => first.input.onHover?.({ id: component.id, x: 20, y: 30 }));
  view.rerender(<SceneViewport {...props} scene={second} componentCodes={new Map([[component.id, ['REGISTERED-S1']]])}/>);
  const next = await rendererReady(second.id);
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => first.input.onHover?.({ id: component.id, x: 20, y: 30 }));
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => next.input.onHover?.({ id: component.id, x: 20, y: 30 }));
  expect(screen.getByRole('tooltip')).toHaveTextContent('REGISTERED-S1');
  expect(screen.getByRole('tooltip')).toHaveTextContent('Sensor A');
  act(() => next.input.onContextLost?.());
  expect(screen.queryByRole('tooltip')).toBeNull();
});

test('multiple highlights and additive picks preserve the camera; bottom view hides the base and survives redraws', async () => {
  const onSelect = jest.fn(), props = { scene, selectedId: '', problemAssetIds: problems, onSelect };
  const view = render(<SceneViewport {...props} selectedIds={['sensor-a']}/>), first = await rendererReady(scene.id);
  first.move(camera, false);
  view.rerender(<SceneViewport {...props} selectedIds={['sensor-a', 'sensor-b']}/>);
  expect(views).toHaveLength(1);
  expect(first.controls.select).toHaveBeenLastCalledWith(['sensor-a', 'sensor-b']);
  act(() => first.input.onSelect('sensor-b', true));
  expect(onSelect).toHaveBeenCalledWith('sensor-b', true);
  expect(first.controls.snapshot()).toEqual(camera);
  fireEvent.change(screen.getByRole('combobox', { name: 'View preset' }), { target: { value: 'bottom' } });
  await waitFor(() => expect(latest().input.showBase).toBe(false));
  expect(latest().controls.snapshot().position[1]).toBeLessThan(camera.target[1]);
  expect(latest().controls.snapshot().target).toEqual(camera.target);
  expect(screen.getByLabelText('Show base plane')).not.toBeChecked();
  const below = latest().controls.snapshot();
  view.rerender(<SceneViewport {...props} scene={{ ...scene, content: { ...scene.content, components: [component] } }} selectedIds={['sensor-a']}/>);
  await waitFor(() => expect(latest().input.scene.content.components).toHaveLength(1));
  expect(latest().controls.snapshot()).toEqual(below);
  expect(focusCalls()).toEqual([]);
  const beforeFocus = views.length;
  view.rerender(<SceneViewport {...props} selectedIds={['sensor-a', 'sensor-b']}/>);
  await rendererReady(scene.id, beforeFocus);
  fireEvent.click(screen.getByRole('button', { name: 'Focus selected components' }));
  expect(latest().controls.focus).toHaveBeenLastCalledWith(['sensor-a', 'sensor-b']);
});

test('transient chart previews reuse the renderer and camera, then restore the persistent selection', async () => {
  const props = { scene, selectedId: 'sensor-a', problemAssetIds: problems, onSelect: jest.fn() };
  const view = render(<SceneViewport {...props} />);
  const renderer = await rendererReady(scene.id), count = views.length;
  renderer.move(camera);
  const focusCount = jest.mocked(renderer.controls.focus).mock.calls.length;
  view.rerender(<SceneViewport {...props} previewId="sensor-b" />);
  expect(renderer.controls.select).toHaveBeenLastCalledWith('sensor-b');
  view.rerender(<SceneViewport {...props} previewId="" />);
  expect(renderer.controls.select).toHaveBeenLastCalledWith('sensor-a');
  expect(views).toHaveLength(count); expect(renderer.controls.snapshot()).toEqual(camera);
  expect(renderer.controls.focus).toHaveBeenCalledTimes(focusCount);
  expect(props.onSelect).not.toHaveBeenCalled();
});

test('camera icons and keyboard arrows pan and orbit without changing component geometry', async () => {
  render(<IdentityRoot><SceneViewport scene={scene} selectedId="sensor-a" problemAssetIds={problems} onSelect={jest.fn()}/></IdentityRoot>);
  const view = await rendererReady(scene.id);
  fireEvent.click(screen.getByRole('button', { name: 'Pan left' }));
  fireEvent.click(screen.getByRole('button', { name: 'Pan up' }));
  expect(view.controls.pan).toHaveBeenNthCalledWith(1, -1, 0);
  expect(view.controls.pan).toHaveBeenNthCalledWith(2, 0, 1);
  const canvas = screen.getByRole('region', { name: /3D schematic scene/ });
  fireEvent.keyDown(canvas, { key: 'ArrowRight' });
  fireEvent.keyDown(canvas, { key: 'ArrowDown', shiftKey: true });
  expect(view.controls.pan).toHaveBeenLastCalledWith(1, 0);
  expect(view.controls.tilt).toHaveBeenLastCalledWith(-.15);
  fireEvent.click(screen.getByRole('button', { name: 'Rotate left' }));
  expect(view.controls.rotate).toHaveBeenLastCalledWith(-.15);
  for (const group of ['Move view', 'Orbit view', 'Zoom view', 'View presets']) expect(screen.getByRole('group', { name: group })).toHaveTextContent(group);
  expect(view.input.scene.content.components).toEqual(scene.content.components);
});

test('preset selection preserves focused target and zoom; reset explicitly returns to the overall scene', async () => {
  render(<SceneViewport scene={scene} selectedId="sensor-a" problemAssetIds={problems} onSelect={jest.fn()}/>);
  await rendererReady(scene.id);
  fireEvent.click(screen.getByRole('button', { name: 'Focus selected component' }));
  fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
  const focused = latest().controls.snapshot(), radius = Math.hypot(...offset(focused));
  for (const value of ['top', 'isometric-front', 'isometric-front-right', 'front', 'right', 'isometric-back-left']) {
    fireEvent.change(screen.getByRole('combobox', { name: 'View preset' }), { target: { value } });
    expect(screen.getByRole('combobox', { name: 'View preset' })).toHaveValue(value);
    const next = latest().controls.snapshot();
    expect(next.target).toEqual(focused.target); expect(Math.hypot(...offset(next))).toBeCloseTo(radius);
  }
  expect(focusCalls()).toEqual(['sensor-a']);
  fireEvent.click(screen.getByRole('button', { name: 'Reset view' }));
  expect(latest().controls.snapshot()).toEqual({ position: [80, 95, 105], target: [0, 0, 0] });
  expect(screen.getByRole('combobox', { name: 'View preset' })).toHaveValue('');
});

test.each(['scene', 'overview'] as const)('%s retains its selected preset on redraw and clears it after pointer or zoom movement', async kind => {
  const props = { scene, selectedId: '', problemAssetIds: problems, onSelect: jest.fn() };
  const content = () => kind === 'scene' ? <SceneViewport {...props}/> : <PlantOverview scenes={[scene]} references={[reference]} onScene={jest.fn()}/>;
  const mounted = render(content());
  await rendererReady(kind === 'scene' ? scene.id : 'uncalibrated-area-overview');
  const select = screen.getByRole('combobox', { name: 'View preset' });
  const choose = () => fireEvent.change(select, { target: { value: 'isometric-front' } });
  choose();
  expect(select).toHaveValue('isometric-front');
  act(() => latest().move(latest().controls.snapshot()));
  const count = views.length;
  mounted.rerender(content());
  if (kind === 'overview') await rendererReady('uncalibrated-area-overview', count);
  expect(select).toHaveValue('isometric-front');
  act(() => latest().move(camera));
  expect(select).toHaveValue('');
  choose();
  fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
  expect(select).toHaveValue('');
  choose();
  expect(select).toHaveValue('isometric-front');
});

test.each(['Pan left', 'Rotate left', 'Rotate up', 'Zoom out', 'Reset view', 'Focus selected component'])(
  '%s clears the chosen preset when it changes the camera', async name => {
    render(<SceneViewport scene={scene} selectedId="sensor-a" problemAssetIds={problems} onSelect={jest.fn()}/>);
    await rendererReady(scene.id);
    const select = screen.getByRole('combobox', { name: 'View preset' });
    fireEvent.change(select, { target: { value: 'isometric-front' } });
    fireEvent.click(screen.getByRole('button', { name }));
    expect(select).toHaveValue('');
  });

test('German front preset label remains selected until keyboard navigation changes the camera', async () => {
  setLanguage('de');
  render(<SceneViewport scene={scene} selectedId="sensor-a" problemAssetIds={problems} onSelect={jest.fn()}/>);
  await rendererReady(scene.id);
  const select = screen.getByRole('combobox', { name: t('View preset') });
  fireEvent.change(select, { target: { value: 'isometric-front' } });
  expect(screen.getByRole('option', { name: 'Isometrisch vorne' })).toHaveProperty('selected', true);
  const canvas = screen.getByRole('region', { name: /3D/ });
  fireEvent.keyDown(canvas, { key: 'ArrowLeft', shiftKey: true });
  expect(screen.getByRole('option', { name: 'Ansicht wählen' })).toHaveProperty('selected', true);
  fireEvent.keyDown(canvas, { key: 't' });
  expect(select).toHaveValue('top');
  fireEvent.click(screen.getByRole('button', { name: t('Focus selected component') }));
  expect(select).toHaveValue('');
});

test('ordinary selection and same-scene revision redraw preserve the entire off-center camera without implicit focus', async () => {
  const onSelect = jest.fn();
  const props = { scene, reference, selectedId: '', problemAssetIds: problems, onSelect };
  const view = render(<SceneViewport {...props}/>);
  const first = await rendererReady(scene.id);
  first.move(camera, false);
  view.rerender(<SceneViewport {...props} selectedId="sensor-a"/>);
  await waitFor(() => expect(first.controls.select).toHaveBeenLastCalledWith('sensor-a'));
  expect(views).toHaveLength(1);
  await waitFor(() => expect(latest().controls.snapshot()).toEqual(camera));
  expect(focusCalls()).toEqual([]);
  expect(views.every(value => !(value.controls.reset as jest.Mock).mock.calls.length)).toBe(true);
  latest().move(camera, false);
  view.rerender(<SceneViewport {...props} scene={{ ...scene, revision: 2, content: { ...scene.content, description: 'A new attributed revision.' } }} selectedId="sensor-b"/>);
  await waitFor(() => expect(latest().input.scene.revision).toBe(2));
  await waitFor(() => expect(latest().controls.snapshot()).toEqual(camera));
  expect(focusCalls()).toEqual([]);
  expect(views.filter(value => value !== latest()).every(value => (value.controls.dispose as jest.Mock).mock.calls.length === 1)).toBe(true);
});

test('camera changes reach the parent and late callbacks from a disposed or unmounted renderer are ignored', async () => {
  const onCameraChange = jest.fn(), props = { scene, reference, selectedId: '', problemAssetIds: problems, onSelect: jest.fn(), onCameraChange };
  const view = render(<SceneViewport {...props}/>), first = await rendererReady(scene.id);
  act(() => first.move(camera));
  expect(onCameraChange).toHaveBeenLastCalledWith(camera);
  const count = views.length;
  view.rerender(<SceneViewport {...props} problemAssetIds={new Set(['asset-a'])}/>);
  await rendererReady(scene.id, count);
  expect(first.controls.dispose).toHaveBeenCalledTimes(1);
  expect(latest().controls.snapshot()).toEqual(camera);
  onCameraChange.mockClear();
  act(() => first.move({ position: [999, 999, 999], target: [1, 2, 3] }));
  expect(onCameraChange).not.toHaveBeenCalled();
  const last = latest();
  view.unmount();
  onCameraChange.mockClear();
  act(() => last.move({ position: [888, 888, 888], target: [0, 0, 0] }));
  expect(onCameraChange).not.toHaveBeenCalled();
  expect(last.controls.dispose).toHaveBeenCalledTimes(1);
});

test('a reused viewport recenters a different area while preserving the latest orbit offset and zoom', async () => {
  const props = { scene, reference, selectedId: '', problemAssetIds: problems, onSelect: jest.fn(), cameraState: camera };
  const view = render(<SceneViewport {...props}/>), first = await rendererReady(scene.id);
  expect(first.controls.snapshot()).toEqual(camera);
  const moved: CameraState = { position: [-25, 40, 70], target: [5, 3, -10] };
  act(() => first.move(moved));
  const count = views.length;
  view.rerender(<SceneViewport {...props} scene={second}/>);
  await rendererReady(second.id, count);
  expect(latest().controls.snapshot().target).toEqual([0, 0, 0]);
  expect(offset(latest().controls.snapshot())).toEqual(offset(moved));
  expect(focusCalls()).toEqual([]);
  expect(views.every(value => !(value.controls.reset as jest.Mock).mock.calls.length)).toBe(true);
});

test('only an explicit focus visit or the focus control centers a selected component', async () => {
  const props = { scene, selectedId: 'sensor-a', problemAssetIds: problems, onSelect: jest.fn() };
  const view = render(<SceneViewport {...props}/>);
  await rendererReady(scene.id);
  expect(focusCalls()).toEqual([]);
  view.rerender(<SceneViewport {...props} focusRequest={{ componentId: 'sensor-a', visit: 1 }}/>);
  await waitFor(() => expect(focusCalls()).toEqual(['sensor-a']));
  view.rerender(<SceneViewport {...props} selectedId="sensor-b" focusRequest={{ componentId: 'sensor-a', visit: 1 }}/>);
  await waitFor(() => expect(latest().input.selectedId).toBe('sensor-b'));
  expect(focusCalls()).toEqual(['sensor-a']);
  view.rerender(<SceneViewport {...props} scene={{ ...scene, revision: 2 }} focusRequest={{ componentId: 'sensor-a', visit: 1 }}/>);
  await waitFor(() => expect(latest().input.scene.revision).toBe(2));
  expect(focusCalls()).toEqual(['sensor-a']);
  view.rerender(<SceneViewport {...props} focusRequest={{ componentId: 'sensor-a', visit: 2 }}/>);
  await waitFor(() => expect(focusCalls()).toEqual(['sensor-a', 'sensor-a']));
  fireEvent.click(screen.getByRole('button', { name: 'Focus selected component' }));
  expect(focusCalls()).toEqual(['sensor-a', 'sensor-a', 'sensor-a']);
});

test('reference metadata sets aspect without supplying an image until the explicit guide flag is enabled', async () => {
  const props = { scene, reference, selectedId: '', problemAssetIds: problems, onSelect: jest.fn() };
  const view = render(<SceneViewport {...props}/>);
  await rendererReady(scene.id);
  expect(latest().input).toMatchObject({ aspect: 2, referenceUrl: undefined });
  expect(view.container.querySelector('img')).toBeNull();
  const count = views.length;
  view.rerender(<SceneViewport {...props} showGuide/>);
  await rendererReady(scene.id, count);
  expect(latest().input.referenceUrl).toContain(reference.id);
  view.rerender(<SceneViewport {...props} showGuide={false}/>);
  await waitFor(() => expect(latest().input.referenceUrl).toBeUndefined());
});

test('no-WebGL fallback never requests a normal reference image and remains usable when the guide is explicitly shown', async () => {
  unavailable = true;
  const props = { scene, reference, selectedId: 'sensor-a', problemAssetIds: problems, onSelect: jest.fn() };
  const view = render(<SceneViewport {...props}/>);
  await screen.findByText(/3D rendering is unavailable/);
  expect(view.container.querySelector('img')).toBeNull();
  expect(screen.queryByRole('combobox', { name: 'View preset' })).toBeNull();
  view.rerender(<SceneViewport {...props} showGuide/>);
  const image = await screen.findByRole('img', { name: /Private source schematic/ });
  expect(image.getAttribute('src')).toContain(reference.id);
  view.rerender(<SceneViewport {...props} showGuide={false}/>);
  await waitFor(() => expect(view.container.querySelector('img')).toBeNull());
});

test('geometry-only overview retains its off-center camera across filtering and appearance redraws', async () => {
  const onCameraChange = jest.fn(), props = { scenes: [scene, second], references: [reference], onScene: jest.fn(), onCameraChange };
  const view = render(<PlantOverview {...props}/>), first = await rendererReady('uncalibrated-area-overview');
  expect(first.input.tiles?.map(tile => tile.referenceUrl)).toEqual([undefined, undefined]);
  expect(first.input.tiles?.map(tile => tile.aspect)).toEqual([2, 2]);
  act(() => first.move(camera));
  expect(onCameraChange).toHaveBeenLastCalledWith(camera);
  let count = views.length;
  view.rerender(<PlantOverview {...props} scenes={[second]}/>);
  await rendererReady('uncalibrated-area-overview', count);
  expect(latest().controls.snapshot()).toEqual(camera);
  expect(latest().input.tiles?.every(tile => !tile.referenceUrl)).toBe(true);
  count = views.length;
  act(() => setAppearance('dark'));
  await rendererReady('uncalibrated-area-overview', count);
  expect(latest().controls.snapshot()).toEqual(camera);
  expect(focusCalls()).toEqual([]);
  expect(views.every(value => !(value.controls.reset as jest.Mock).mock.calls.length)).toBe(true);
});

test('overview hover shows the configured area name without selecting or recreating the renderer', async () => {
  const onScene = jest.fn();
  render(<PlantOverview scenes={[scene, second]} references={[reference]} onScene={onScene}/>);
  const overview = await rendererReady('uncalibrated-area-overview');
  expect(overview.input.onHover).toEqual(expect.any(Function));
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => overview.input.onHover?.({ id: scene.id, x: 100, y: 80 }));
  expect(screen.getByRole('tooltip').textContent).toBe(scene.content.name);
  act(() => overview.input.onHover?.({ id: second.id, x: 180, y: 80 }));
  expect(screen.getByRole('tooltip').textContent).toBe(second.content.name);
  expect(views).toHaveLength(1);
  expect(onScene).not.toHaveBeenCalled();
  expect(overview.controls.focus).not.toHaveBeenCalled();
  expect(overview.controls.select).not.toHaveBeenCalled();
  act(() => overview.input.onHover?.(null));
  expect(screen.queryByRole('tooltip')).toBeNull();
});

test('overview clears hover on camera and overview replacement while ignoring callbacks from old renderers', async () => {
  const props = { scenes: [scene, second], references: [reference], onScene: jest.fn() };
  const view = render(<PlantOverview {...props}/>), first = await rendererReady('uncalibrated-area-overview');
  act(() => first.input.onHover?.({ id: scene.id, x: 100, y: 80 }));
  expect(screen.getByRole('tooltip').textContent).toBe(scene.content.name);
  act(() => first.move(camera));
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => first.input.onHover?.({ id: scene.id, x: 100, y: 80 }));
  expect(screen.getByRole('tooltip').textContent).toBe(scene.content.name);
  let count = views.length;
  view.rerender(<PlantOverview {...props} scenes={[second]}/>);
  const filtered = await rendererReady('uncalibrated-area-overview', count);
  expect(first.controls.dispose).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => first.input.onHover?.({ id: scene.id, x: 100, y: 80 }));
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => filtered.input.onHover?.({ id: second.id, x: 180, y: 80 }));
  expect(screen.getByRole('tooltip').textContent).toBe(second.content.name);
  act(() => first.input.onHover?.(null));
  expect(screen.getByRole('tooltip').textContent).toBe(second.content.name);
  count = views.length;
  act(() => setAppearance('dark'));
  const dark = await rendererReady('uncalibrated-area-overview', count);
  expect(filtered.controls.dispose).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => filtered.input.onHover?.({ id: second.id, x: 180, y: 80 }));
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => dark.input.onHover?.({ id: second.id, x: 180, y: 80 }));
  expect(screen.getByRole('tooltip').textContent).toBe(second.content.name);
  view.unmount();
  act(() => dark.input.onHover?.({ id: second.id, x: 180, y: 80 }));
  expect(screen.queryByRole('tooltip')).toBeNull();
  expect(props.onScene).not.toHaveBeenCalled();
});

function application() {
  const context: Context = { canManage: false, references: [], referenceDimensions: [{ id: reference.id, width: reference.width, height: reference.height }], locations: [{ id: 'area', label: 'Area', parentId: '' }], componentCatalog: [], coordinateSystem: 'Image-local normalized', globalCalibration: 'pending' };
  const gateway: Gateway = {
    context: jest.fn(async () => context), query: jest.fn(async () => ({ scenes: [scene, second], total: 2 })),
    detail: jest.fn(async id => ({ scene: id === second.id ? second : scene, assets: [], problems: { items: [], coverage: [] } })),
    search: jest.fn(async () => ({ results: [], total: 0, limit: 200, problems: { items: [], coverage: [] } })),
    save: jest.fn(), history: jest.fn(async () => ({ revisions: [], nextBefore: 0 })), bootstrap: jest.fn(),
    classification: jest.fn(), locate: jest.fn(), modelPreview: jest.fn(async () => ({ models: [] })), applyModel: jest.fn(),
  };
  return { gateway, app: new LocatorApplication(gateway, () => 'synthetic-component') };
}

test('saving while editing preserves hidden families, multi-selection, guide, open tools and camera, including hide-all', async () => {
  const fixture = application(), context = await fixture.gateway.context();
  jest.mocked(fixture.gateway.context).mockResolvedValue({ ...context, canManage: true,
    componentCatalog: (['sensor', 'motor'] as const).map(kind => ({ kind, width: .02, depth: .02, height: .04 })) });
  let current: Scene = { ...scene, content: { ...scene.content, components: [...scene.content.components, { ...component, id: 'motor', kind: 'motor', label: 'Motor' }] } };
  jest.mocked(fixture.gateway.detail).mockImplementation(async id => ({ scene: id === second.id ? second : current, assets: [], problems: { items: [], coverage: [] } }));
  jest.mocked(fixture.gateway.save).mockImplementation(async input => { current = { ...current, revision: current.revision + 1, content: input.content }; return current; });
  render(<IdentityRoot><LocatorWorkspace profile="administrator" application={fixture.app} initialSceneId={scene.id}/></IdentityRoot>);
  await rendererReady(scene.id);
  fireEvent.click(screen.getByRole('button', { name: 'Edit model' }));
  fireEvent.change(screen.getByRole('combobox', { name: 'Tool focus' }), { target: { value: 'all' } });
  fireEvent.click(screen.getByRole('button', { name: 'Show only family: Sensors' }));
  fireEvent.click(screen.getByRole('button', { name: 'Select all visible' }));
  fireEvent.click(screen.getByRole('button', { name: 'Move lower' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Show guide image' }));
  await waitFor(() => expect(latest().input.showBase).toBe(true));
  act(() => latest().move(camera));
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Retain filtered editing context' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  await waitFor(() => expect(latest().input.scene.revision).toBe(2));
  expect(screen.getByRole('checkbox', { name: 'Motors (1)' })).not.toBeChecked();
  expect(screen.getByText(/Visible components: 2 \/ 3/)).toHaveTextContent('Selected components: 2');
  expect(latest().input.selectedIds).toEqual(['sensor-a', 'sensor-b']);
  expect(screen.getByRole('checkbox', { name: 'Show guide image' })).not.toBeChecked();
  expect(screen.getByRole('combobox', { name: 'Tool focus' })).toHaveValue('all');
  expect(latest().controls.snapshot()).toEqual(camera);
  fireEvent.click(screen.getByRole('button', { name: 'Move lower' }));
  fireEvent.click(screen.getByRole('button', { name: 'Hide all types' }));
  fireEvent.change(screen.getByLabelText('Revision note'), { target: { value: 'Retain an empty filter selection' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save scene revision' }));
  await waitFor(() => expect(latest().input.scene.revision).toBe(3));
  expect(latest().input.scene.content.components).toHaveLength(0);
  expect(latest().input.selectedIds).toEqual([]);
  expect(latest().controls.snapshot()).toEqual(camera);
  expect(fixture.gateway.save).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole('button', { name: 'Finish editing' }));
  fireEvent.click(screen.getByRole('button', { name: 'Back to overview' }));
  await rendererReady('uncalibrated-area-overview');
  act(() => latest().input.onSelect(second.id));
  await rendererReady(second.id);
  fireEvent.click(screen.getByRole('button', { name: 'Edit model' }));
  fireEvent.change(screen.getByRole('combobox', { name: 'Tool focus' }), { target: { value: 'filters' } });
  expect(screen.getByRole('checkbox', { name: 'Sensors (2)' })).toBeChecked();
  expect(latest().input.scene.content.components).toHaveLength(2);
});
test('actual workspace carries top/zoom and latest orbit offset across overview and area contexts without restoring an older area pose', async () => {
  const fixture = application();
  render(<IdentityRoot><LocatorWorkspace application={fixture.app} readOnly/></IdentityRoot>);
  let overview = await rendererReady('uncalibrated-area-overview');
  fireEvent.change(screen.getByRole('combobox', { name: 'View preset' }), { target: { value: 'top' } });
  fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
  const top = overview.controls.snapshot(), count = views.length;
  act(() => overview.input.onSelect(scene.id));
  let area = await rendererReady(scene.id, count);
  expect(area.controls.snapshot().target).toEqual([0, 0, 0]);
  expect(offset(area.controls.snapshot())).toEqual(offset(top));
  expect(focusCalls()).toEqual([]);
  act(() => area.move(camera));
  fireEvent.click(screen.getByRole('button', { name: 'Sensor B — sensor' }));
  await waitFor(() => expect(latest().input.selectedId).toBe('sensor-b'));
  await waitFor(() => expect(latest().controls.snapshot()).toEqual(camera));
  expect(focusCalls()).toEqual([]);
  const beforeHome = views.length;
  fireEvent.click(screen.getByRole('button', { name: 'Back to overview' }));
  overview = await rendererReady('uncalibrated-area-overview', beforeHome);
  expect(overview.controls.snapshot().target).toEqual([0, 0, 0]);
  expect(offset(overview.controls.snapshot())).toEqual(offset(camera));
  fireEvent.change(screen.getByRole('combobox', { name: 'View preset' }), { target: { value: 'top' } });
  const newTop = overview.controls.snapshot(), beforeArea = views.length;
  act(() => overview.input.onSelect(second.id));
  area = await rendererReady(second.id, beforeArea);
  expect(offset(area.controls.snapshot())).toEqual(offset(newTop));
  expect(area.controls.snapshot().target).toEqual([0, 0, 0]);
  expect(focusCalls()).toEqual([]);
  expect(fixture.gateway.save).not.toHaveBeenCalled();
  expect(fixture.gateway.search).not.toHaveBeenCalled();
});
