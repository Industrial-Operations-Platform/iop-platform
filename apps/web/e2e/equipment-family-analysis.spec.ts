import { expect, test } from "@playwright/test";
import { installDesktopConsistencyFixture } from "./desktop-consistency-fixture";
import { familyDates, familyReport, familySelection } from "../test/fixtures/equipment-family";
import type { ReportRequest } from "../src/features/analysis/domain/models";
import { german } from "../src/localization/de";

for (const scenario of [
  { width: 1440, language: "en", appearance: "light" },
  { width: 375, language: "de", appearance: "dark" },
  { width: 320, language: "en", appearance: "light" },
]) test(`focused family analysis at ${scenario.width}px in ${scenario.language}`, async ({ page }, info) => {
  const translate = (source: string) => scenario.language === "de" ? german[source] ?? source : source;
  await page.setViewportSize({ width: scenario.width, height: 1000 });
  await page.addInitScript(({ language, appearance }) => {
    localStorage.setItem("iop.language", language); localStorage.setItem("iop.appearance", appearance);
  }, scenario);
  await installDesktopConsistencyFixture(page);
  const errors: string[] = [], requests: ReportRequest[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/api/v1/analytics/availability", route => route.fulfill({ json: {
    dates: familyDates, latestDate: "2026-11-08", revision: "r1", siteTimeZone: "Europe/Zurich",
  } }));
  await page.route("**/api/v1/analytics/report", route => {
    const request: ReportRequest = route.request().postDataJSON(); requests.push(request);
    return route.fulfill({ json: familyReport(request) });
  });
  await page.route("**/api/v1/analytics/equipment-search", route => route.fulfill({ json: {
    values: familySelection.filters!.equipment.map(code => ({ code, sector: "Hall A", area: "Area A" })), more: false,
  } }));
  await page.goto("/");
  await page.getByRole("navigation", { name: translate("Main navigation"), exact: true })
    .getByRole("button", { name: translate("Data analysis"), exact: true }).click();
  await expect(page.locator(".analysis-filters summary")).toBeVisible();
  await page.getByRole("button", { name: translate("Find equipment"), exact: true }).click();
  const dialog = page.getByRole("dialog", { name: translate("Find equipment"), exact: true });
  await dialog.getByRole("searchbox").fill("=ZONE-");
  const prefix = dialog.getByRole("button", { name: translate("Select prefix: {0}").replace("{0}", "=ZONE-"), exact: true });
  await expect(prefix).toBeEnabled(); await prefix.click();
  await dialog.getByRole("button", { name: translate("Open analysis ({0})").replace("{0}", "3"), exact: true }).click();
  const detail = page.locator(".analysis-family-detail");
  await expect(detail.getByRole("heading", { name: translate("Equipment family detail"), exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: translate("Group behavior by reporting period"), exact: true })).toHaveCount(0);
  const metric = (label: string) => detail.locator(".iop-panel--metric").filter({
    has: page.locator(".iop-metric-label", { hasText: translate(label) }),
  }).locator("strong");
  await expect(metric("Total frequency")).toHaveText("10");
  await expect(metric("Accumulated alarm minutes")).toHaveText("20");
  await expect(metric("Equipment with activity")).toHaveText("2 / 3");
  await expect(metric("Days with activity")).toHaveText("2 / 3");
  const table = detail.getByRole("table", { name: translate("All selected equipment · current period"), exact: true });
  await expect(table).toHaveCount(0);
  await detail.getByText(translate('Individual equipment contributions'), { exact: true }).click();
  await expect(table.locator("tbody tr")).toHaveCount(3);
  await expect(table.getByRole("row", { name: /=ZONE-M1/ }).locator("td")).toHaveText(["4", "20", "40%", "100%", "5"]);
  await expect(table.getByRole("row", { name: /=ZONE-IDLE/ }).locator("td").first()).toHaveText("0");
  await expect(detail.locator(".analysis-equipment-insights .analysis-plot svg")).toBeVisible();
  if (scenario.width <= 375) {
    expect(await table.evaluate(element => element.parentElement!.scrollWidth > element.parentElement!.clientWidth)).toBe(true);
    expect((await table.getByRole("columnheader", { name: translate("Equipment code"), exact: true }).boundingBox())!.width).toBeGreaterThan(85);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: info.outputPath("family-overview.png"), fullPage: true });

  await detail.locator(".analysis-family-data summary").click();
  const daily = detail.getByRole("table", { name: translate("Daily family totals"), exact: true });
  await expect(daily.locator("tbody tr")).toHaveCount(3);
  await expect(daily).not.toContainText("2026-11-08");
  await daily.getByRole("button", { name: "2026-11-02", exact: true }).click();
  await expect(detail.getByRole("heading", { name: translate("Combined family totals · {0}").replace("{0}", "2026-11-02"), exact: true })).toBeVisible();
  await expect(metric("Total frequency")).toHaveText("8");
  await expect(table.getByRole("row", { name: /=ZONE-M1/ }).locator("td")).toHaveText(["4", "20", "50%", "100%", "5"]);
  await expect.poll(() => requests.some(request => request.from === "2026-11-02" && request.toExclusive === "2026-11-03" && request.dimension === "equipment" && request.revision === "r1")).toBe(true);
  await detail.getByLabel(translate("Family reporting day"), { exact: true }).fill("2026-11-04");
  await expect(metric("Total frequency")).toHaveText("0");
  await expect(metric("Equipment with activity")).toHaveText("0 / 3");
  await expect(detail.getByRole("heading", { name: translate("No matching records"), exact: true })).toBeVisible();
  await detail.getByRole("combobox", { name: translate("Inspect period"), exact: true }).selectOption("month");
  await expect(metric("Total frequency")).toHaveText("10");
  await expect(detail.getByRole("combobox", { name: translate("Family month"), exact: true })).toHaveValue("2026-11");
  await detail.getByRole("combobox", { name: translate("Inspect period"), exact: true }).selectOption("day");
  await detail.getByLabel(translate("Family reporting day"), { exact: true }).fill("2026-11-02");
  await expect(metric("Total frequency")).toHaveText("8");
  await page.screenshot({ path: info.outputPath("family-specific-day.png"), fullPage: true });
  await table.getByRole("button", { name: "=ZONE-M1", exact: true }).click();
  const action = page.getByRole('dialog', { name: translate('Equipment action'), exact: true });
  await expect(action).toContainText('=ZONE-M1');
  await action.getByRole('button', { name: translate('Analyze this equipment'), exact: true }).click();
  await expect(detail).toHaveCount(0);
  await expect(page.getByRole("heading", { name: translate("Equipment detail") + " · =ZONE-M1", exact: true })).toBeVisible();
  expect(requests.at(-1)).toMatchObject({ from: "2026-11-02", toExclusive: "2026-11-03", filters: { equipment: ["=ZONE-M1"] } });
  await page.getByRole('button', { name: translate('Back to general analysis'), exact: true }).click();
  await expect(detail).toBeVisible();
  await expect(detail.getByLabel(translate('Family reporting day'), { exact: true })).toHaveValue('2026-11-02');
  await expect(metric('Total frequency')).toHaveText('8');
  await detail.getByText(translate('Individual equipment contributions'), { exact: true }).click();
  await expect(table.locator('tbody tr')).toHaveCount(3);
  expect(errors).toEqual([]);
});
