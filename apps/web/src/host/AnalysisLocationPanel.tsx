import { EquipmentAnalysisScene } from '../features/asset-locator/adapters/react/EquipmentAnalysisScene';
import type { LocatorApplication } from '../features/asset-locator/application/locator';
import type { EquipmentLocationRenderer } from '../features/analysis/adapters/react/SpatialEquipmentAnalysis';

/** Host composition connects the two feature-owned presentation contracts. */
export function analysisLocationRenderer(application: LocatorApplication): EquipmentLocationRenderer {
  return input => <EquipmentAnalysisScene application={application} {...input} />;
}
