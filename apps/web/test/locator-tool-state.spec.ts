import { setToolOpen, toolFocus, toolIds } from '../src/features/asset-locator/adapters/react/tool-state';

test('independent folding preserves other tasks and tolerates repeated native toggle events', () => {
  const initial = ['components', 'filters'] as const;
  const expanded = setToolOpen(initial, 'modify', true);
  expect(expanded).toEqual(['components', 'filters', 'modify']);
  expect(setToolOpen(expanded, 'modify', true)).toBe(expanded);
  expect(setToolOpen(expanded, 'filters', false)).toEqual(['components', 'modify']);
  expect(initial).toEqual(['components', 'filters']);
  expect(toolFocus(expanded)).toBe('');
  expect(toolFocus(['add'])).toBe('add');
  expect(toolFocus(toolIds)).toBe('all');
  expect(toolFocus([])).toBe('');
});
