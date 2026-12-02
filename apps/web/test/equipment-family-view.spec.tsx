import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { AnalysisWorkspace, type AnalysisGateway } from "../src/features/analysis/application/workspace";
import { EquipmentFamilyAnalysis } from "../src/features/analysis/adapters/react/EquipmentFamilyAnalysis";
import type { Report, ReportRequest } from "../src/features/analysis/domain/models";
import { familyReport, familySelection } from "./fixtures/equipment-family";
import { EquipmentGroupSummary } from "../src/features/analysis/adapters/react/EquipmentGroupSummary";
import { SitEquipmentInterpreter } from "../src/features/analysis/adapters/hitliste/sit-designation";
import { setLanguage } from "../src/localization/i18n";

jest.mock("../src/features/analysis/adapters/react/Plot", () => ({ Plot: () => <div /> }));
async function setup() {
  const read = jest.fn(async (request: ReportRequest) => familyReport(request));
  const application = new AnalysisWorkspace({ report: read } as unknown as AnalysisGateway);
  const report = await application.report(familySelection);
  const onEquipment = jest.fn();
  render(<EquipmentFamilyAnalysis report={report} application={application} onEquipment={onEquipment} />);
  return { read, onEquipment };
}
const contributions = () => within(screen.getByRole("table", { name: "All selected equipment · current period" }));

test("unclassified component reference data is preserved even when it matches a translated UI label", () => {
  setLanguage("de");
  try {
    const application = new AnalysisWorkspace({} as AnalysisGateway, undefined, new SitEquipmentInterpreter());
    render(<EquipmentGroupSummary application={application} grouping="component" onGrouping={jest.fn()}
      members={[{ code: "Source codes", frequency: 1, seconds: 60 }]} />);
    expect(screen.getByRole("rowheader", { name: "Source codes" })).toBeInTheDocument();
  } finally { setLanguage("en"); }
});

test("family period controls update full individual totals and drill into that exact reporting day", async () => {
  const { onEquipment } = await setup();
  expect(contributions().getByRole("row", { name: /=ZONE-IDLE/ })).toHaveTextContent("0");
  fireEvent.change(screen.getByRole("combobox", { name: "Inspect period" }), { target: { value: "month" } });
  await screen.findByRole("heading", { name: "Combined family totals · 2026-11" });
  expect(contributions().getByRole("row", { name: /=ZONE-S1/ })).toHaveTextContent("60%");
  fireEvent.change(screen.getByRole("combobox", { name: "Inspect period" }), { target: { value: "day" } });
  await screen.findByRole("heading", { name: "Combined family totals · 2026-11-04" });
  expect(screen.getByRole("heading", { name: "No matching records" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Family reporting day"), { target: { value: "2026-11-02" } });
  await screen.findByRole("heading", { name: "Combined family totals · 2026-11-02" });
  expect(contributions().getByRole("row", { name: /=ZONE-M1/ })).toHaveTextContent("100%");
  fireEvent.click(contributions().getByRole("button", { name: "=ZONE-M1" }));
  expect(onEquipment).toHaveBeenCalledWith("=ZONE-M1", expect.objectContaining({ from: "2026-11-02", toExclusive: "2026-11-03", revision: "r1" }));
});

test("late period responses cannot replace the current day", async () => {
  const { read } = await setup();
  let complete!: (report: Report) => void;
  read.mockImplementationOnce(() => new Promise(resolve => { complete = resolve; }));
  fireEvent.change(screen.getByRole("combobox", { name: "Inspect period" }), { target: { value: "day" } });
  await screen.findByRole("status");
  fireEvent.change(screen.getByLabelText("Family reporting day"), { target: { value: "2026-11-02" } });
  await screen.findByRole("heading", { name: "Combined family totals · 2026-11-02" });
  await act(async () => complete(familyReport({ ...familySelection, from: "2026-11-04", toExclusive: "2026-11-05" })));
  expect(screen.queryByRole("heading", { name: "Combined family totals · 2026-11-04" })).not.toBeInTheDocument();
});

test("period failures support retry; missing dates and revision changes never show fabricated totals", async () => {
  const { read } = await setup();
  read.mockRejectedValueOnce(new Error("unavailable"));
  fireEvent.change(screen.getByRole("combobox", { name: "Inspect period" }), { target: { value: "month" } });
  await screen.findByRole("alert");
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await screen.findByRole("heading", { name: "Combined family totals · 2026-11" });
  fireEvent.change(screen.getByRole("combobox", { name: "Inspect period" }), { target: { value: "day" } });
  await screen.findByLabelText("Family reporting day");
  fireEvent.change(screen.getByLabelText("Family reporting day"), { target: { value: "2026-11-05" } });
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Choose an eligible imported reporting day."));
  read.mockImplementationOnce(async request => familyReport(request, "r2"));
  fireEvent.change(screen.getByLabelText("Family reporting day"), { target: { value: "2026-11-03" } });
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Family period could not be loaded"));
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
});
