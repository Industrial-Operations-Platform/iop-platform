import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { AssetLinkPicker } from '../src/features/asset-locator/adapters/react/AssetLinkPicker';
import { IdentityRoot } from '../src/design/components';
import type { Asset, SearchResults } from '../src/features/asset-locator/domain/models';

const selected: Asset = { id: 'retained', code: 'OLD', name: 'Retained equipment', locationId: 'area', status: 'unverified' };
const asset = (index: number): Asset => ({ ...selected, id: `asset-${index}`, code: index < 2 ? 'DUPLICATE' : `CODE-${index}`, name: `Equipment ${index}` });
const page = (assets: Asset[]): SearchResults => ({ results: assets.map(asset => ({ asset, placements: [] })), total: assets.length, limit: 200, problems: { items: [], coverage: [] } });
const deferred = <T = SearchResults,>() => { let resolve!: (value: T) => void, reject!: (reason: Error) => void; const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
test('codes assigned only in the unsaved draft cannot be registered for another component', async () => {
  const register = jest.fn(async () => asset(7));
  render(<AssetLinkPicker application={{ search: async () => page([]) }} value="" change={jest.fn()} assignedCodes={['NEW']}
    registration={{ register, newKey: () => 'key' }} reportedEquipment={async () => []}/>);
  fireEvent.change(screen.getByRole('combobox', { name: 'Registered asset link' }), { target: { value: 'NEW' } }); await tick();
  expect(screen.queryByRole('button', { name: 'Register and link asset' })).toBeNull(); expect(register).not.toHaveBeenCalled();
});
const tick = async (milliseconds = 200) => { await act(async () => { jest.advanceTimersByTime(milliseconds); }); };
function setup(search = jest.fn(async (_query: string) => page([])), registration?: Parameters<typeof AssetLinkPicker>[0]['registration']) {
  const change = jest.fn(), application = { search };
  const view = render(<IdentityRoot><AssetLinkPicker application={application} value={selected.id} asset={selected} change={change} registration={registration}/></IdentityRoot>);
  const input = screen.getByRole('combobox', { name: 'Registered asset link' });
  act(() => input.focus());
  return { search, change, input, ...view };
}
beforeEach(() => {
  jest.useFakeTimers();
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });

test('typing is debounced and bounded, distinct registered IDs are chosen by keyboard without guessing from text', async () => {
  const matches = Array.from({ length: 12 }, (_, index) => asset(index));
  const { search, change, input } = setup(jest.fn(async (_query: string) => page(matches)));
  fireEvent.change(input, { target: { value: 'DU' } }); await tick(100);
  fireEvent.change(input, { target: { value: 'DUP' } }); await tick(199);
  expect(search).not.toHaveBeenCalled(); expect(change).not.toHaveBeenCalled();
  await tick(1);
  expect(search).toHaveBeenCalledTimes(1); expect(search).toHaveBeenCalledWith('DUP');
  expect(screen.getAllByRole('option')).toHaveLength(8);
  expect(screen.getByRole('status')).toHaveTextContent('Showing the first 8 suggestions');
  expect(screen.getByText('Linked asset: OLD — Retained equipment')).toBeInTheDocument();
  fireEvent.keyDown(input, { key: 'Home' }); expect(input).not.toHaveAttribute('aria-activedescendant');
  fireEvent.keyDown(input, { key: 'ArrowDown' }); fireEvent.keyDown(input, { key: 'ArrowDown' });
  expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'DUPLICATE — Equipment 1' }).id);
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(change).toHaveBeenCalledWith(matches[1]);
  expect(input).toHaveFocus(); expect(input).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('listbox')).toBeNull();
});

