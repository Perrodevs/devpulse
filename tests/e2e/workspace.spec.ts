import { test, expect } from "./returning-workspace";
import { mkdir } from "node:fs/promises";
test("period and keyboard-accessible contribution details", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".cell")).toHaveCount(365);
  await page.getByLabel("Activity period").selectOption("3");
  await expect(page.locator(".cell")).toHaveCount(92);
  await page.locator(".cell").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tooltip")).toContainText("Oct 8");
  await expect(page.locator(".timeline")).not.toContainText("2025-06-12");
});
test("global search opens a filtered repository directory", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await page.getByLabel("Search pages and repositories").fill("relay-kit");
  await page.keyboard.press("Enter");
  await expect(page.locator(".repo")).toHaveCount(1);
  await expect(page.locator(".repo")).toContainText("relay-kit");
  await page.getByLabel("Filter repositories").fill("");
  await page.getByLabel("Language filter").selectOption("TypeScript");
  await expect(page.locator(".repo")).toHaveCount(2);
  await page.getByLabel("Sort repositories").selectOption("Name");
  await expect(page.locator(".repo").first()).toContainText("orbit-engine");
  await page.getByLabel("Filter repositories").fill("nomatch");
  await expect(
    page.getByText("No repositories match your filters."),
  ).toBeVisible();
});
test("navigation, appearance and future phases", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Toggle sidebar").click();
  await expect(page.locator(".shell")).toHaveClass(/compact/);
  await page.getByLabel("Appearance settings", { exact: true }).click();
  await page.getByRole("button", { name: "Paper", exact: true }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "paper");
  await page.getByRole("link", { name: "Insights", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Generate insights" }),
  ).toBeVisible();
});
test("loading, empty and recovery", async ({ page }) => {
  await page.goto("/?scenario=loading", { waitUntil: "commit" });
  await expect(page.getByText("Loading workspace…")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Developer overview" }),
  ).toBeVisible();
  for (const [scenario, label] of [
    ["empty", "No developer data"],
    ["error", "Workspace unavailable"],
  ]) {
    await page.goto("/?scenario=" + scenario);
    await expect(page.getByText(label)).toBeVisible();
    await page.getByText("Load demo workspace").click();
    await expect(page.locator(".metric")).toHaveCount(4);
  }
});
for (const [width, height] of [
  [1440, 900],
  [1920, 1080],
  [390, 844],
  [768, 1024],
  [1024, 768],
])
  test("dashboard at " + width + "×" + height, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator(".recharts-pie-sector").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if ([390, 1440, 1920].includes(width)) {
      await mkdir("test-results/screenshots", { recursive: true });
      await page.screenshot({
        path:
          "test-results/screenshots/dashboard-" + width + "x" + height + ".png",
      });
    }
    if (width === 390) {
      await page.getByLabel("Open navigation").click();
      await page
        .getByRole("dialog")
        .getByRole("link", { name: "Repositories", exact: true })
        .click();
      await expect(
        page.getByRole("heading", { name: "Repository directory" }),
      ).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
