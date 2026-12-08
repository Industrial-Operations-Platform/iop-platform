import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { IdentityRoot } from '../src/design/components';
import { setLanguage } from '../src/localization/i18n';
import { TaperedRollerEditor } from '../src/features/asset-locator/adapters/react/TaperedRollerEditor';
import { withTaperedRollerCount } from '../src/features/asset-locator/application/tapered-rollers';
import { changeComponentKind } from '../src/features/asset-locator/application/roller-groups';
import type { Component } from '../src/features/asset-locator/domain/models';

const base: Component = { id: 'bend', kind: 'tapered-roller-curve', label: 'Curve', rollerCount: 16, x: .5, y: .5, elevation: .1, rotation: 45, width: .2, depth: .1, height: .02, assetId: 'linked', verification: 'surveyed', note: 'Evidence' };
afterEach(() => setLanguage('en'));

test('count changes preserve identity and conversion clears incompatible drive metadata', () => {
  expect(withTaperedRollerCount(base, 37)).toEqual({ ...base, rollerCount: 37, verification: 'provisional' });
  for (const count of [0, 257, 3.5, NaN]) expect(() => withTaperedRollerCount(base, count)).toThrow(RangeError);
  const motor = changeComponentKind(base, 'roller-curve');
  expect(motor).not.toHaveProperty('rollerCount');
  const tapered = changeComponentKind({ ...motor, rollerGroups: [{ rollerCount: 8, motorRoller: 3 }] }, 'tapered-roller-curve');
  expect(tapered).toMatchObject({ rollerCount: 16, id: base.id, assetId: base.assetId });
  expect(tapered).not.toHaveProperty('rollerGroups');
});

test.each(['en', 'de'] as const)('localized %s editor updates counts and retains invalid drafts', locale => {
  setLanguage(locale); const validity = jest.fn();
  function Editor() { const [component, change] = useState(base); return <><TaperedRollerEditor component={component} change={change} onValidityChange={validity}/><output>{component.rollerCount}</output></>; }
  render(<IdentityRoot><Editor/></IdentityRoot>);
  const input = screen.getByLabelText(locale === 'en' ? 'Roller count' : 'Anzahl der Rollen');
  fireEvent.change(input, { target: { value: '37' } }); expect(screen.getByRole('status')).toHaveTextContent('37');
  fireEvent.change(input, { target: { value: '' } }); expect(validity).toHaveBeenLastCalledWith(false);
  expect(screen.getByRole('alert')).toBeVisible(); expect(screen.getByRole('status')).toHaveTextContent('37');
  fireEvent.change(input, { target: { value: '256' } }); expect(validity).toHaveBeenLastCalledWith(true);
  expect(screen.getByRole('status')).toHaveTextContent('256');
});