test('stale, rejected and dismissed requests cannot replace current suggestions or mutate the existing link', async () => {
  const old = deferred(), latest = deferred(), failed = deferred(), dismissed = deferred();
  const search = jest.fn().mockReturnValueOnce(old.promise).mockReturnValueOnce(latest.promise).mockReturnValueOnce(failed.promise).mockReturnValueOnce(dismissed.promise);
  const { change, input } = setup(search);
  fireEvent.change(input, { target: { value: 'old' } }); await tick();
  fireEvent.change(input, { target: { value: 'new' } }); await tick();
  await act(async () => latest.resolve(page([asset(2)])));
  await act(async () => old.resolve(page([asset(3)])));
  expect(screen.getByRole('option', { name: 'CODE-2 — Equipment 2' })).toBeInTheDocument();
  expect(screen.queryByRole('option', { name: 'CODE-3 — Equipment 3' })).toBeNull();
  fireEvent.change(input, { target: { value: 'failure' } }); await tick();
  expect(screen.queryByRole('option')).toBeNull();
  await act(async () => failed.reject(new Error('Private upstream failure')));
  expect(screen.getByRole('alert')).toHaveTextContent('Registered asset suggestions could not be loaded');
  expect(screen.queryByText('Private upstream failure')).toBeNull();
  fireEvent.change(input, { target: { value: 'dismiss' } }); await tick();
  fireEvent.keyDown(input, { key: 'Escape' });
  await act(async () => dismissed.resolve(page([asset(4)])));
  expect(screen.queryByRole('listbox')).toBeNull(); expect(change).not.toHaveBeenCalled();
  expect(screen.getByText('Linked asset: OLD — Retained equipment')).toBeInTheDocument();
});

test('empty queries retain the link, pointer selection uses returned alias matches, and unlinking is explicit', async () => {
  const search = jest.fn(async (query: string) => page(query === 'source-alias' ? [asset(6)] : []));
  const { change, input } = setup(search);
  fireEvent.change(input, { target: { value: 'unknown' } }); await tick();
  expect(screen.getByRole('status')).toHaveTextContent('No registered assets match');
  fireEvent.keyDown(input, { key: 'Enter' }); expect(change).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: 'source-alias' } }); await tick();
  fireEvent.click(screen.getByRole('option', { name: 'CODE-6 — Equipment 6' }));
  expect(change).toHaveBeenLastCalledWith(asset(6));
  change.mockClear();
  fireEvent.change(input, { target: { value: '' } }); await tick(); expect(change).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Unlink asset' }));
  expect(change).toHaveBeenCalledWith(null);
});

