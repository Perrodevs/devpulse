import { test, expect } from "./returning-workspace";
const fixed = "2026-11-30T12:00:00.000Z";
const base = {
  description: "Public sample",
  language: "Go",
  stars: 5,
  forks: 2,
  license: "MIT",
  topics: ["tooling"],
  updated: fixed,
  created: fixed,
  branch: "main",
  bytes: { Go: 10 },
};
test("profile search, palette, recent history, filters and partial real data", async ({
  page,
}) => {
  await page.route("**/api/developer/**", async (route) => {
    const url = new URL(route.request().url());
    const name = url.pathname.split("/").pop()!;
    const profile = {
      name,
      handle: name,
      avatar: null,
      bio: "Public bio",
      website: null,
      location: "Mexico",
      joined: "2020-01-01",
      publicRepos: 2,
      followers: 0,
      following: 1,
    };
    const json =
      url.searchParams.get("section") === "profile"
        ? { profile, refreshed: fixed }
        : {
            repositories: [
              {
                ...base,
                name: "library",
                fork: false,
                archived: false,
                url: "https://github.com/" + name + "/library",
              },
              {
                ...base,
                name: "forked",
                fork: true,
                archived: true,
                url: "https://github.com/" + name + "/forked",
              },
            ],
            stars: 10,
            forks: 4,
            complete: true,
            days: null,
            events: [],
            languages: [{ name: "Go", share: 100 }],
            bytes: 20,
            analyzed: 2,
            notes: [
              "Contribution calendar requires a server-side GitHub token.",
            ],
            refreshed: fixed,
            refreshAfter: "2099-01-01T00:00:00Z",
          };
    await route.fulfill({ json });
  });
  await page.goto("/");
  await page
    .getByLabel("GitHub username or profile URL")
    .fill("https://github.com/First");
  await page.getByRole("button", { name: "Explore profile" }).click();
  await expect(page).toHaveURL(/developer\/first$/);
  await expect(page.locator(".metric strong").last()).toHaveText("0");
  await expect(page.locator("main")).not.toContainText("Alex Morgan");
  await expect(page.locator("main")).not.toContainText("orbit-engine");
  await page.getByLabel("Origin", { exact: true }).selectOption("Forks");
  await page.getByLabel("Archive status").selectOption("Archived");
  await expect(page.locator(".repo")).toHaveCount(1);
  await expect(page.locator(".repo")).toContainText("forked");
  await page.getByText("Partial data · coverage details").click();
  await expect(page.locator(".coverage")).toContainText(
    "requires a server-side",
  );
  await page.keyboard.press("Control+k");
  await page.getByLabel("Search pages and repositories").fill("second");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/developer\/second$/);
  await expect(page.locator(".nameline")).toContainText("@second");
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("devpulse-recent")!),
    ),
  ).toEqual(["second", "first"]);
});
for (const [code, status, label] of [
  ["missing", 404, "Profile not found"],
  ["rate", 429, "GitHub rate limit exceeded"],
  ["network", 502, "GitHub network error"],
] as const)
  test("real profile error " + code, async ({ page }) => {
    await page.route("**/api/developer/**", (r) =>
      r.fulfill({ status, json: { code, retry: code === "rate" ? 60 : 0 } }),
    );
    await page.goto("/developer/missing");
    await expect(page.locator("main").getByRole("alert")).toContainText(label);
    await expect(page.locator("main")).not.toContainText("Alex Morgan");
  });
test("invalid URL is rejected before navigation", async ({ page }) => {
  await page.goto("/");
  await page
    .getByLabel("GitHub username or profile URL")
    .fill("https://example.org/octocat");
  await page.getByRole("button", { name: "Explore profile" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "Enter a username",
  );
  await expect(page).toHaveURL(/\/$/);
});
