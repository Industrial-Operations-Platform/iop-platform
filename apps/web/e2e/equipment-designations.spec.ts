import { expect, test } from "@playwright/test";
import { installDesktopConsistencyFixture } from "./desktop-consistency-fixture";
import { familyDates, familyReport } from "../test/fixtures/equipment-family";
import type { ReportRequest } from "../src/features/analysis/domain/models";
import { german } from "../src/localization/de";

const sensor = "=01+11.07.01-B130.2", motor = "=01+11_07_01-M1:A1";
const scanner = "=01+11.07.01-SC2", contactor = "=01+11.07.01-KM2";
const sourceCodes: Record<string, string> = { "=ZONE-S1": sensor, "=ZONE-M1": motor, "=ZONE-IDLE": scanner };
const choices = [sensor, motor, scanner, contactor].map(code => ({ code, sector: "Hall A", area: "Area A" }));

for (const scenario of [
  { width: 1440, language: "en", appearance: "light" },
  { width: 375, language: "de", appearance: "dark" },
  { width: 320, language: "en", appearance: "light" },
]) test(`source designation grouping at ${scenario.width}px in ${scenario.language}`, async ({ page }, info) => {
  const translate = (source: string) => scenario.language === "de" ? german[source] ?? source : source;
  await page.setViewportSize({ width: scenario.width, height: 1000 });
  await page.addInitScript(({ language, appearance }) => {
    localStorage.setItem("iop.language", language); localStorage.setItem("iop.appearance", appearance);
  }, scenario);
  await installDesktopConsistencyFixture(page);
  const errors: string[] = [], searches: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/api/v1/session/context", route => route.fulfill({ json: {
    enabled: true, authentication: "password", canImport: true, canAdminister: true, canReadAnalytics: true,
    user: { id: "admin", name: "Morgan Administrator", profile: "administrator" }, users: [],
    scope: { organizationId: "local-org", siteId: "local-site", sourceId: "hitliste", siteTimeZone: "Europe/Zurich" },
  } }));
  await page.route("**/api/v1/analytics/availability", route => route.fulfill({ json: {
    dates: familyDates, latestDate: "2026-11-08", revision: "r1", siteTimeZone: "Europe/Zurich",
  } }));
  await page.route("**/api/v1/analytics/report", route => {
    const selection: ReportRequest = route.request().postDataJSON();
    const fixtureSelection = { ...selection, filters: { ...selection.filters,
      equipment: selection.filters?.equipment?.map(code => Object.keys(sourceCodes).find(original => sourceCodes[original] === code) ?? code) ?? [],
    } };
    const report = familyReport(fixtureSelection);
    const groups = report.groups.map(row => ({ ...row, key: sourceCodes[row.key] ?? row.key }));
    return route.fulfill({ json: { ...report, selection, groups, frequencyGroups: groups, durationGroups: groups,
      options: { ...report.options, equipment: choices.map(choice => choice.code) } } });
  });
  await page.route("**/api/v1/analytics/equipment-search", route => {
    const { search } = route.request().postDataJSON(); searches.push(search);
    const values = search === "=01+11.07.01" ? [choices[0], choices[2], choices[3],
      { ...choices[0], code: "=01+11.07.010-M9" }, { ...choices[0], code: "=02+11.07.01-M9" }] :
      search === "=01+11_07_01" ? [choices[1]] : [choices[0]];
    return route.fulfill({ json: { values, more: false } });
  });
  await page.goto("/");
  await page.getByRole("navigation", { name: translate("Main navigation"), exact: true })
    .getByRole("button", { name: translate("Data analysis"), exact: true }).click();
  await expect(page.locator(".analysis-filters summary")).toBeVisible();
  await page.getByRole("button", { name: translate("Find equipment"), exact: true }).click();
  const dialog = page.getByRole("dialog", { name: translate("Find equipment"), exact: true });
  await dialog.getByRole("searchbox").fill(sensor);
  const matches = dialog.getByRole("list", { name: translate("Matching equipment"), exact: true });
  await expect(matches).toContainText(translate("Photoelectric / proximity sensor / PPI"));
  await matches.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: translate("Select same place"), exact: true }).click();
  const selected = dialog.getByRole("list", { name: translate("Selected equipment"), exact: true });
  await expect(selected.getByRole("checkbox")).toHaveCount(4);
  await expect(selected).toContainText(translate("Motor contactor"));
  await expect(selected).toContainText(translate("Scanner / code reader"));
  expect(searches).toContain("=01+11_07_01");
  await dialog.screenshot({ path: info.outputPath("interpreted-place-selection.png") });
  await dialog.getByRole("button", { name: translate("Open analysis ({0})").replace("{0}", "4"), exact: true }).click();
  const detail = page.locator(".analysis-family-detail");
  const grouped = detail.getByRole("table", { name: translate("Grouped equipment totals · current period"), exact: true });
  await expect(grouped).toHaveCount(0);
  await detail.getByText(translate('Place and component summaries'), { exact: true }).click();
  await expect(grouped.locator("tbody tr")).toHaveCount(1);
  await expect(grouped.locator("tbody th")).toHaveText("=01+11.07.01");
  await expect(grouped.locator("tbody td")).toHaveText(["4", "10", "20", "100%", "100%"]);
  const grouping = detail.getByRole("combobox", { name: translate("Summarise by"), exact: true });
  await grouping.selectOption("class");
  await expect(grouped.locator("tbody tr")).toHaveCount(4);
  await expect(grouped).toContainText("KM · " + translate("Motor contactor"));
  await expect(grouped).toContainText("B · " + translate("Photoelectric / proximity sensor / PPI"));
  const individuals = detail.getByRole("table", { name: translate("All selected equipment · current period"), exact: true });
  await expect(individuals).toHaveCount(0);
  await detail.getByText(translate('Individual equipment contributions'), { exact: true }).click();
  await expect(individuals.locator("tbody tr")).toHaveCount(4);
  if (scenario.width <= 375)
    expect(await individuals.evaluate(element => element.parentElement!.scrollWidth > element.parentElement!.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: info.outputPath("component-class-totals.png"), fullPage: true });
  await detail.getByRole("combobox", { name: translate("Inspect period"), exact: true }).selectOption("day");
  await detail.getByLabel(translate("Family reporting day"), { exact: true }).fill("2026-11-02");
  await expect(detail.getByRole("heading", { name: translate("Combined family totals · {0}").replace("{0}", "2026-11-02"), exact: true })).toBeVisible();
  await expect(grouping).toHaveValue("class");
  await expect(grouped.getByRole("row", { name: new RegExp("^M · " + translate("Motor")) }).locator("td")).toHaveText(["1", "4", "20", "50%", "100%"]);
  await individuals.getByRole("button", { name: motor, exact: true }).click();
  await page.getByRole('dialog', { name: translate('Equipment action'), exact: true }).getByRole('button', { name: translate('Analyze this equipment'), exact: true }).click();
  await expect(detail).toHaveCount(0);
  const single = page.locator(".analysis-equipment-detail");
  await expect(single).toContainText(translate("Sequence number"));
  await expect(single).toContainText("11_07_01");
  await expect(single).toContainText("M1");
  await expect(single).toContainText("A1");
  await page.screenshot({ path: info.outputPath("interpreted-equipment-detail.png"), fullPage: true });
  expect(errors).toEqual([]);
});