test('missing-code registration requires a completed empty search and explicit confirmation; cancellation keeps the current link', async () => {
  const register = jest.fn(async () => asset(7)), newKey = jest.fn(() => 'registration-key');
  const { input, change } = setup(undefined, { register, newKey });
  await tick();
  expect(screen.queryByRole('button', { name: 'Register and link asset' })).toBeNull();
  fireEvent.change(input, { target: { value: '  =P74+74.33.05-B417.4  ' } });
  expect(screen.queryByRole('button', { name: 'Register and link asset' })).toBeNull();
  await tick();
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(register).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Register and link asset' }));
  expect(screen.getByRole('dialog')).toHaveTextContent('=P74+74.33.05-B417.4');
  expect(screen.getByRole('dialog')).toHaveTextContent('Confirmation updates only this draft');
  expect(register).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(change).not.toHaveBeenCalled(); expect(register).not.toHaveBeenCalled();
  expect(screen.getByText('Linked asset: OLD — Retained equipment')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Register and link asset' }));
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Confirm registration' })));
  expect(register).toHaveBeenCalledWith('=P74+74.33.05-B417.4', 'registration-key');
  expect(newKey).toHaveBeenCalledTimes(1);
  expect(change).toHaveBeenCalledWith(asset(7));
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('failed or matching lookups never offer registration and readers have no creation control', async () => {
  const register = jest.fn(async () => asset(7));
  const search = jest.fn(async (query: string) => { if (query === 'failed') throw new Error('offline'); return page([asset(2)]); });
  const view = setup(search, { register, newKey: () => 'key' });
  fireEvent.change(view.input, { target: { value: 'CODE' } }); await tick();
  expect(screen.queryByRole('button', { name: 'Register and link asset' })).toBeNull();
  fireEvent.change(view.input, { target: { value: 'failed' } }); await tick();
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Register and link asset' })).toBeNull();
  view.unmount();
  const reader = setup();
  fireEvent.change(reader.input, { target: { value: 'MISSING' } }); await tick();
  expect(screen.getByRole('status')).toHaveTextContent('No registered assets match');
  expect(screen.queryByRole('button', { name: 'Register and link asset' })).toBeNull();
  expect(register).not.toHaveBeenCalled();
});

test('registration failures preserve the link and retries reuse the same request while duplicate submits are blocked', async () => {
  const pending = deferred<Asset>();
  const register = jest.fn().mockRejectedValueOnce(new Error('This code is already registered or this asset changed. Search the directory or reload before saving.'))
    .mockReturnValueOnce(pending.promise);
  const { input, change } = setup(undefined, { register, newKey: () => 'stable-key' });
  fireEvent.change(input, { target: { value: 'MISSING' } }); await tick();
  fireEvent.click(screen.getByRole('button', { name: 'Register and link asset' }));
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Confirm registration' })));
  expect(within(screen.getByRole('dialog')).getByRole('alert')).toHaveTextContent('This code is already registered');
  expect(change).not.toHaveBeenCalled();
  const confirm = screen.getByRole('button', { name: 'Confirm registration' });
  fireEvent.click(confirm); fireEvent.click(confirm);
  expect(register).toHaveBeenCalledTimes(2);
  expect(register.mock.calls).toEqual([['MISSING', 'stable-key'], ['MISSING', 'stable-key']]);
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Registering asset…' })).toBeDisabled();
  await act(async () => pending.resolve(asset(9)));
  expect(change).toHaveBeenCalledTimes(1); expect(change).toHaveBeenCalledWith(asset(9));
});

test('a registration that finishes after component unmount cannot change a different component link', async () => {
  let resolve!: (value: Asset) => void;
  const register = jest.fn(() => new Promise<Asset>(yes => { resolve = yes; }));
  const { input, change, unmount } = setup(undefined, { register, newKey: () => 'key' });
  fireEvent.change(input, { target: { value: 'MISSING' } }); await tick();
  fireEvent.click(screen.getByRole('button', { name: 'Register and link asset' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm registration' }));
  unmount(); await act(async () => resolve(asset(9)));
  expect(change).not.toHaveBeenCalled();
});

test('partial source search offers an explicit exact code and confirmation preserves its analytical context', async () => {
  const source = { namespace: 'analytics' as const, sourceId: 'hitliste', code: '=P74+74.36.04-B502.4', sector: 'Hall', area: 'Area', departmentId: 'hall', areaId: 'area' };
  const reportedEquipment = jest.fn(async () => [source]), register = jest.fn(async () => asset(7)), change = jest.fn();
  render(<AssetLinkPicker application={{ search: async () => page([]) }} value={selected.id} asset={selected} change={change}
    reportedEquipment={reportedEquipment} registration={{ register, newKey: () => 'source-key' }}/>);
  const input = screen.getByRole('combobox', { name: 'Registered asset link' });
  fireEvent.change(input, { target: { value: '=P74+74.36.04-B' } }); await tick();
  expect(reportedEquipment).toHaveBeenCalledWith('=P74+74.36.04-B');
  expect(screen.queryByRole('button', { name: 'Register and link asset' })).toBeNull();
  fireEvent.keyDown(input, { key: 'ArrowDown' }); fireEvent.keyDown(input, { key: 'Enter' });
  expect(screen.getByRole('dialog')).toHaveTextContent('hitliste · Hall / Area');
  expect(register).not.toHaveBeenCalled(); expect(change).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  fireEvent.click(screen.getByRole('option', { name: source.code + ' — Hall / Area' }));
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Confirm registration' })));
  expect(register).toHaveBeenCalledWith(source.code, 'source-key', source, undefined);
  expect(change).toHaveBeenCalledWith(asset(7));
});

test('already assigned codes cannot be chosen or registered again and source failures cannot offer manual creation', async () => {
  const linked = asset(7), register = jest.fn(async () => linked), reportedEquipment = jest.fn(async () => [{ namespace: 'analytics' as const,
    sourceId: 'hitliste', code: linked.code, sector: 'Hall', area: 'Area', departmentId: '', areaId: '' }]);
  render(<AssetLinkPicker application={{ search: async () => page([linked]) }} value="" change={jest.fn()} assignedIds={[linked.id]}
    reportedEquipment={reportedEquipment} registration={{ register, newKey: () => 'source-key' }}/>);
  const input = screen.getByRole('combobox', { name: 'Registered asset link' });
  fireEvent.change(input, { target: { value: linked.code } }); await tick();
  expect(screen.queryByRole('option')).toBeNull(); expect(screen.queryByRole('button', { name: 'Register and link asset' })).toBeNull();
  reportedEquipment.mockRejectedValueOnce(new Error('Source unavailable'));
  fireEvent.change(input, { target: { value: 'another' } }); await tick();
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Register and link asset' })).toBeNull(); expect(register).not.toHaveBeenCalled();
});
