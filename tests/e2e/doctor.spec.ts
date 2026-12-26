import { test, expect } from "./returning-workspace";
import { readFile } from "node:fs/promises";
test("ranks filtered demo projects without a model", async ({ page }) => {
  await page.goto("/repositories");
  const panel = page.getByRole("region", { name: "Project Intelligence" });
  await expect(panel).toContainText("orbit-engine");
  await page.getByLabel("Filter repositories").fill("relay-kit");
  await expect(panel).not.toContainText("orbit-engine");
  await panel.getByText("Why this priority?").click();
  await expect(panel).toContainText("864 stars");
  await panel.getByRole("checkbox").check();
  await expect(panel).toContainText("No suggestions");
});
test("shows partial coverage and exports evidence at mobile width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/repository/**", (route) =>
    route.fulfill({
      json: {
        info: {
          full_name: "test/sample",
          private: false,
          visibility: "public",
        },
        languages: null,
        latest: null,
        activity: [],
        files: { readme: null, contributing: { name: "Detected" } },
        notes: [],
        queried: "2026-01-01T00:00:00Z",
      },
    }),
  );
  await page.goto("/explorer/test/sample");
  const panel = page.getByRole("region", { name: "Repository Doctor" });
  await expect(panel).toContainText("33 / 100");
  await panel.getByText("Evidence and weights").press("Enter");
  await expect(panel).toContainText("Unknown");
  expect(await panel.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(
    true,
  );
  for (const format of ["JSON", "Markdown"]) {
    const saved = page.waitForEvent("download");
    await panel.getByRole("button", { name: "Save " + format }).click();
    const content = await readFile(await (await saved).path(), "utf8");
    expect(content).toContain("Add setup instructions");
    if (format === "JSON") expect(JSON.parse(content).coverage).toBe(45);
  }
});
