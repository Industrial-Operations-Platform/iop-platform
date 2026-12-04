export const toolIds = ['modify', 'filters', 'components', 'add', 'reference', 'scene'] as const;
export type ToolId = typeof toolIds[number];
export const toolLabels: Record<ToolId, string> = {
  modify: 'Modify components', filters: 'Filters', components: 'Components',
  add: 'Add components', reference: 'Reference image', scene: 'Scene settings',
};

export function setToolOpen(current: readonly ToolId[], tool: ToolId, open: boolean): readonly ToolId[] {
  if (current.includes(tool) === open) return current;
  return open ? [...current, tool] : current.filter(value => value !== tool);
}

export function toolFocus(current: readonly ToolId[]): string {
  return current.length === toolIds.length ? 'all' : current.length === 1 ? current[0] : '';
}
