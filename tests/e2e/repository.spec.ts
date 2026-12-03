import { test, expect } from "./returning-workspace";
test("explores, filters loaded repositories and compares independent coverage", async ({
  page,
}) => {
  await page.route("**/api/repository/**", (route) => {
    const key = new URL(route.request().url()).pathname.slice(16);
    const archived = key === "test/old";
    return route.fulfill({
      json: {
        info: {
          full_name: key,
          private: false,
          visibility: "public",
          stargazers_count: archived ? 8 : 3,
          archived,
        },
        languages: archived ? { Rust: 10 } : null,
        latest: archived ? { release: null } : null,
        activity: [],
        files: { readme: { name: "Detected" } },
        notes: [],
        queried: "2026-12-01T00:00:00Z",
      },
    });
  });
  await page.goto("/explorer");
  await page.getByLabel("Repository owner/name").fill("test/old");
  await page.getByRole("button", { name: "Open repository" }).click();
  await expect(
    page.getByRole("heading", { name: "test/old", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Archive status").locator("..")).toContainText(
    "Archived",
  );
  await page.getByRole("link", { name: "Compare repositories" }).click();
  await expect(page.getByLabel("First repository")).toHaveValue("test/old");
  await page.getByLabel("Second repository").fill("test/new");
  await page.getByRole("button", { name: "Compare repositories" }).click();
  await expect(
    page.getByRole("heading", { name: "Public repository comparison" }),
  ).toBeVisible();
  await expect(page.locator(".compare-row").last()).toContainText(
    "Unavailable",
  );
  await page
    .getByRole("link", { name: "Repository Explorer", exact: true })
    .click();
  await page.getByPlaceholder("Name, topic or description").fill("none");
  await expect(page.getByText(/No matching repositories/)).toBeVisible();
  await page.getByPlaceholder("Name, topic or description").fill("old");
  await expect(
    page.getByRole("link", { name: "test/old", exact: true }),
  ).toBeVisible();
});
