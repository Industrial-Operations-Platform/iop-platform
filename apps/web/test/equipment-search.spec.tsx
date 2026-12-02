import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { AnalysisWorkspace, type AnalysisGateway } from "../src/features/analysis/application/workspace";
import { EquipmentSearch } from "../src/features/analysis/adapters/react/EquipmentSearch";
import type { EquipmentSearchResult } from "../src/features/analysis/domain/models";

jest.mock("../src/design/components/components.css", () => ({}));
const choice = { code: "SPACE-S1", sector: "Hall A", area: "Area A" };
const motor = { ...choice, code: "SPACE-M1" };
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());
function setup(equipment: jest.Mock) {
  const onSelect = jest.fn(), onClose = jest.fn(), report = jest.fn();
  const application = new AnalysisWorkspace({ equipment, report } as unknown as AnalysisGateway);
  render(<EquipmentSearch application={application} months={["2026-11"]} onSelect={onSelect} onClose={onClose} />);
  return { input: screen.getByRole("searchbox"), onSelect, onClose, report };
}
const debounce = () => act(async () => { jest.advanceTimersByTime(250); });
const matches = () => within(screen.getByRole("list", { name: "Matching equipment" }));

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
