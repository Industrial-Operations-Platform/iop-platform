import type { ReactNode } from 'react';
import { Disclosure } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import { toolLabels, type ToolId } from './tool-state';

export function EditorToolSection({ tool, editing, open, onToggle, children }: {
  tool: ToolId; editing: boolean; open: boolean;
  onToggle: (tool: ToolId, open: boolean) => void; children: ReactNode;
}) {
  if (!editing) return <div className="locator-fields">{children}</div>;
  return <Disclosure className="locator-tool-section" data-tool={tool} summary={t(toolLabels[tool])}
    open={open} onToggle={event => {
      if (event.target === event.currentTarget) onToggle(tool, event.currentTarget.open);
    }}>
    <div className="locator-fields locator-tool-content">{children}</div>
  </Disclosure>;
}
