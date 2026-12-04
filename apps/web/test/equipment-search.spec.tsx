import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { AnalysisWorkspace, type AnalysisGateway } from "../src/features/analysis/application/workspace";
import { EquipmentSearch } from "../src/features/analysis/adapters/react/EquipmentSearch";
import type { EquipmentChoice, EquipmentSearchResult } from "../src/features/analysis/domain/models";
import type { EquipmentInterpreter } from "../src/features/analysis/application/equipment-interpretation";
import { SitEquipmentInterpreter } from "../src/features/analysis/adapters/hitliste/sit-designation";

jest.mock("../src/design/components/components.css", () => ({}));
const choice = { code: "SPACE-S1", sector: "Hall A", area: "Area A" };
const motor = { ...choice, code: "SPACE-M1" };
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());
function setup(equipment: jest.Mock, interpreter?: EquipmentInterpreter, currentEquipment: EquipmentChoice[] = []) {
  const onSelect = jest.fn(), onClose = jest.fn(), report = jest.fn();
  const application = new AnalysisWorkspace({ equipment, report } as unknown as AnalysisGateway, undefined, interpreter);
  render(<EquipmentSearch application={application} months={["2026-11"]} currentEquipment={currentEquipment} onSelect={onSelect} onClose={onClose} />);
  return { input: screen.getByRole("searchbox"), onSelect, onClose, report };
}
const debounce = () => act(async () => { jest.advanceTimersByTime(250); });
const matches = () => within(screen.getByRole("list", { name: "Matching equipment" }));

test('reopening starts from the current set and adds an exact item without opening reports while searching', async () => {
  const elsewhere = { ...choice, area: 'Other' };
  const { input, onSelect, report } = setup(jest.fn().mockResolvedValue({ values: [choice, motor, elsewhere], more: false }), undefined, [choice]);
  expect(screen.getByRole('button', { name: 'Add to current selection (1)' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText(/Current filters stay applied/)).toBeInTheDocument();
  fireEvent.change(input, { target: { value: 'SPACE' } }); await debounce();
  const checks = matches().getAllByRole('checkbox'); expect(checks[0]).toBeChecked(); expect(checks[2]).toBeDisabled();
  fireEvent.click(checks[1]); expect(report).not.toHaveBeenCalled(); expect(onSelect).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Open analysis (2)' }));
  expect(onSelect).toHaveBeenCalledWith([choice, motor], 'add');
});

test('new selection clears the draft, permits another location and restores the current set only on explicit continuation', async () => {
  const elsewhere = { ...choice, area: 'Other' };
  const { input, onSelect, onClose } = setup(jest.fn().mockResolvedValue({ values: [elsewhere], more: false }), undefined, [choice, motor]);
  fireEvent.click(screen.getByRole('button', { name: 'Start a new selection' }));
  expect(input).toHaveValue(''); expect(screen.getByRole('button', { name: 'Open analysis (0)' })).toBeDisabled();
  fireEvent.change(input, { target: { value: 'SPACE' } }); await debounce();
  expect(matches().getByRole('checkbox')).toBeEnabled();
  fireEvent.click(matches().getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: 'Add to current selection (2)' }));
  expect(screen.getByRole('button', { name: 'Open analysis (2)' })).toBeEnabled();
  fireEvent.click(screen.getByRole('button', { name: 'Start a new selection' }));
  fireEvent.change(input, { target: { value: 'SPACE' } }); await debounce();
  fireEvent.click(matches().getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: 'Open analysis (1)' }));
  expect(onSelect).toHaveBeenCalledWith([elsewhere]);
  onSelect.mockClear(); fireEvent.click(screen.getByRole('button', { name: 'Close Find equipment' }));
  expect(onClose).toHaveBeenCalledTimes(1); expect(onSelect).not.toHaveBeenCalled();
});

test("source-aware search selects a complete place family and exposes all selected component meanings", async () => {
  const motor = { ...choice, code: "=01+11.07.01-M1:A1" };
  const sensor = { ...choice, code: "=01+11_07_01-B130.2" };
  const equipment = jest.fn().mockResolvedValueOnce({ values: [motor], more: false })
    .mockResolvedValueOnce({ values: [motor], more: false }).mockResolvedValueOnce({ values: [sensor], more: false });
  const { input, onSelect } = setup(equipment, new SitEquipmentInterpreter());
  fireEvent.change(input, { target: { value: motor.code } }); await debounce();
  expect(matches().getByText(/M · Motor/)).toBeInTheDocument();
  fireEvent.click(matches().getByRole("checkbox"));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Select same place" })); });
  const selected = within(screen.getByRole("list", { name: "Selected equipment" }));
  expect(selected.getAllByRole("checkbox")).toHaveLength(2);
  expect(selected.getByText(/Photoelectric \/ proximity sensor \/ PPI/)).toBeInTheDocument();
  expect(onSelect).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Open analysis (2)" }));
  expect(onSelect).toHaveBeenCalledWith([motor, sensor]);
});

