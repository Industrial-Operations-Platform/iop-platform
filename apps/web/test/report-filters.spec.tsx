import { act, fireEvent, render, screen } from "@testing-library/react";
import type { Report, ReportRequest } from "../src/features/analysis/domain/models";
import { ReportFilters } from "../src/features/analysis/adapters/react/ReportFilters";
import { historySelection } from "../src/features/analysis/application/workspace";

jest.mock("../src/design/components/components.css", () => ({}));

const selection = { ...historySelection(["2026-07-01"])!, months: ["2026-07"] };
const months = ["2026-05", "2026-06", "2026-07"];
function monthCheckbox(name: string) {
  const trigger = screen.getByRole("button", { name: "Choose months" });
  if (trigger.getAttribute("aria-expanded") !== "true") fireEvent.click(trigger);
  return screen.getByRole("checkbox", { name });
}

test.each([1, 2, 3, 4, 5])(
  "view %i compares nonconsecutive months and prevents empty selection",
  (view) => {
    const onApply = jest.fn();
    const { container } = render(
      <ReportFilters
        selection={selection}
        months={months}
        view={view}
        report={null}
        onApply={onApply}
      />,
    );
    container.querySelector("details")!.open = true;
    expect(container.querySelector('input[type="date"]')).toBeNull();
    fireEvent.click(monthCheckbox("May 2026"));
    fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
    expect(onApply).toHaveBeenLastCalledWith(
      expect.objectContaining({
        months: ["2026-05", "2026-07"],
        from: "2026-05-01",
        toExclusive: "2026-08-01",
      }),
    );
    fireEvent.click(monthCheckbox("May 2026"));
    fireEvent.click(monthCheckbox("July 2026"));
    expect(
      screen.getByRole("button", { name: "Apply filters" }),
    ).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Select at least one month",
    );
  },
);

test("clear is outside the collapsed panel and resets month, dimension and draft filters", () => {
  const onApply = jest.fn();
  const { container } = render(
    <ReportFilters
      selection={{ ...selection, search: "Jam", filters: { sector: ["A"] } }}
      months={months}
      view={2}
      report={null}
      onApply={onApply}
    />,
  );
  const details = container.querySelector("details")!;
  const clear = screen.getByRole("button", { name: "Clear filters" });
  expect(details.open).toBe(false);
  expect(details.contains(clear)).toBe(false);
  expect(clear).toBeVisible();
  fireEvent.click(clear);
  expect(details.open).toBe(false);
  expect(onApply).toHaveBeenLastCalledWith(
    expect.objectContaining({ months, filters: {}, search: "", page: 1 }),
  );
  details.open = true;
  monthCheckbox("May 2026");
  expect(
    screen
      .getAllByRole("checkbox")
      .filter(input => !(input as HTMLInputElement).disabled)
      .every((input) => (input as HTMLInputElement).checked),
  ).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
  expect(onApply).toHaveBeenLastCalledWith(
    expect.objectContaining({ months, filters: {}, search: "" }),
  );
});

function reportFor(request: ReportRequest, options: Report["options"]): Report {
  return { selection: request, options } as Report;
}

