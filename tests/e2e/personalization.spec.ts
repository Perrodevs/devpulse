import { test, expect } from "@playwright/test";
import { themes } from "../../src/preferences/model";
test("first launch, back, keyboard selection, demo completion and optional six-stop tour", async ({
  page,
}) => {
  await page.goto("/");
  const d = page.locator(".welcome");
  await expect(
    d.getByRole("heading", { name: "Welcome to DevPulse" }),
  ).toBeFocused();
  await d.getByRole("button", { name: "Next" }).focus();
  await page.keyboard.press("Enter");
  await d.getByRole("button", { name: "Terminal" }).focus();
  await page.keyboard.press("Space");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "terminal");
  await d.getByRole("button", { name: "Back" }).click();
  await expect(d.locator("h2")).toHaveText("Welcome to DevPulse");
  for (let i = 0; i < 2; i++)
    await d.getByRole("button", { name: "Next" }).click();
  await d.getByRole("button", { name: /Use the demo/ }).click();
  await d.getByRole("button", { name: "Next" }).click();
  await expect(d.getByText("Repository statistics")).toBeVisible();
  await d.getByRole("button", { name: "Next" }).click();
  await expect(d.locator("dd")).toHaveText(["Terminal", "Alex Morgan · demo"]);
  await d.getByRole("checkbox").check();
  await d.getByText("Start exploring").click();
  const tour = page.locator(".tour-layer");
  for (const [i, name] of [
    "GitHub profile search",
    "Developer overview",
    "Contribution heatmap",
    "Language footprint",
    "Repository directory",
    "Appearance settings",
  ].entries()) {
    await expect(tour.locator("h2")).toHaveText(name);
    await expect(tour.locator(".spotlight")).toBeVisible();
    if (i === 2) await page.setViewportSize({ width: 390, height: 844 });
    await tour
      .getByRole("button", { name: i === 5 ? "Finish" : "Next", exact: true })
      .click();
  }
  await page.reload();
  await expect(d).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "terminal");
});
test("skip, settings, reduced motion, restore, palette replay and tour escape", async ({
  page,
}) => {
  await page.goto("/settings");
  const d = page.locator(".welcome");
  await d.getByRole("button", { name: "Skip" }).click();
  await page.reload();
  await expect(d).toHaveCount(0);
  await page.getByRole("checkbox", { name: /Reduce animations/ }).check();
  await page.getByRole("button", { name: "Restart onboarding" }).click();
  await expect(d.locator(".signal-logo")).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Paper", exact: true }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "paper");
  await page.getByText("Restore default preferences").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "ember");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "system");
  await page.keyboard.press("Control+k");
  await page
    .getByLabel("Search pages and repositories")
    .fill("Replay guided tour");
  await page.keyboard.press("Enter");
  await expect(page.locator(".tour-layer")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".tour-layer")).toHaveCount(0);
});
test("recovers malformed local data and honors OS motion settings", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("devpulse.preferences.v1", "{"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "ember");
  await expect(page.locator(".signal-logo")).toHaveCSS(
    "animation-name",
    "none",
  );
});
test("onboarding searches a public profile via the profile API and preserves the chosen destination", async ({
  page,
}) => {
  await page.route("**/api/developer/example?section=profile", (r) =>
    r.fulfill({
      json: {
        profile: {
          name: "Example Developer",
          handle: "example",
          avatar: null,
          website: null,
          location: "",
          bio: "",
          joined: "2020-01-01",
          publicRepos: 0,
          followers: 0,
          following: 0,
        },
        refreshed: "2026-01-01T00:00:00Z",
      },
    }),
  );
  await page.route("**/api/developer/example?section=details", (r) =>
    r.fulfill({ json: { code: "network" }, status: 502 }),
  );
  await page.goto("/");
  const d = page.locator(".welcome");
  for (let i = 0; i < 2; i++)
    await d.getByRole("button", { name: "Next" }).click();
  await d
    .getByLabel("GitHub username or profile URL")
    .fill("https://github.com/Example");
  await d.getByRole("button", { name: "Find profile" }).click();
  await expect(d.getByRole("status")).toContainText("Example Developer");
  for (let i = 0; i < 2; i++)
    await d.getByRole("button", { name: "Next" }).click();
  await d.getByText("Start exploring").click();
  await expect(page).toHaveURL(/developer\/example$/);
  await expect(page.locator(".nameline")).toContainText("@example");
});
test("all six palettes repaint dashboard surfaces and restore after navigation", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".welcome").getByText("Skip").click();
  const values = new Set<string>();
  for (const t of themes) {
    await page.getByRole("link", { name: "Appearance settings" }).click();
    await page.getByRole("button", { name: t.name, exact: true }).click();
    await page.getByRole("link", { name: "Overview", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", t.id);
    await expect(page.locator(".metric").first()).toBeVisible();
    values.add(
      await page
        .locator(".metric")
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor),
    );
  }
  expect(values.size).toBe(6);
});

test("tour skips an unavailable live heatmap and dismisses on browser navigation", async ({
  page,
}) => {
  await page.route("**/api/developer/example?section=profile", (r) =>
    r.fulfill({
      json: {
        profile: {
          name: "Sample",
          handle: "example",
          avatar: null,
          website: null,
          location: "",
          bio: "",
          joined: "2020-01-01",
          publicRepos: 0,
          followers: 0,
          following: 0,
        },
        refreshed: "2026-12-01T00:00:00Z",
      },
    }),
  );
  await page.route("**/api/developer/example?section=details", (r) =>
    r.fulfill({
      json: {
        repositories: [],
        complete: true,
        stars: 0,
        forks: 0,
        events: [],
        days: null,
        languages: [{ name: "Go", share: 100 }],
        bytes: 1,
        analyzed: 1,
        notes: ["Calendar unavailable"],
        refreshed: "2026-12-01T00:00:00Z",
        refreshAfter: "2026-12-01T00:05:00Z",
      },
    }),
  );
  await page.goto("/");
  await page.locator(".welcome").getByText("Skip").click();
  await page.getByLabel("GitHub username or profile URL").fill("example");
  await page.getByRole("button", { name: "Explore profile" }).click();
  await expect(page.locator(".langcontent")).toBeVisible();
  await page.keyboard.press("Control+k");
  await page
    .getByLabel("Search pages and repositories")
    .fill("Replay guided tour");
  await page.keyboard.press("Enter");
  const tour = page.locator(".tour-layer");
  await tour.getByRole("button", { name: "Next" }).click();
  await tour.getByRole("button", { name: "Next" }).click();
  await expect(tour.locator("h2")).toHaveText("Language footprint");
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const r = document.querySelector(".spotlight")?.getBoundingClientRect(),
          target = document
            .querySelector(".langcontent")
            ?.getBoundingClientRect();
        return r && target
          ? Math.abs(r.left + 3 - target.left) +
              Math.abs(r.top + 3 - target.top)
          : Infinity;
      }),
    )
    .toBeLessThan(2);
  await page.goBack();
  await expect(tour).toHaveCount(0);
  await page.goForward();
  await expect(page.locator(".nameline")).toBeVisible();
  await expect(tour).toHaveCount(0);
});
