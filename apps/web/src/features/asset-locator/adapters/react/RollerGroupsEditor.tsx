import { useEffect, useRef, useState } from 'react';
import { Actions, AddButton, Button, DeleteButton, Field, FieldRow, Input, Select } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import { rollerGroupLimits, type Component } from '../../domain/models';
import { addRollerGroup, canConfigureRollerGroups, configureRollerGroups, editRollerGroup, removeRollerGroup } from '../../application/roller-groups';

export function RollerGroupsEditor({ component, change, countBounds = { min: 1, max: 256 } }: { component: Component; countBounds?: { min: number; max: number }; change: (component: Component) => void }) {
  const [newCount, setNewCount] = useState('8');
  const groups = component.rollerGroups ?? [], total = groups.reduce((sum, group) => sum + group.rollerCount, 0);
  // Motor-only edits must not reset a pending repeated layout.
  const sizesKey = groups.map(group => group.rollerCount).join(',');
  const commonSize = !groups.length ? '8' : groups.every(group => group.rollerCount === groups[0].rollerCount) ? String(groups[0].rollerCount) : '';
  const [layoutCount, setLayoutCount] = useState(String(groups.length || 1)), [layoutSize, setLayoutSize] = useState(commonSize);
  useEffect(() => { setLayoutCount(String(groups.length || 1)); setLayoutSize(commonSize); }, [sizesKey]);
  const groupCount = Number(layoutCount), rollersPerGroup = Number(layoutSize);
  const validLayout = canConfigureRollerGroups(groupCount, rollersPerGroup) && groupCount * rollersPerGroup >= countBounds.min && groupCount * rollersPerGroup <= countBounds.max;
  const matchesLayout = groups.length === groupCount && groups.every(group => group.rollerCount === rollersPerGroup);
  const firstGroup = useRef<HTMLSelectElement>(null), focusFirstGroup = useRef(false);
  useEffect(() => {
    if (groups.length && focusFirstGroup.current) {
      firstGroup.current?.focus({ preventScroll: true }); focusFirstGroup.current = false;
    }
  }, [groups.length]);
  const count = Number(newCount), validCount = newCount.trim() !== '' && Number.isSafeInteger(count) && count >= 1 && count <= rollerGroupLimits.rollersPerGroup;
  return <fieldset className="locator-fields locator-form-section"><legend>{t('Roller drive groups')}</legend>
    <p className="locator-muted">{t('Poly-V belts connect rollers within each group only. Motor numbers start at 1 within each group and follow the section rotation.')}</p>
    <fieldset className="locator-fields"><legend>{t('Group layout in this section')}</legend>
      <FieldRow className="locator-form-grid">
        <Field>{t('Number of groups')}<Input type="number" min={1} max={rollerGroupLimits.groups} step={1} value={layoutCount} onChange={event => setLayoutCount(event.target.value)}/></Field>
        <Field>{t('Rollers per group')}<Input type="number" min={1} max={rollerGroupLimits.rollersPerGroup} step={1} value={layoutSize} placeholder={t('Mixed sizes')} onChange={event => setLayoutSize(event.target.value)}/></Field>
      </FieldRow>
      <p role="status" aria-label={t('Group layout preview')} className="locator-muted">{validLayout ? <>{groupCount} × {rollersPerGroup} = {groupCount * rollersPerGroup} {t('rollers in one component')}</> : layoutSize === '' && groups.length ? t('Groups have different sizes. Choose a common size to apply a repeated layout.') : <>{t('Check the group counts. Maximum total rollers:')} {rollerGroupLimits.totalRollers}</>}</p>
      <Actions><Button variant="secondary" disabled={!validLayout || matchesLayout} onClick={() => change(configureRollerGroups(component, groupCount, rollersPerGroup))}>{t('Apply group layout')}</Button></Actions>
      <p className="locator-muted">{t('Sets the groups in this section. Existing motor choices are retained where their roller number still fits.')}</p>
    </fieldset>
    <p className="locator-muted">{t('Configured groups:')} {groups.length} · {t('Total rollers:')} {total}</p>
    {!groups.length && <><p className="locator-muted">{t('Choose a roller count to configure the first group and update the preview.')}</p>
      <Field>{t('Rollers in group')} 1<Select aria-label={`${t('Rollers in group')} 1`} value="" onChange={event => { focusFirstGroup.current = true; change(addRollerGroup(component, Number(event.target.value))); }}>
        <option value="" disabled>{t('Choose roller count')}</option>
        {Array.from({ length: rollerGroupLimits.rollersPerGroup }, (_, position) => position + 1).map(count => <option key={count} value={count} disabled={count < countBounds.min || count > countBounds.max}>{count}</option>)}
      </Select></Field></>}
    {groups.map((group, index) => <fieldset className="locator-fields" key={index}><legend>{t('Drive group')} {index + 1}</legend>
        <FieldRow><Field>{t('Rollers in group')}<Select ref={index === 0 ? firstGroup : undefined} aria-label={`${t('Rollers in group')} ${index + 1}`} value={group.rollerCount}
          onChange={event => change(editRollerGroup(component, index, { rollerCount: Number(event.target.value) }))}>
          {Array.from({ length: rollerGroupLimits.rollersPerGroup }, (_, position) => position + 1).map(count => <option key={count} value={count} disabled={total - group.rollerCount + count > countBounds.max || total - group.rollerCount + count < countBounds.min}>{count}</option>)}
        </Select></Field><Field>{t('Motor roller')}<Select aria-label={`${t('Motor roller')} ${index + 1}`} value={group.motorRoller ?? ''}
          onChange={event => change(editRollerGroup(component, index, { motorRoller: event.target.value === '' ? null : Number(event.target.value) }))}>
          <option value="">{t('No motor assigned')}</option>
          {Array.from({ length: group.rollerCount }, (_, position) => position + 1).map(number => <option key={number} value={number}>{t('Roller')} {number}</option>)}
        </Select></Field></FieldRow>
        <DeleteButton label={`${t('Remove drive group')} ${index + 1}`} disabled={total !== group.rollerCount && total - group.rollerCount < countBounds.min} onClick={() => change(removeRollerGroup(component, index))}/>
      </fieldset>)}
    {!!groups.length && <fieldset className="locator-fields locator-add-group"><legend>{t('Add another drive group')}</legend>
      <Actions><Field>{t('Additional group size')}<Input type="number" min={1} max={rollerGroupLimits.rollersPerGroup} step={1} value={newCount} onChange={event => setNewCount(event.target.value)}/></Field>
        <AddButton label={t('Add roller drive group')} disabled={!validCount || groups.length >= rollerGroupLimits.groups || total + count > countBounds.max} onClick={() => change(addRollerGroup(component, count))}/></Actions>
      <p className="locator-muted">{t('Use + to add a separate group. Edit an existing group count above to resize it.')}</p>
    </fieldset>}
    <p className="locator-muted">{t('Motor rollers use a distinct accent; idlers are metallic. Clearing the motor keeps the group connected.')}</p>
  </fieldset>;
}
