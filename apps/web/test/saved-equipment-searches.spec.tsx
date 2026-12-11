import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { SavedEquipmentSearches, type SavedEquipmentSearch, type SavedEquipmentSearchGateway } from "../src/features/analysis/application/saved-equipment-searches";
import { AnalysisWorkspace, type AnalysisGateway } from "../src/features/analysis/application/workspace";
import { EquipmentSearch } from "../src/features/analysis/adapters/react/EquipmentSearch";
import { HttpSavedEquipmentSearches } from "../src/features/analysis/adapters/http/saved-equipment-searches";
import type { EquipmentChoice } from "../src/features/analysis/domain/models";

jest.mock("../src/design/components/components.css", () => ({}));
const choices: EquipmentChoice[] = Array.from({ length: 53 }, (_, n) => ({ code: `=01+11.${n % 5}.01-B${n}`, sector: "Hall A", area: "Area A" }));
const saved: SavedEquipmentSearch = { id: "83ff1bf2-313a-4761-8226-b33ca15aa454", name: "Five sensor sections",
  sector: "Hall A", area: "Area A", codes: choices.map(item => item.code), createdAt: "2026-12-04T12:00:00.000Z" };
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
function setup(currentEquipment: EquipmentChoice[] = []) {
  const list = jest.fn().mockResolvedValue([saved]);
  const create = jest.fn().mockResolvedValue(saved), remove = jest.fn().mockResolvedValue(undefined);
  const store = new SavedEquipmentSearches({ list, create, remove });
  const onSelect = jest.fn(), onClose = jest.fn(), report = jest.fn(), equipment = jest.fn();
  const application = new AnalysisWorkspace({ equipment, report } as unknown as AnalysisGateway, undefined, undefined, store);
  const view = render(<EquipmentSearch application={application} currentEquipment={currentEquipment} months={["2026-01", "2026-08"]} onSelect={onSelect} onClose={onClose} />);
  return { list, create, remove, store, onSelect, onClose, report, equipment, ...view };
}
async function expand() {
  await act(async () => {
    fireEvent.click(screen.getByText("Saved searches", { selector: "summary" }));
    await new Promise(resolve => setTimeout(resolve, 10));
  });
}

