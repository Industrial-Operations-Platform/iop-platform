import { useState } from 'react';
import { Actions, AddButton, DeleteButton, Field, FieldRow, Select } from '../../../../design/components';
import { t } from '../../../../localization/i18n';
import { rollerGroupLimits, type Component } from '../../domain/models';
import { addRollerGroup, editRollerGroup, removeRollerGroup } from '../../application/roller-groups';

export function RollerGroupsEditor({ component, change }: { component: Component; change: (component: Component) => void }) {
  const [preset, setPreset] = useState(8);
  const groups = component.rollerGroups ?? [], total = groups.reduce((sum, group) => sum + group.rollerCount, 0);
  return <fieldset className="locator-fields"><legend>{t('Roller drive groups')}</legend>
    <p className="locator-muted">{t('Poly-V belts connect rollers within each group only. Motor numbers start at 1 within each group and follow the section rotation.')}</p>
    {!groups.length && <p>{t('No drive groups configured. The preview has no assigned motors or belt connections.')}</p>}
    {groups.map((group, index) => <fieldset className="locator-fields" key={index}><legend>{t('Drive group')} {index + 1}</legend>
        <FieldRow><Field>{t('Rollers in group')}<Select aria-label={`${t('Rollers in group')} ${index + 1}`} value={group.rollerCount}
          onChange={event => change(editRollerGroup(component, index, { rollerCount: Number(event.target.value) }))}>
          {Array.from({ length: rollerGroupLimits.rollersPerGroup - 1 }, (_, position) => position + 2).map(count => <option key={count} value={count} disabled={total - group.rollerCount + count > rollerGroupLimits.totalRollers}>{count}</option>)}
        </Select></Field><Field>{t('Motor roller')}<Select aria-label={`${t('Motor roller')} ${index + 1}`} value={group.motorRoller ?? ''}
          onChange={event => change(editRollerGroup(component, index, { motorRoller: event.target.value === '' ? null : Number(event.target.value) }))}>
          <option value="">{t('No motor assigned')}</option>
          {Array.from({ length: group.rollerCount }, (_, position) => position + 1).map(number => <option key={number} value={number}>{t('Roller')} {number}</option>)}
        </Select></Field></FieldRow>
        <DeleteButton label={`${t('Remove drive group')} ${index + 1}`} onClick={() => change(removeRollerGroup(component, index))}/>
      </fieldset>)}
    <Actions><Field>{t('New group size')}<Select value={preset} onChange={event => setPreset(Number(event.target.value))}><option value={8}>8</option><option value={10}>10</option></Select></Field>
      <AddButton label={t('Add roller drive group')} disabled={groups.length >= rollerGroupLimits.groups || total + preset > rollerGroupLimits.totalRollers} onClick={() => change(addRollerGroup(component, preset))}/></Actions>
    <p className="locator-muted">{t('Motor rollers use a distinct accent; idlers are metallic. Clearing the motor keeps the group connected.')}</p>
  </fieldset>;
}
