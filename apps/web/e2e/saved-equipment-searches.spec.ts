import { expect, test } from "@playwright/test";
import { installDesktopConsistencyFixture } from "./desktop-consistency-fixture";
import { familyDates, familyReport } from "../test/fixtures/equipment-family";
import type { ReportRequest } from "../src/features/analysis/domain/models";
import type { SavedEquipmentSearch } from "../src/features/analysis/application/saved-equipment-searches";
import { german } from "../src/localization/de";

const choices = Array.from({ length: 53 }, (_, n) => ({ code: `=01+11.${n % 5}.01-B${n}`, sector: "Hall A", area: "Area A" }));
for (const scenario of [
  { width: 1440, language: "en", appearance: "light" },
  { width: 1280, language: "de", appearance: "light" },
  { width: 375, language: "de", appearance: "dark" },
  { width: 320, language: "en", appearance: "light" },
]) test(`save and reopen 53 sensors across five sections at ${scenario.width}px in ${scenario.language}`, async ({ page }, info) => {
  const translate = (source: string) => scenario.language === "de" ? german[source] ?? source : source;
  const text = (source: string, value: string | number) => translate(source).replace("{0}", String(value));
  await page.setViewportSize({ width: scenario.width, height: 720 });
  await page.addInitScript(value => { localStorage.setItem("iop.language", value.language); localStorage.setItem("iop.appearance", value.appearance); }, scenario);
  const fixture = await installDesktopConsistencyFixture(page), requests: ReportRequest[] = [], errors: string[] = [];
  let saved: SavedEquipmentSearch[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/api/v1/analytics/availability", route => route.fulfill({ json: { dates: familyDates, latestDate: "2026-11-08", revision: "r1", siteTimeZone: "Europe/Zurich" } }));
  await page.route("**/api/v1/analytics/report", route => {
    const selection: ReportRequest = route.request().postDataJSON(); requests.push(selection);
    const report = familyReport(selection);
    if (selection.filters?.equipment?.length) {
      const groups = selection.filters.equipment.map(key => ({ key, frequency: 2, seconds: 90, minutes: 1.5, records: 1 }));
      const totals = { frequency: groups.length * 2, seconds: groups.length * 90, minutes: groups.length * 1.5, records: groups.length };
      Object.assign(report, { groups, frequencyGroups: groups, durationGroups: groups, groupCount: groups.length, totals,
        timeline: [{ ...totals, key: "", period: "2026-11-02" }], recordCount: groups.length,
        options: { ...report.options, equipment: choices.map(item => item.code) } });
    }
    return route.fulfill({ json: report });
  });
  await page.route("**/api/v1/analytics/equipment-search", route => {
    const search = route.request().postDataJSON().search;
    return route.fulfill({ json: { values: choices.filter(item => item.code.includes(search)), more: false } });
  });
  await page.route("**/api/v1/analytics/equipment-searches", route => {
    if (route.request().method() === "GET") return route.fulfill({ json: saved });
    const value = { ...route.request().postDataJSON(), id: `83ff1bf2-313a-4761-8226-${String(saved.length + 1).padStart(12, "0")}`, createdAt: "2026-12-04T12:00:00.000Z" };
    saved.push(value); return route.fulfill({ status: 201, json: value });
  });
  await page.route("**/api/v1/analytics/equipment-searches/*/remove", route => {
    saved = []; return route.fulfill({ status: 201, json: { removed: true } });
  });
  const navigate = async () => {
    await page.getByRole("navigation", { name: translate("Main navigation"), exact: true })
      .getByRole("button", { name: translate("Data analysis"), exact: true }).click();
    await page.getByRole("button", { name: translate("Find equipment"), exact: true }).click();
  };
  await page.goto("/"); await navigate();
  const dialog = page.getByRole("dialog", { name: translate("Find equipment"), exact: true });
  const input = dialog.getByRole("searchbox", { name: translate("Equipment code"), exact: true });
  for (let section = 0; section < 5; section++) {
    const prefix = `=01+11.${section}.`;
    await input.fill(prefix);
    await expect(dialog.getByRole("list", { name: translate("Matching equipment"), exact: true }).getByRole("checkbox"))
      .toHaveCount(choices.filter(item => item.code.includes(prefix)).length);
    await dialog.getByRole("button", { name: text("Select prefix: {0}", prefix), exact: true }).click();
  }
  const open = dialog.getByRole("button", { name: text("Open analysis ({0})", 53), exact: true });
  await expect(open).toBeEnabled();
  await dialog.getByRole("button", { name: translate("Save this selection"), exact: true }).click();
  await dialog.getByRole("textbox", { name: translate("Search name"), exact: true }).fill("Five sensor sections");
  await dialog.getByRole("button", { name: text("Save search ({0})", 53), exact: true }).click();
  await expect(dialog.getByText(translate("Search saved."), { exact: true })).toBeVisible();
  await expect(dialog.getByRole("button", { name: text("Load {0}", "Five sensor sections"), exact: true })).toBeEnabled();
  expect(saved[0].codes).toHaveLength(53); expect(new Set(saved[0].codes)).toEqual(new Set(choices.map(item => item.code)));
  await dialog.screenshot({ path: info.outputPath("saved-53-sensors.png") });
  await open.click();
  await expect.poll(() => requests.at(-1)?.filters?.equipment?.length).toBe(53);
  const months = requests.at(-1)?.months;
  const detail = page.locator(".analysis-family-detail");
  await expect(detail.getByRole("heading", { name: translate("Equipment family detail"), exact: true })).toBeVisible();
  await expect(detail.locator(".iop-panel--metric").filter({ has: page.locator(".iop-metric-label", { hasText: translate("Total frequency") }) }).locator("strong")).toHaveText("106");
  await expect(detail.getByRole('table', { name: translate('All selected equipment · current period'), exact: true })).toHaveCount(0);
  await detail.getByText(translate('Individual equipment contributions'), { exact: true }).click();
  await expect(detail.getByRole("table", { name: translate("All selected equipment · current period"), exact: true }).locator("tbody tr")).toHaveCount(53);

  // A new page session retrieves the personal set from the server, not browser storage.
  await page.reload(); await navigate();
  await dialog.locator(".analysis-saved-searches > details > summary").click();
  await dialog.getByRole("searchbox", { name: translate("Filter saved searches"), exact: true }).fill("Five");
  await dialog.getByRole("button", { name: text("Load {0}", "Five sensor sections"), exact: true }).click();
  await expect(open).toBeEnabled();
  await page.setViewportSize({ width: scenario.width, height: 600 });
  const body = dialog.locator(".iop-dialog-body");
  expect(await body.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
  await body.evaluate(element => { element.scrollTop = 0; });
  await expect(open).toBeInViewport({ ratio: 1 });
  await body.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect(open).toBeInViewport({ ratio: 1 });
  await expect(dialog.getByRole("button", { name: translate("Clear equipment selection"), exact: true })).toBeInViewport({ ratio: 1 });
  await dialog.screenshot({ path: info.outputPath("fixed-actions-53-sensors.png") });
  await expect(dialog.getByRole("list", { name: translate("Selected equipment"), exact: true }).getByRole("checkbox")).toHaveCount(53);
  expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  await open.click(); await expect.poll(() => requests.at(-1)?.filters?.equipment?.length).toBe(53);
  expect(requests.at(-1)?.months).toEqual(months);
  await page.getByRole("button", { name: translate("Find equipment"), exact: true }).click();
  await dialog.locator(".analysis-saved-searches > details > summary").click();
  await dialog.getByRole("button", { name: text("Remove saved search {0}", "Five sensor sections"), exact: true }).click();
  await dialog.getByRole("button", { name: translate("Remove"), exact: true }).click();
  await expect(dialog.getByText(translate("Saved search removed."), { exact: true })).toBeVisible();
  expect(saved).toEqual([]); await expect(open).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await input.fill(choices[0].code);
  await expect(dialog.getByRole("list", { name: translate("Matching equipment"), exact: true }).getByRole("checkbox")).toHaveCount(1);
  await dialog.getByRole("button", { name: translate("Clear equipment selection"), exact: true }).click();
  await dialog.getByRole("list", { name: translate("Matching equipment"), exact: true }).getByRole("checkbox").check();
  const beforeSaves = requests.length;
  for (const name of ["Single sensor", "Another saved search"]) {
    await dialog.getByRole("button", { name: translate("Save this selection"), exact: true }).click();
    await dialog.getByRole("textbox", { name: translate("Search name"), exact: true }).fill(name);
    await dialog.getByRole("button", { name: text("Save search ({0})", 1), exact: true }).click();
    await expect(dialog.getByText(translate("Search saved."), { exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: translate("Save this selection"), exact: true })).toBeEnabled();
  }
  expect(saved.map(value => value.name)).toEqual(["Single sensor", "Another saved search"]);
  expect(saved.every(value => value.codes.length === 1 && value.codes[0] === choices[0].code)).toBe(true);
  await dialog.getByRole("button", { name: text("Load {0}", "Single sensor"), exact: true }).click();
  await expect(dialog.getByRole("button", { name: text("Open analysis ({0})", 1), exact: true })).toBeInViewport({ ratio: 1 });
  expect(requests).toHaveLength(beforeSaves);
  expect(errors).toEqual([]); expect(fixture.unexpectedRequests).toEqual([]);
});
