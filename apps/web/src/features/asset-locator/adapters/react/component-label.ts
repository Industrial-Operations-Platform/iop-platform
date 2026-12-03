import { t } from '../../../../localization/i18n';
import type { ComponentKind } from '../../domain/models';
export const componentLabel = (kind: ComponentKind) => t(kind === 'photoelectric-sensor' ? 'Photoelectric sensor' : kind === 'roller-conveyor' ? 'Motorized roller conveyor' : kind === 'roller-curve' ? 'Motorized roller curve' : kind === 'roller-s-curve' ? 'Motorized roller S-curve' : kind);
