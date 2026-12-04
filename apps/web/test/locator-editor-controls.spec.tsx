import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import * as THREE from 'three';
import { IdentityRoot } from '../src/design/components';
import { identity } from '../src/design/identity';
import { RollerGroupsEditor } from '../src/features/asset-locator/adapters/react/RollerGroupsEditor';
import { SelectionEditor } from '../src/features/asset-locator/adapters/react/SelectionEditor';
import { componentGeometry } from '../src/features/asset-locator/adapters/three/renderer';
import type { Component } from '../src/features/asset-locator/domain/models';
import { metricScale } from '../src/features/asset-locator/domain/measurements';
jest.mock('three/addons/controls/OrbitControls.js', () => ({ OrbitControls: class {} }));

const base: Component = { id: 'rollers', label: 'Editable section', kind: 'roller-conveyor', x: .5, y: .5, width: .2, depth: .052, height: .01, elevation: .1, rotation: 28, assetId: '', verification: 'provisional', note: '', rollerGroups: [] };

test('choosing 6 then 8 immediately changes actual roller geometry, while additional groups stay explicit', () => {
  let current = base;
  function Editor() { const [value, setValue] = useState(base); current = value; return <RollerGroupsEditor component={value} change={setValue}/>; }
  render(<IdentityRoot><Editor/></IdentityRoot>);
  const rollers = () => {
    const object = componentGeometry(current, identity, false, false);
    return (object.getObjectByName('idler-rollers') as THREE.InstancedMesh).count + ((object.getObjectByName('motor-rollers') as THREE.InstancedMesh | undefined)?.count ?? 0);
  };
  expect(current.rollerGroups).toEqual([]);
  expect(screen.queryByLabelText('Additional group size')).toBeNull();
  fireEvent.change(screen.getByRole('combobox', { name: 'Rollers in group 1' }), { target: { value: '6' } });
  expect(screen.getByRole('combobox', { name: 'Rollers in group 1' })).toHaveFocus();
  expect(rollers()).toBe(6);
  expect(screen.getByRole('combobox', { name: 'Motor roller 1' })).toHaveValue('');
  fireEvent.change(screen.getByRole('combobox', { name: 'Rollers in group 1' }), { target: { value: '8' } });
  expect(rollers()).toBe(8);
  fireEvent.change(screen.getByRole('combobox', { name: 'Motor roller 1' }), { target: { value: '8' } });
  fireEvent.change(screen.getByRole('combobox', { name: 'Rollers in group 1' }), { target: { value: '6' } });
  expect(screen.getByRole('combobox', { name: 'Motor roller 1' })).toHaveValue('');
  fireEvent.change(screen.getByLabelText('Additional group size'), { target: { value: '0' } });
  expect(screen.getByRole('button', { name: 'Add roller drive group' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Additional group size'), { target: { value: '10' } });
  expect(rollers()).toBe(6);
  fireEvent.click(screen.getByRole('button', { name: 'Add roller drive group' }));
  expect(rollers()).toBe(16);
  expect(current).toMatchObject({ ...base, rollerGroups: [{ rollerCount: 6, motorRoller: null }, { rollerCount: 10, motorRoller: null }] });
});

test('batch layout drafts configure one section, stay through motor edits and disclose mixed sizes', () => {
  const initial: Component = { ...base, rollerGroups: [{ rollerCount: 6, motorRoller: 3 }, { rollerCount: 10, motorRoller: 9 }] };
  let current = initial;
  function Editor() { const [value, setValue] = useState(initial); current = value; return <RollerGroupsEditor component={value} change={setValue}/>; }
  render(<IdentityRoot><Editor/></IdentityRoot>);
  const count = screen.getByLabelText('Number of groups'), size = screen.getByLabelText('Rollers per group'), apply = screen.getByRole('button', { name: 'Apply group layout' });
  expect(count).toHaveValue(2); expect(size).toHaveValue(null); expect(apply).toBeDisabled();
  fireEvent.change(count, { target: { value: '5' } }); fireEvent.change(size, { target: { value: '8' } });
  expect(current.rollerGroups).toHaveLength(2);
  expect(screen.getByRole('status', { name: 'Group layout preview' })).toHaveTextContent('5 × 8 = 40');
  fireEvent.change(screen.getByRole('combobox', { name: 'Motor roller 1' }), { target: { value: '4' } });
  expect(count).toHaveValue(5); expect(size).toHaveValue(8);
  fireEvent.click(apply);
  expect(current.rollerGroups).toEqual([{ rollerCount: 8, motorRoller: 4 }, ...Array.from({ length: 4 }, () => ({ rollerCount: 8, motorRoller: null }))]);
  expect(current.id).toBe(initial.id); expect(current.width).toBe(initial.width); expect(apply).toBeDisabled();
  fireEvent.change(screen.getByRole('combobox', { name: 'Rollers in group 5' }), { target: { value: '6' } });
  expect(size).toHaveValue(null);
  fireEvent.change(size, { target: { value: '64' } });
  expect(apply).toBeDisabled();
});

test('arrow-only controls have accessible names/tooltips and block every axis for an invalid movement step', () => {
  const change = jest.fn();
  render(<IdentityRoot><SelectionEditor count={1} pending={false} change={change} scale={metricScale(20, 2)}/></IdentityRoot>);
  const labels = ['Move left', 'Move right', 'Move up', 'Move down', 'Move higher', 'Move lower'];
  for (const name of labels) {
    const button = screen.getByRole('button', { name });
    expect(button).toHaveAttribute('title', name);
    expect(button.textContent).toBe('');
  }
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Movement step' }), { target: { value: '-1' } });
  for (const name of labels) expect(screen.getByRole('button', { name })).toBeDisabled();
  expect(change).not.toHaveBeenCalled();
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Movement step' }), { target: { value: '10' } });
  for (const name of labels) fireEvent.click(screen.getByRole('button', { name }));
  expect(change.mock.calls.map(([value]) => value)).toEqual([{ x: -.005 }, { x: .005 }, { y: -.01 }, { y: .01 }, { elevationDelta: .1 / 6 }, { elevationDelta: -.1 / 6 }]);
});
