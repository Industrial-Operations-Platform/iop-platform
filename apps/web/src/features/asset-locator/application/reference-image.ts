import type { Content } from '../domain/models';

/** Retained image-local coordinates need manual review against the replacement. */
export function replaceReference(content: Content, referenceId: string, keepComponents: boolean): Content {
  return { ...content, referenceId, widthMeters: null, scaleEstimate: null, calibration: 'pending', surveyNote: '',
    components: keepComponents ? content.components.map(component => ({ ...component, verification: 'provisional' })) : [] };
}
