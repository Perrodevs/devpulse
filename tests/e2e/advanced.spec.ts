import { test, expect } from "./returning-workspace";
import { themes } from "../../src/preferences/model";
test("six themes, analytics ranges and report downloads", async ({ page }) => {
  for (const theme of themes) {
    await page.goto("/settings");
    await page.getByRole("button", { name: theme.name, exact: true }).click();
    await page.goto("/analytics");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme.id);
    await expect(
      page.getByRole("heading", { name: "Monthly activity", exact: true }),
    ).toBeVisible();
  }
  await page.getByLabel("Period", { exact: true }).selectOption("30");
  await expect(page.locator(".cell")).toHaveCount(30);
  await page.getByLabel("Period", { exact: true }).selectOption("custom");
  await page.getByLabel("From", { exact: true }).fill("2025-12-25");
  await expect(page.locator(".cell")).toHaveCount(7);
  for (const format of ["JSON", "CSV", "Markdown"]) {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: format, exact: true }).click();
    expect((await download).suggestedFilename()).toContain("DevPulse-");
  }
});
test("compares public coverage and persists a favorite independently from history", async ({
  page,
}) => {
  await page.route("**/api/developer/**", (route) => {
    const u = new URL(route.request().url()),
      name = u.pathname.split("/").pop(),
      partial = name === "second";
    return route.fulfill({
      json:
        u.searchParams.get("section") === "profile"
          ? {
              profile: {
                name,
                handle: name,
                publicRepos: partial ? 8 : 0,
                followers: partial ? 35 : 0,
              },
              refreshed: "2026-11-30T12:00:00Z",
            }
          : {
              repositories: [],
              complete: !partial,
              days: null,
              notes: [],
              events: partial
                ? null
                : [
                    {
                      id: "1",
                      date: "2026-11-28",
                      repo: "first/public",
                      title: "Push",
                    },
                  ],
              languages: partial
                ? [{ name: "CSS", share: 1.7078431780928545 }]
                : [],
              analyzed: partial ? 1 : 0,
              refreshed: "2026-11-30T12:00:00Z",
            },
    });
  });
  await page.goto("/compare");
  await page.getByLabel("First profile").fill("first");
  await page.getByLabel("Second profile").fill("second");
  await page.getByText("Compare profiles", { exact: true }).click();
  await expect(
    page.getByText("0/8 repositories", { exact: false }),
  ).toBeVisible();
  await expect(page.locator(".compare-row").nth(1)).toContainText(
    "Unavailable",
  );
  const activity = page
    .locator("section")
    .filter({
      has: page.getByRole("heading", {
        name: "Public events · @first",
        exact: true,
      }),
    });
  await expect(activity.getByText("2026-11-28")).toBeVisible();
  await expect(
    page.getByText("Public event data could not be retrieved."),
  ).toBeVisible();
  const languages = page
    .locator("section")
    .filter({
      has: page.getByRole("heading", {
        name: "Languages · @second",
        exact: true,
      }),
    });
  await languages.locator(".recharts-bar-rectangle path").hover();
  await expect(languages.getByText("1.71%", { exact: true })).toBeVisible();
  await page.goto("/developers");
  const row = page.locator(".library-row").filter({ hasText: "@second" });
  await row.getByRole("button", { name: "Favorite", exact: true }).click();
  await page.reload();
  await expect(row.getByRole("button", { name: "Unfavorite" })).toBeVisible();
  await page.getByText("Clear history", { exact: true }).click();
  await expect(page.locator(".library-row")).toHaveCount(1);
  await expect(row).toContainText("Last visit unavailable");
  await row.getByRole("button", { name: "Remove" }).click();
  await expect(page.locator(".library-row")).toHaveCount(0);
});
