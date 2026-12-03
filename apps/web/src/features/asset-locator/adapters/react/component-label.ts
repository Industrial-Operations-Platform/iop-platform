import { t } from '../../../../localization/i18n';
import type { ComponentKind } from '../../domain/models';
import { templateDefinition } from '../../domain/component-catalog';
export const componentLabel = (kind: ComponentKind) => t(templateDefinition(kind).label);
