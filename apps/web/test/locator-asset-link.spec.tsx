import { act, fireEvent, render, screen } from '@testing-library/react';
import { AssetLinkPicker } from '../src/features/asset-locator/adapters/react/AssetLinkPicker';
import { IdentityRoot } from '../src/design/components';
import type { Asset, SearchResults } from '../src/features/asset-locator/domain/models';

const selected: Asset = { id: 'retained', code: 'OLD', name: 'Retained equipment', locationId: 'area', status: 'unverified' };
const asset = (index: number): Asset => ({ ...selected, id: `asset-${index}`, code: index < 2 ? 'DUPLICATE' : `CODE-${index}`, name: `Equipment ${index}` });
const page = (assets: Asset[]): SearchResults => ({ results: assets.map(asset => ({ asset, placements: [] })), total: assets.length, limit: 200, problems: { items: [], coverage: [] } });
const deferred = () => { let resolve!: (value: SearchResults) => void, reject!: (reason: Error) => void; const promise = new Promise<SearchResults>((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const tick = async (milliseconds = 200) => { await act(async () => { jest.advanceTimersByTime(milliseconds); }); };
function setup(search = jest.fn(async (_query: string) => page([]))) {
  const change = jest.fn(), application = { search };
  render(<IdentityRoot><AssetLinkPicker application={application} value={selected.id} asset={selected} change={change}/></IdentityRoot>);
  const input = screen.getByRole('combobox', { name: 'Registered asset link' });
  act(() => input.focus());
  return { search, change, input };
}
beforeEach(() => jest.useFakeTimers());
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