test('multi-equipment filters show the complete count, preserve the set and keep real codes distinct from the summary', () => {
  const codes = ['__selected_equipment__', 'SENSOR-2'];
  const initial = { ...selection, filters: { sector: ['Hall A'], area: ['Area A'], equipment: codes, message: ['Jam'] } };
  const onApply = jest.fn(), { container } = render(<ReportFilters selection={initial} months={months} view={5}
    report={reportFor(initial, { equipment: codes })} onApply={onApply}/>);
  container.querySelector('details')!.open = true;
  const equipment = screen.getByRole('combobox', { name: 'Betriebsmittelkennzeichen filter' }) as HTMLSelectElement;
  expect(equipment.selectedOptions[0].textContent).toBe('2 selected');
  expect(equipment.value).not.toBe(codes[0]);
  expect(screen.getByRole('option', { name: '2 selected' })).toBeDisabled();
  expect(screen.getByRole('group', { name: 'Numeric filters' })).toContainElement(screen.getByLabelText('Frequency filter'));
  expect(screen.getByLabelText('Duration (seconds) filter')).toHaveAttribute('inputmode', 'decimal');
  fireEvent.change(screen.getByLabelText('Frequency filter'), { target: { value: '3' } });
  fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
  expect(onApply).toHaveBeenLastCalledWith(expect.objectContaining({ filters: { ...initial.filters, frequency: ['3'] } }));
  fireEvent.change(equipment, { target: { value: codes[0] } });
  expect(equipment).toHaveValue(codes[0]);
  fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
  expect(onApply).toHaveBeenLastCalledWith(expect.objectContaining({ filters: { sector: ['Hall A'], area: ['Area A'], equipment: [codes[0]] } }));
  fireEvent.change(equipment, { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
  expect(onApply).toHaveBeenLastCalledWith(expect.objectContaining({ filters: { sector: ['Hall A'], area: ['Area A'] } }));
});


const dropdown = (field: string) => screen.getByRole("combobox", { name: field + " filter" });
function mount(initial: ReportRequest, loadOptions: (request: ReportRequest) => Promise<Report>) {
  const onApply = jest.fn();
  const options = { sector: ["A", "B"], area: ["Area A", "Area B"], equipment: ["=EQ"], message: ["Jam"] };
  const { container } = render(<ReportFilters selection={initial} months={months} view={5}
    report={reportFor(initial, options)} loadOptions={loadOptions} onApply={onApply} />);
  container.querySelector("details")!.open = true;
  return onApply;
}
test("month and numeric drafts stay local and preserve every criterion until Apply", async () => {
  jest.useFakeTimers();
  try {
    const filters = { sector: ["A"], area: ["Area A"], equipment: ["=EQ"], duration: ["60"] };
    const initial = { ...selection, filters, search: "Jam", metric: "duration" as const, period: "week" as const };
    const loadOptions = jest.fn(async (request: ReportRequest) => reportFor(request, {}));
    const onApply = mount(initial, loadOptions);
    fireEvent.change(screen.getByLabelText("Duration (seconds) filter"), { target: { value: "120" } });
    fireEvent.click(monthCheckbox("May 2026"));
    fireEvent.click(monthCheckbox("July 2026"));
    await act(async () => { jest.advanceTimersByTime(1000); });
    expect(loadOptions).not.toHaveBeenCalled();
    expect(dropdown("Bereich")).toHaveValue("Area A");
    expect(dropdown("Bereich")).toBeEnabled();
    expect(screen.queryByRole("status")).toBeNull();
    expect(onApply).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Apply filters" })); });
    expect(loadOptions).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ months: ["2026-05"],
      filters: { ...filters, duration: ["120"] }, search: "Jam", metric: "duration", period: "week", page: 1 }));
  } finally { jest.useRealTimers(); }
});
test("optional suggestions never block Apply, which completes unique ancestors", async () => {
  jest.useFakeTimers();
  try {
    const pending: { request: ReportRequest; resolve: (report: Report) => void }[] = [];
    const loadOptions = jest.fn((request: ReportRequest) => new Promise<Report>(resolve => pending.push({ request, resolve })));
    const onApply = mount({ ...selection, filters: {} }, loadOptions);
    fireEvent.change(dropdown("Betriebsmittelkennzeichen"), { target: { value: "=EQ" } });
    await act(async () => { jest.advanceTimersByTime(150); });
    expect(screen.getByRole("button", { name: "Apply filters" })).toBeEnabled();
    expect(onApply).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
    expect(screen.getByRole("status")).toHaveTextContent("Applying filters");
    expect(screen.getByRole("button", { name: "Apply filters" })).toBeDisabled();
    await act(async () => { pending[1].resolve({ ...reportFor(pending[1].request, {}),
      filterAncestors: { sector: ["A"], area: ["Area A"] } }); });
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ filters: { equipment: ["=EQ"], sector: ["A"], area: ["Area A"] } }));
  } finally { jest.useRealTimers(); }
});
test("failed explicit submissions retain criteria and can be retried, including empty results", async () => {
  const initial = { ...selection, filters: { area: ["Area A"] } };
  const loadOptions = jest.fn<Promise<Report>, [ReportRequest]>().mockRejectedValueOnce(new Error("offline"))
    .mockImplementation(async request => reportFor(request, {}));
  const onApply = mount(initial, loadOptions);
  fireEvent.click(monthCheckbox("May 2026"));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Apply filters" })); });
  expect(screen.getByRole("alert")).toHaveTextContent("Could not validate");
  expect(dropdown("Bereich")).toHaveValue("Area A");
  expect(onApply).not.toHaveBeenCalled();
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Apply filters" })); });
  expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ months: ["2026-05", "2026-07"], filters: initial.filters }));
});
test("changed drafts and reset invalidate in-flight Apply and old suggestions", async () => {
  jest.useFakeTimers();
  try {
    const pending: { request: ReportRequest; resolve: (report: Report) => void }[] = [];
    const loadOptions = jest.fn((request: ReportRequest) => new Promise<Report>(resolve => pending.push({ request, resolve })));
    const onApply = mount({ ...selection, filters: {} }, loadOptions);
    fireEvent.change(dropdown("Bereich"), { target: { value: "Area A" } });
    await act(async () => { jest.advanceTimersByTime(150); });
    fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
    fireEvent.click(monthCheckbox("May 2026"));
    await act(async () => { pending[1].resolve(reportFor(pending[1].request, {}));
      pending[0].resolve({ ...reportFor(pending[0].request, {}), filterAncestors: { sector: ["B"] } }); });
    expect(onApply).not.toHaveBeenCalled();
    expect(dropdown("Sector / Halle")).toHaveValue("");
    fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    await act(async () => { pending[2].resolve(reportFor(pending[2].request, {})); });
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenLastCalledWith(expect.objectContaining({ months, filters: {} }));
  } finally { jest.useRealTimers(); }
});
test("changing a parent still clears descendants immediately", () => {
  mount({ ...selection, filters: { sector: ["A"], area: ["Area A"], equipment: ["=EQ"] } }, jest.fn());
  fireEvent.change(dropdown("Sector / Halle"), { target: { value: "B" } });
  expect(dropdown("Bereich")).toHaveValue("");
  expect(dropdown("Betriebsmittelkennzeichen")).toHaveValue("");
  expect(screen.getByRole("button", { name: "Apply filters" })).toBeEnabled();
});