test("an incomplete place lookup leaves the manual selection intact", async () => {
  const motor = { ...choice, code: "=01+11.07.01-M1" };
  const equipment = jest.fn().mockResolvedValueOnce({ values: [motor], more: false })
    .mockResolvedValue({ values: [motor], more: true });
  const { input, onSelect } = setup(equipment, new SitEquipmentInterpreter());
  fireEvent.change(input, { target: { value: motor.code } }); await debounce();
  fireEvent.click(matches().getByRole("checkbox"));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Select same place" })); });
  expect(screen.getByRole("alert")).toHaveTextContent("place lookup is incomplete");
  fireEvent.click(screen.getByRole("button", { name: "Open analysis (1)" }));
  expect(onSelect).toHaveBeenCalledWith([motor]);
});

test("lookup debounces, selects several exact codes and applies only with the open action", async () => {
  const equipment = jest.fn().mockResolvedValue({ values: [choice, motor, { ...choice, area: "Area B" }], more: false });
  const { input, onSelect, report } = setup(equipment);
  expect(input).toHaveFocus();
  expect(equipment).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: "S" } });
  fireEvent.change(input, { target: { value: "SPACE" } });
  await debounce();
  expect(equipment).toHaveBeenCalledTimes(1);
  expect(equipment).toHaveBeenCalledWith("SPACE");
  fireEvent.change(input, { target: { value: " SPACE " } });
  await debounce();
  expect(equipment).toHaveBeenCalledTimes(1);
  const prefix = screen.getByRole("button", { name: "Select prefix: SPACE" });
  expect(prefix).toBeDisabled();
  const checks = matches().getAllByRole("checkbox");
  fireEvent.click(checks[0]);
  expect(checks[2]).toBeDisabled();
  expect(prefix).toBeEnabled();
  fireEvent.click(prefix);
  expect(checks[1]).toBeChecked();
  fireEvent.click(checks[0]);
  fireEvent.click(checks[0]);
  expect(onSelect).not.toHaveBeenCalled();
  expect(report).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Open analysis (2)" }));
  expect(onSelect).toHaveBeenCalledWith([motor, choice]);
});

test("choices survive search changes and can be removed or cleared without applying", async () => {
  const equipment = jest.fn().mockResolvedValueOnce({ values: [choice], more: false })
    .mockResolvedValueOnce({ values: [motor], more: false });
  const { input, onSelect, onClose } = setup(equipment);
  fireEvent.change(input, { target: { value: "SPACE-S" } });
  await debounce();
  fireEvent.click(matches().getByRole("checkbox"));
  fireEvent.change(input, { target: { value: "SPACE-M" } });
  await debounce();
  fireEvent.click(matches().getByRole("checkbox"));
  expect(screen.getByText("2 selected in Hall A · Area A")).toBeInTheDocument();
  const retained = within(screen.getByRole("list", { name: "Selected equipment", hidden: true }));
  fireEvent.click(retained.getAllByRole("checkbox", { hidden: true })[0]);
  expect(screen.getByRole("button", { name: "Open analysis (1)" })).toBeEnabled();
  fireEvent.click(screen.getByRole("button", { name: "Clear equipment selection" }));
  expect(screen.getByRole("button", { name: "Open analysis (0)" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Close Find equipment" }));
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onSelect).not.toHaveBeenCalled();
});

test("late suggestions cannot replace current search; truncated families cannot be bulk selected", async () => {
  let complete!: (result: EquipmentSearchResult) => void;
  const equipment = jest.fn().mockImplementationOnce(() => new Promise(resolve => { complete = resolve; }))
    .mockResolvedValueOnce({ values: [{ ...choice, code: "NEW" }], more: true });
  const { input } = setup(equipment);
  fireEvent.change(input, { target: { value: "OLD" } });
  await debounce();
  fireEvent.change(input, { target: { value: "NEW" } });
  await debounce();
  await act(async () => { complete({ values: [choice], more: false }); });
  expect(matches().getByRole("checkbox")).toHaveAccessibleName(/NEW/);
  expect(screen.queryByText(choice.code)).not.toBeInTheDocument();
  expect(screen.getByText(/Showing the first 100 matches/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Select prefix: NEW" })).toBeDisabled();
  fireEvent.change(input, { target: { value: " " } });
  await debounce();
  expect(equipment).toHaveBeenCalledTimes(2);
  expect(matches().queryAllByRole("checkbox")).toHaveLength(0);
});

test("failed lookup can be retried and empty results do not open an analysis", async () => {
  const equipment = jest.fn().mockRejectedValueOnce(new Error("Unavailable"))
    .mockResolvedValueOnce({ values: [], more: false });
  const { input, onSelect } = setup(equipment);
  fireEvent.change(input, { target: { value: "missing" } });
  await debounce();
  expect(screen.getByRole("alert")).toHaveTextContent("Equipment search could not be loaded");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await debounce();
  expect(screen.getByRole("status")).toHaveTextContent("No equipment matches this code.");
  expect(onSelect).not.toHaveBeenCalled();
});
