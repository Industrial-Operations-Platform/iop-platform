import { Field, FieldRow, Select } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import { componentKinds, type ComponentKind } from '../../domain/models';
import { categoryPath, componentFamilies, templateDefinition, templatesInFamily } from '../../domain/component-catalog';
import { kindForFamily } from '../../application/component-categories';

export function ComponentTemplatePicker({ kind, change, editing = false, allowed = componentKinds, className = '' }: {
  kind: ComponentKind; change: (kind: ComponentKind) => void; editing?: boolean; allowed?: readonly ComponentKind[]; className?: string;
}) {
  const familyId = templateDefinition(kind).familyId, families = componentFamilies(undefined, allowed);
  const parents = [...new Set(families.map(family => family.parentId))];
  return <FieldRow className={className}>
    <Field><span className="locator-field-label">{editing ? t('Component family') : t('Template family')}</span><Select value={familyId} onChange={event => change(kindForFamily(kind, event.target.value, allowed))}>
      {parents.map(parent => <optgroup key={parent} label={categoryPath(parent).map(category => t(category.label)).join(' / ') || t('Component families')}>
        {families.filter(family => family.parentId === parent).map(family => <option key={family.id} value={family.id}>{t(family.label)}</option>)}
      </optgroup>)}
    </Select></Field>
    <Field><span className="locator-field-label">{editing ? t('Reusable component') : t('Component template')}</span><Select value={kind} onChange={event => change(event.target.value as ComponentKind)}>
      {templatesInFamily(familyId, undefined, allowed).map(template => <option key={template.kind} value={template.kind}>{t(template.variant)}</option>)}
    </Select></Field>
  </FieldRow>;
}