test("restore keeps all 53 exact identities across five sections and opens only on explicit action", async () => {
  const { list, onSelect, report, equipment } = setup([{ code: "old", sector: "Elsewhere", area: "Other area" }]);
  expect(list).not.toHaveBeenCalled();
  await expand();
  fireEvent.click(screen.getByRole("button", { name: "Load Five sensor sections" }));
  expect(screen.getByRole("button", { name: "Start a new selection" })).toHaveAttribute("aria-pressed", "true");
  expect(within(screen.getByRole("list", { name: "Selected equipment" })).getAllByRole("checkbox")).toHaveLength(53);
  expect(report).not.toHaveBeenCalled(); expect(equipment).not.toHaveBeenCalled(); expect(onSelect).not.toHaveBeenCalled();
  expect(screen.getByText(/Months: Jan 2026, Aug 2026/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Open analysis (53)" }));
  expect(onSelect).toHaveBeenCalledWith(choices);
});
test("save requires a name, retains the draft on failure and refreshes after success", async () => {
  const { create, list, onSelect } = setup(choices);
  fireEvent.click(screen.getByRole("button", { name: "Save this selection" }));
  const name = screen.getByRole("textbox", { name: "Search name" });
  const save = screen.getByRole("button", { name: "Save search (53)" });
  expect(save).toBeDisabled(); fireEvent.change(name, { target: { value: " Five sensor sections " } });
  create.mockRejectedValueOnce(new Error("A saved search already uses this name. Choose another name."));
  await act(async () => { fireEvent.click(save); });
  expect(screen.getByRole("alert")).toHaveTextContent("Choose another name"); expect(name).toHaveValue(" Five sensor sections ");
  expect(screen.getByRole("button", { name: "Open analysis (53)" })).toBeEnabled();
  await act(async () => { fireEvent.click(save); });
  expect(create).toHaveBeenLastCalledWith({ name: saved.name, sector: saved.sector, area: saved.area, codes: saved.codes });
  expect(list).toHaveBeenCalledTimes(1); expect(screen.getByText("Search saved.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Load Five sensor sections" })).toBeEnabled();
  expect(onSelect).not.toHaveBeenCalled();
});
test("saved searches can be filtered and removal requires explicit confirmation, without changing the report", async () => {
  const { remove, list, onSelect } = setup();
  list.mockResolvedValue([saved, { ...saved, id: "other", name: "Other equipment" }]); await expand();
  const filter = screen.getByRole("searchbox", { name: "Filter saved searches" });
  fireEvent.change(filter, { target: { value: "five" } });
  expect(screen.queryByRole("button", { name: "Load Other equipment" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Remove saved search Five sensor sections" }));
  fireEvent.click(screen.getByRole("button", { name: "Cancel" })); expect(remove).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Remove saved search Five sensor sections" }));
  remove.mockRejectedValueOnce(new Error("Unavailable"));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Remove" })); });
  expect(screen.getByRole("alert")).toHaveTextContent("could not be removed");
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Remove" })); });
  expect(remove).toHaveBeenLastCalledWith(saved.id); expect(screen.getByText("No saved searches match this name.")).toBeInTheDocument();
  expect(onSelect).not.toHaveBeenCalled(); expect(screen.getByRole("button", { name: "Save this selection" })).toBeDisabled();
});
test("a failed saved-search read can be retried while a single-equipment draft stays usable", async () => {
  const { list, onSelect } = setup(choices.slice(0, 1)); list.mockRejectedValueOnce(new Error("offline"));
  await expand(); expect(screen.getByRole("alert")).toHaveTextContent("could not be loaded");
  expect(screen.getByRole("button", { name: "Save this selection" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Open analysis (1)" })).toBeEnabled();
  await act(async () => { fireEvent.click(within(screen.getByRole("alert")).getByRole("button", { name: "Reload saved searches" })); });
  expect(screen.getByRole("button", { name: "Load Five sensor sections" })).toBeEnabled(); expect(onSelect).not.toHaveBeenCalled();
});
test("the use case rejects ambiguous or unbounded sets before writing to the gateway", async () => {
  const create = jest.fn(); const store = new SavedEquipmentSearches({ create } as unknown as SavedEquipmentSearchGateway);
  for (const [name, selected] of [["", choices], ["a".repeat(81), choices], ["Set", []],
    ["Set", Array(101).fill(choices[0])], ["Set", [choices[0], choices[0]]],
    ["Set", [choices[0], { ...choices[1], area: "Elsewhere" }]]] as [string, EquipmentChoice[]][])
    expect(() => store.save(name, selected)).toThrow("1 to 100");
  expect(create).not.toHaveBeenCalled();
  await store.save(" Set ", choices); expect(create.mock.calls[0][0].codes).toHaveLength(53);
});
test("HTTP persistence uses actor-scoped server routes and sanitized conflict messages", async () => {
  const original = globalThis.fetch;
  const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => [saved] });
  globalThis.fetch = fetchMock;
  try {
    const gateway = new HttpSavedEquipmentSearches(); await gateway.list();
    fetchMock.mockResolvedValue({ ok: true, json: async () => saved });
    const { id, createdAt, ...input } = saved; await gateway.create(input); await gateway.remove(id);
    const calls = fetchMock.mock.calls as unknown as [string, RequestInit][];
    expect(calls.map(([url]) => url)).toEqual(["/api/v1/analytics/equipment-searches", "/api/v1/analytics/equipment-searches", `/api/v1/analytics/equipment-searches/${id}/remove`]);
    expect(calls.map(([, request]) => request.credentials)).toEqual(["same-origin", "same-origin", "same-origin"]);
    expect(JSON.parse(String(calls[1][1].body))).toEqual(input);
    fetchMock.mockResolvedValue({ ok: false, status: 409, json: async () => ({ code: "saved_search_limit", detail: "private diagnostics" }) });
    await expect(gateway.create(input)).rejects.toThrow("50 saved searches");
  } finally { globalThis.fetch = original; }
});

test("a single equipment selection can be saved repeatedly under distinct names", async () => {
  const { create, list, onSelect } = setup(choices.slice(0, 1));
  for (const name of ["First search", "Second search"]) {
    fireEvent.click(screen.getByRole("button", { name: "Save this selection" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Search name" }), { target: { value: name } });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Save search (1)" })); });
    expect(create).toHaveBeenLastCalledWith({ name, sector: choices[0].sector, area: choices[0].area, codes: [choices[0].code] });
    expect(screen.getByRole("button", { name: "Save this selection" })).toBeEnabled();
  }
  expect(create).toHaveBeenCalledTimes(2); expect(list).toHaveBeenCalledTimes(2);
  expect(onSelect).not.toHaveBeenCalled();
});
