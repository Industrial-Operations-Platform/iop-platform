import type { ReportRequest } from '../domain/models';
import { selectedEquipmentFamily } from '../domain/equipment-family';
import { filterGroup } from './workspace';

export interface EquipmentInspection {
  code: string;
  general: ReportRequest;
  detail: ReportRequest;
}

/** Keep the complete family selection apart from the period used for its detail. */
export function inspectFamilyEquipment(general: ReportRequest, period: ReportRequest, code: string): EquipmentInspection {
  if (!selectedEquipmentFamily(general)?.includes(code))
    throw new Error('Choose equipment from the current family.');
  return { code, general, detail: filterGroup(period, 'equipment', code) };
}
