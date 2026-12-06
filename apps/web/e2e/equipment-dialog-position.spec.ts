import { expect, test, type Page } from "@playwright/test";
import { installDesktopConsistencyFixture } from "./desktop-consistency-fixture";
import { familyDates, familyReport, familySelection } from "../test/fixtures/equipment-family";
import type { ReportRequest } from "../src/features/analysis/domain/models";
import { german } from "../src/localization/de";
import { darkIdentity, identity } from "../src/design/identity";

test.use({
  // Headless Chromium hides scrollbars by default, concealing this regression.
  launchOptions: {
    ignoreDefaultArgs: ["--hide-scrollbars"],
    args: ["--disable-features=OverlayScrollbar"],
  },
});

const workspaceGeometry = (page: Page) => page.evaluate(() => ({
  scrollX,
  scrollY,
  elements: [
    ".iop-main", ".iop-header-actions", ".iop-view-navigation--bottom",
    ".analysis-spatial-comparison .analysis-plot",
    ".analysis-equipment-insights .analysis-plot",
  ].flatMap(selector => [...document.querySelectorAll(selector)].map(element => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { selector, x, y, width, height };
  })),
}));

for (const scenario of [
  { width: 1920, language: "de", appearance: "dark" },
  { width: 1280, language: "en", appearance: "light" },
  { width: 390, language: "de", appearance: "dark" },
]) test.describe(`equipment dialog at ${scenario.width}px`, () => {
  test.use({
    viewport: { width: scenario.width, height: 1000 },
  });

  test("opening and dismissing equipment actions preserves workspace geometry", async ({ page }, info) => {
    const t = (source: string) => scenario.language === "de" ? german[source] ?? source : source;
    const palette = scenario.appearance === "dark" ? darkIdentity : identity;
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(value => {
      localStorage.setItem("iop.language", value.language);
      localStorage.setItem("iop.appearance", value.appearance);
    }, scenario);
    await installDesktopConsistencyFixture(page);
    await page.route("**/api/v1/analytics/availability", route => route.fulfill({ json: {
      dates: familyDates, latestDate: "2026-11-08", revision: "r1", siteTimeZone: "Europe/Zurich",
    } }));
    await page.route("**/api/v1/analytics/report", route => route.fulfill({
      json: familyReport(route.request().postDataJSON() as ReportRequest),
    }));
    await page.route("**/api/v1/analytics/equipment-search", route => route.fulfill({ json: {
      values: familySelection.filters!.equipment.map(code => ({ code, sector: "Hall A", area: "Area A" })), more: false,
    } }));
    await page.goto("/");
    await page.getByRole("navigation", { name: t("Main navigation"), exact: true })
      .getByRole("button", { name: t("Data analysis"), exact: true }).click();
    if (scenario.width > 768) await page.getByRole("button", { name: t("Hide navigation"), exact: true }).click();
    await page.getByRole("button", { name: t("Find equipment"), exact: true }).click();
    const search = page.getByRole("dialog", { name: t("Find equipment"), exact: true });
    await search.getByRole("searchbox").fill("=ZONE-");
    const prefix = search.getByRole("button", { name: t("Select prefix: {0}").replace("{0}", "=ZONE-"), exact: true });
    await expect(prefix).toBeEnabled();
    await prefix.click();
    await search.getByRole("button", { name: t("Open analysis ({0})").replace("{0}", "3"), exact: true }).click();

    const plot = page.locator(".analysis-spatial-comparison .analysis-plot").first();
    const bar = plot.locator(`svg path[fill="${palette.chartFrequency}"]`).first();
    await expect(bar).toBeVisible();
    await plot.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
    const scrollbarWidth = await page.evaluate(() => innerWidth - document.documentElement.clientWidth);
    expect(scrollbarWidth).toBeGreaterThan(0);
    const before = await workspaceGeometry(page);
    expect(before.elements).toHaveLength(6);
    await page.screenshot({ path: info.outputPath("before-equipment-action.png") });

    const action = page.getByRole("dialog", { name: t("Equipment action"), exact: true });
    for (const dismiss of ["cancel", "escape", "close"]) {
      await bar.click({ force: true });
      await expect(action).toBeVisible();
      await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
      // Native modal focus must remain inside the dialog.
      expect(await action.evaluate(element => element.contains(document.activeElement))).toBe(true);
      await expect.poll(() => workspaceGeometry(page)).toEqual(before);
      await page.mouse.move(5, 500);
      await page.mouse.wheel(0, 300);
      await expect.poll(() => workspaceGeometry(page)).toEqual(before);
      if (dismiss === "cancel") await page.screenshot({ path: info.outputPath("open-equipment-action.png") });
      if (dismiss === "cancel") await action.getByRole("button", { name: t("Cancel"), exact: true }).click();
      else if (dismiss === "escape") await page.keyboard.press("Escape");
      else await action.getByRole("button", { name: t("Close {0}").replace("{0}", t("Equipment action")), exact: true }).click();
      await expect(action).toHaveCount(0);
      await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
      await expect.poll(() => workspaceGeometry(page)).toEqual(before);
    }
    await page.screenshot({ path: info.outputPath("after-equipment-action.png") });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
});
