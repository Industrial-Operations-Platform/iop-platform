import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { componentKinds, type ComponentKind } from '../modules/asset-locator/domain/locator';
import { modelStates, type ModelState } from '../modules/asset-locator/domain/model-preparation';
import { AssetSaveDto } from './assets-contracts';
export class LocatorCircularCurveDto {
  @ApiProperty({ minimum: 1, maximum: 360, description: 'Circular sweep in degrees; 360 closes the circle.' })
  angle!: number;
  @ApiProperty({ minimum: .000001, maximum: .5, description: 'Radius from the circle center to the outer roller tip, in normalized scene-width units.' })
  outerRadius!: number;
  @ApiProperty({ minimum: .000001, maximum: .5, description: 'Radial roller length in normalized scene-width units; strictly less than outerRadius.' })
  rollerLength!: number;
  @ApiProperty({ minimum: .000001, maximum: .3, description: 'Barrel diameter in normalized scene-width units; at most component height multiplied by 0.3.' })
  rollerDiameter!: number;
}
export class LocatorRollerGroupDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 64 })
  rollerCount!: number;
  @ApiProperty({ type: 'integer', nullable: true, minimum: 1, maximum: 64, description: 'One-based roller number within this group, at most rollerCount. Null means no motor assigned.' })
  motorRoller!: number | null;
}
export class LocatorRollerDimensionsDto {
  @ApiProperty({ minimum: .000001, maximum: 1, description: 'Roller diameter in normalized vertical units, at most the component body height.' })
  diameter!: number;
  @ApiProperty({ minimum: .000001, maximum: 1, description: 'Roller axial length in normalized scene-depth units. It is editable per section.' })
  length!: number;
}
export class LocatorBeltLayoutDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 32 })
  count!: number;
  @ApiProperty({ minimum: .000001, maximum: 1, description: 'Individual belt width in normalized scene-depth units. Count multiplied by width must fit the component depth.' })
  width!: number;
}
export class LocatorJunctionLayoutDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 32 })
  count!: number;
  @ApiProperty({ minimum: 20, maximum: 70, description: 'Connection angle between belt travel and the joining main line, in degrees.' })
  angle!: number;
  @ApiProperty({ enum: ['left', 'right'] })
  side!: 'left' | 'right';
}
export class LocatorTransportProfileDto {
  @ApiProperty({ minimum: .001, maximum: 1, description: 'Surface Y at the local -X end in normalized vertical units; at least the body height.' })
  startHeight!: number;
  @ApiProperty({ minimum: .001, maximum: 1, description: 'Surface Y at the local +X end. XZ footprint is unchanged by inclination.' })
  endHeight!: number;
  @ApiProperty({ type: 'integer', minimum: 0, maximum: 64, description: 'Individual vertical legs; zero disables legs.' })
  legCount!: number;
}
export class LocatorComponentDto {
  @ApiPropertyOptional({ type: LocatorCircularCurveDto, description: 'Explicit circular geometry for roller-curve. Incompatible with legacy rollerDimensions. Omission preserves a saved profile.' })
  circularCurve?: LocatorCircularCurveDto;
  @ApiPropertyOptional({ type: LocatorTransportProfileDto, description: 'Transport surface endpoints and exact leg count. Omission preserves an existing transport profile; unconfigured legacy geometry remains unchanged.' })
  transportProfile?: LocatorTransportProfileDto;
  @ApiPropertyOptional({ type: LocatorJunctionLayoutDto, description: 'Contiguous belts and oblique tip. Omission preserves settings for the same belt-junction identity; legacy defaults are 8 belts, 45 degrees, left.' })
  junctionLayout?: LocatorJunctionLayoutDto;
  @ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: 256, description: 'Roller count for a belt-driven tapered roller curve. Omission uses 16 rollers.' })
  rollerCount?: number;
  @ApiPropertyOptional({ type: LocatorBeltLayoutDto, description: 'Parallel belt layout for multi-belt geometry. Omission preserves the same multi-belt component configuration; legacy unconfigured models use schematic proportions.' })
  beltLayout?: LocatorBeltLayoutDto;
  @ApiPropertyOptional({ description: 'Stable site-scoped component type ID. Omission preserves an existing identity; empty string explicitly clears it.' })
  componentTypeId?: string;
  @ApiPropertyOptional({ type: LocatorRollerDimensionsDto, description: 'Explicit roller dimensions. Omission preserves an existing profile for the same roller identity; absent legacy profiles retain schematic geometry.' })
  rollerDimensions?: LocatorRollerDimensionsDto;
  @ApiPropertyOptional({ type: [LocatorRollerGroupDto], maxItems: 32, description: 'Ordered independent drive groups for straight, quarter-turn or S-curve rollers. At most 256 rollers total. Empty clears assignments; omission preserves existing configuration for the same roller component.' })
  rollerGroups?: LocatorRollerGroupDto[];
  @ApiProperty()
  id!: string;
  @ApiProperty({ enum: componentKinds })
  kind!: ComponentKind;
  @ApiProperty()
  label!: string;
  @ApiProperty({ minimum: 0, maximum: 1 })
  x!: number;
  @ApiProperty({ minimum: 0, maximum: 1 })
  y!: number;
  @ApiProperty({ nullable: true, type: Number, minimum: -1, maximum: 1, description: 'Schematic elevation relative to the reference plane; negative values are below it. Null means unknown; never metric height.' })
  elevation!: number | null;
  @ApiProperty()
  rotation!: number;
  @ApiProperty()
  width!: number;
  @ApiProperty()
  depth!: number;
  @ApiProperty()
  height!: number;
  @ApiProperty()
  assetId!: string;
  @ApiProperty({ enum: ['provisional', 'surveyed'] })
  verification!: 'provisional' | 'surveyed';
  @ApiProperty()
  note!: string;
}
export class LocatorScaleEstimateDto {
  @ApiProperty({ minimum: .01, maximum: 10, description: 'Assumed transverse conveyor width in metres, not a surveyed measurement.' })
  referenceWidthMeters!: number;
  @ApiProperty({ description: 'Identity of the straight conveyor used as the proportional reference.' })
  referenceComponentId!: string;
}
export class LocatorContentDto {
  @ApiPropertyOptional({ type: LocatorScaleEstimateDto, nullable: true, description: 'Provenance for an approximate scale. Estimated dimensions and placements remain provisional.' })
  scaleEstimate?: LocatorScaleEstimateDto | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0.1, maximum: 10000, description: 'Full scene/reference width in metres, supplied explicitly for a uniform metric scale. Omit to preserve existing scale on the same reference; null clears it. Normalized component fields keep their existing meaning.' })
  widthMeters?: number | null;
  @ApiProperty()
  name!: string;
  @ApiProperty()
  group!: string;
  @ApiProperty()
  locationId!: string;
  @ApiProperty()
  referenceId!: string;
  @ApiProperty()
  description!: string;
  @ApiProperty({ enum: ['pending', 'surveyed'] })
  calibration!: 'pending' | 'surveyed';
  @ApiProperty()
  surveyNote!: string;
  @ApiProperty({ type: [LocatorComponentDto], maxItems: 1000 })
  components!: LocatorComponentDto[];
}
export class LocatorSceneDto {
  @ApiProperty()
  id!: string;
  @ApiProperty()
  revision!: number;
  @ApiProperty()
  authorId!: string;
  @ApiProperty()
  createdAt!: string;
  @ApiProperty()
  updatedAt!: string;
  @ApiProperty({ type: LocatorContentDto })
  content!: LocatorContentDto;
}
export class LocatorReferenceDto {
  @ApiProperty()
  id!: string;
  @ApiProperty()
  name!: string;
  @ApiProperty()
  group!: string;
  @ApiProperty()
  sourcePath!: string;
  @ApiProperty()
  sha256!: string;
  @ApiProperty()
  width!: number;
  @ApiProperty()
  height!: number;
  @ApiProperty()
  bytes!: number;
  @ApiProperty()
  importedAt!: string;
  @ApiProperty({ enum: ['schematic', 'legend'] })
  kind!: 'schematic' | 'legend';
}
export class LocatorReferenceDimensionsDto {
  @ApiProperty()
  id!: string;
  @ApiProperty()
  width!: number;
  @ApiProperty()
  height!: number;
}
export class LocatorLocationDto {
  @ApiProperty()
  id!: string;
  @ApiProperty()
  label!: string;
  @ApiProperty()
  parentId!: string;
}
export class LocatorTemplateDto {
  @ApiProperty({ enum: componentKinds })
  kind!: ComponentKind;
  @ApiProperty()
  width!: number;
  @ApiProperty()
  depth!: number;
  @ApiProperty()
  height!: number;
}
export class LocatorTemplateDefaultsDto {
  @ApiProperty({ description: "Provisional scoped template reference in metres; editable after insertion." })
  conveyorLengthMeters!: number;
  @ApiProperty({ description: "Provisional scoped template reference in metres; editable after insertion." })
  conveyorWidthMeters!: number;
  @ApiProperty({ description: "Provisional scoped template reference in metres; editable after insertion." })
  conveyorBodyHeightMeters!: number;
  @ApiProperty({ description: "Provisional scoped template reference in metres; editable after insertion." })
  conveyorSurfaceHeightMeters!: number;
  @ApiProperty({ description: "Provisional scoped template reference in metres; editable after insertion." })
  rollerDiameterMeters!: number;
  @ApiProperty({ description: "Provisional scoped template reference in metres; editable after insertion." })
  rollerLengthMeters!: number;
}
export class LocatorComponentTypeDefinitionDto {
  @ApiProperty({ maxLength: 40, description: 'Exact case-sensitive equipment abbreviation.' })
  code!: string;
  @ApiProperty({ maxLength: 160 })
  name!: string;
  @ApiProperty({ maxLength: 160 })
  nameDe!: string;
  @ApiProperty({ enum: componentKinds, description: 'Default schematic representation for future additions; never a surveyed shape.' })
  kind!: ComponentKind;
  @ApiProperty({ maxLength: 160 })
  source!: string;
  @ApiProperty({ type: Number, nullable: true, minimum: 1, maximum: 10000 })
  sourcePage!: number | null;
}
export class LocatorComponentTypeDto extends LocatorComponentTypeDefinitionDto {
  @ApiProperty()
  id!: string;
  @ApiProperty({ minimum: 1 })
  revision!: number;
}
export class LocatorSaveComponentTypeDto extends LocatorComponentTypeDefinitionDto {
  @ApiProperty()
  id!: string;
  @ApiProperty({ minimum: 0 })
  expectedRevision!: number;
}
export class LocatorComponentTypesDto {
  @ApiProperty({ type: [LocatorComponentTypeDto], maxItems: 500 })
  types!: LocatorComponentTypeDto[];
}
export class LocatorImportComponentTypesDto {
  @ApiProperty({ type: [LocatorComponentTypeDefinitionDto], minItems: 1, maxItems: 500 })
  types!: LocatorComponentTypeDefinitionDto[];
}
export class LocatorContextDto {
  @ApiProperty({ type: [LocatorComponentTypeDto], maxItems: 500 })
  componentTypes!: LocatorComponentTypeDto[];
  @ApiProperty({ description: 'Current Administrator can add bounded private PNG references.' })
  canUploadReference!: boolean;
  @ApiPropertyOptional({ type: LocatorTemplateDefaultsDto, description: 'Installation-owned initial transport dimensions. Only applied to newly added components when a scene scale is available.' })
  templateDefaults?: LocatorTemplateDefaultsDto;
  @ApiPropertyOptional({ type: Number, minimum: .01, maximum: 10, description: 'Scoped operator assumption for approximate scene scale, in metres. No global default is inferred.' })
  assumedConveyorWidthMeters?: number;
  @ApiProperty()
  canManage!: boolean;
  @ApiProperty({ type: [LocatorReferenceDto] })
  references!: LocatorReferenceDto[];
  @ApiProperty({ type: [LocatorReferenceDimensionsDto] })
  referenceDimensions!: LocatorReferenceDimensionsDto[];
  @ApiProperty({ type: [LocatorLocationDto] })
  locations!: LocatorLocationDto[];
  @ApiProperty({ type: [LocatorTemplateDto] })
  componentCatalog!: LocatorTemplateDto[];
  @ApiProperty()
  coordinateSystem!: string;
  @ApiProperty({ enum: ['pending'] })
  globalCalibration!: 'pending';
}
export class LocatorQueryDto {
  @ApiProperty()
  search!: string;
  @ApiProperty()
  group!: string;
}
export class LocatorPageDto {
  @ApiProperty({ type: [LocatorSceneDto] })
  scenes!: LocatorSceneDto[];
  @ApiProperty()
  total!: number;
}
export class LocatorReferenceChangeDto {
  @ApiProperty({ description: 'Original reference from the expected saved revision.' })
  fromReferenceId!: string;
  @ApiProperty({ description: 'Explicitly retain provisional components for manual alignment. False starts from fresh component identities.' })
  keepComponents!: boolean;
}
export class LocatorRegistrationDto {
  @ApiProperty() componentId!: string;
  @ApiProperty({ type: AssetSaveDto, description: 'Assets-owned registration or source update, committed atomically with the scene.' }) request!: AssetSaveDto;
}
export class LocatorSaveDto {
  @ApiPropertyOptional({ type: [LocatorRegistrationDto], maxItems: 1000 })
  registrations?: LocatorRegistrationDto[];
  @ApiPropertyOptional({ type: LocatorReferenceChangeDto, description: 'Explicit reviewed image replacement; never an implicit reassignment of surveyed positions.' })
  referenceChange?: LocatorReferenceChangeDto;
  @ApiProperty()
  id!: string;
  @ApiProperty()
  expectedRevision!: number;
  @ApiProperty()
  note!: string;
  @ApiProperty({ type: LocatorContentDto })
  content!: LocatorContentDto;
}
export class LocatorIdDto {
  @ApiProperty()
  id!: string;
}
export class LocatorHistoryRequestDto {
  @ApiProperty()
  id!: string;
  @ApiProperty()
  before!: number;
}
export class LocatorRevisionDto {
  @ApiProperty({ type: LocatorSceneDto })
  scene!: LocatorSceneDto;
  @ApiProperty()
  actorId!: string;
  @ApiProperty()
  note!: string;
  @ApiProperty()
  at!: string;
}
export class LocatorHistoryDto {
  @ApiProperty({ type: [LocatorRevisionDto] })
  revisions!: LocatorRevisionDto[];
  @ApiProperty()
  nextBefore!: number;
}
export class LocatorAssetDto {
  @ApiProperty()
  id!: string;
  @ApiProperty()
  code!: string;
  @ApiProperty()
  name!: string;
  @ApiProperty()
  locationId!: string;
  @ApiProperty()
  status!: string;
}
export class LocatorProblemDto {
  @ApiProperty()
  assetId!: string;
  @ApiProperty({ enum: ['handover', 'maintenance'] })
  kind!: 'handover' | 'maintenance';
  @ApiProperty()
  id!: string;
  @ApiProperty()
  title!: string;
  @ApiProperty()
  status!: string;
  @ApiProperty()
  recordedAt!: string;
}
export class LocatorCoverageDto {
  @ApiProperty({ enum: ['handover', 'maintenance'] })
  kind!: 'handover' | 'maintenance';
  @ApiProperty({ enum: ['available', 'not-authorized', 'unavailable'] })
  status!: 'available' | 'not-authorized' | 'unavailable';
}
export class LocatorProblemsDto {
  @ApiProperty({ type: [LocatorProblemDto] })
  items!: LocatorProblemDto[];
  @ApiProperty({ type: [LocatorCoverageDto] })
  coverage!: LocatorCoverageDto[];
}
export class LocatorDetailDto {
  @ApiProperty({ type: LocatorSceneDto })
  scene!: LocatorSceneDto;
  @ApiProperty({ type: [LocatorAssetDto] })
  assets!: LocatorAssetDto[];
  @ApiProperty({ type: LocatorProblemsDto })
  problems!: LocatorProblemsDto;
}
export class LocatorSearchDto {
  @ApiProperty()
  search!: string;
  @ApiProperty()
  unplacedOnly!: boolean;
}
export class LocatorPlacementDto {
  @ApiProperty()
  sceneId!: string;
  @ApiProperty()
  sceneName!: string;
  @ApiProperty()
  componentId!: string;
  @ApiProperty()
  label!: string;
  @ApiProperty({ enum: ['provisional', 'surveyed'] })
  verification!: 'provisional' | 'surveyed';
}
export class LocatorSearchResultDto {
  @ApiProperty({ type: LocatorAssetDto })
  asset!: LocatorAssetDto;
  @ApiProperty({ type: [LocatorPlacementDto] })
  placements!: LocatorPlacementDto[];
}
export class LocatorEquipmentRequestDto {
  @ApiProperty({ minLength: 1, maxLength: 200 }) sector!: string;
  @ApiProperty({ minLength: 1, maxLength: 200 }) area!: string;
  @ApiProperty({ type: 'array', minItems: 1, maxItems: 100, uniqueItems: true, items: { type: 'string', minLength: 1, maxLength: 200 } }) codes!: string[];
}
export class LocatorEquipmentLinkDto {
  @ApiProperty() code!: string;
  @ApiProperty({ enum: ['mapped', 'unmapped', 'ambiguous', 'pending', 'rejected'] })
  state!: 'mapped' | 'unmapped' | 'ambiguous' | 'pending' | 'rejected';
  @ApiProperty() assetId!: string;
  @ApiProperty({ type: [LocatorPlacementDto] }) placements!: LocatorPlacementDto[];
}
export class LocatorEquipmentResultDto {
  @ApiProperty({ type: [LocatorEquipmentLinkDto] }) equipment!: LocatorEquipmentLinkDto[];
  @ApiProperty({ type: [LocatorSceneDto] }) scenes!: LocatorSceneDto[];
  @ApiProperty({ type: [LocatorReferenceDimensionsDto] }) referenceDimensions!: LocatorReferenceDimensionsDto[];
}
export class LocatorSearchResultsDto {
  @ApiProperty({ type: [LocatorSearchResultDto] })
  results!: LocatorSearchResultDto[];
  @ApiProperty({ type: LocatorProblemsDto })
  problems!: LocatorProblemsDto;
  @ApiProperty()
  total!: number;
  @ApiProperty()
  limit!: number;
}
export class LocatorBootstrapDto {
  @ApiProperty()
  created!: number;
  @ApiProperty()
  referenceCount!: number;
}
export class LocatorEmptyDto {
}
export class LocatorLocateDto {
  @ApiProperty()
  assetId!: string;
}
export class LocatorModelPreviewDto {
  @ApiProperty() referenceId!: string;
  @ApiProperty() referenceName!: string;
  @ApiProperty() sceneId!: string;
  @ApiProperty() expectedRevision!: number;
  @ApiProperty({ enum: modelStates }) status!: ModelState;
  @ApiProperty() componentCount!: number;
  @ApiProperty() motors!: number;
  @ApiProperty() photoelectricSensors!: number;
  @ApiProperty() conveyors!: number;
}
export class LocatorModelsDto {
  @ApiProperty({ type: [LocatorModelPreviewDto] }) models!: LocatorModelPreviewDto[];
}
export class LocatorModelApplyDto {
  @ApiProperty() id!: string;
  @ApiProperty({ minimum: 1 }) expectedRevision!: number;
}
export class LocatorModelResultDto {
  @ApiProperty() sceneId!: string;
  @ApiProperty() revision!: number;
  @ApiProperty({ enum: [...modelStates, 'applied'] }) status!: ModelState | 'applied';
}
export class LocatorMessageEvidenceDto {
  @ApiProperty() importId!: string;
  @ApiProperty() sourceRecordNumber!: number;
  @ApiProperty() reportingDate!: string;
  @ApiProperty() message!: string;
}
export class LocatorClassificationSourceDto {
  @ApiProperty() sourceId!: string;
  @ApiProperty() area!: string;
  @ApiProperty() code!: string;
  @ApiProperty({ enum: ['reviewed-mapping', 'exact-alias'] }) origin!: 'reviewed-mapping' | 'exact-alias';
  @ApiProperty() mappingId!: string;
  @ApiProperty() mappingRevision!: number;
  @ApiProperty() total!: number;
  @ApiProperty({ type: [LocatorMessageEvidenceDto] }) evidence!: LocatorMessageEvidenceDto[];
}
export class LocatorClassificationDto {
  @ApiProperty() assetId!: string;
  @ApiProperty({ enum: ['available', 'unmapped', 'limited'] }) coverage!: 'available' | 'unmapped' | 'limited';
  @ApiProperty() totalSources!: number;
  @ApiProperty({ type: [LocatorClassificationSourceDto] }) sources!: LocatorClassificationSourceDto[];
  @ApiProperty({ enum: ['', 'photoelectric-sensor'] }) suggestedKind!: '' | 'photoelectric-sensor';
  @ApiProperty() matchedMessages!: number;
}
