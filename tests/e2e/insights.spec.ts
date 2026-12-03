import { test, expect } from "./returning-workspace";
import { readFile } from "node:fs/promises";
test("offline Built-in generates on demand, persists, exports and deletes history", async ({
  page,
  context,
}) => {
  await page.goto("/insights");
  await expect(page.getByText("No saved analyses yet.")).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("button", { name: "Generate insights" }).click();
  await expect(page.getByText("Built-in interpretation")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Activity by weekday" }),
  ).toBeVisible();
  for (const name of ["Export JSON", "Export Markdown"]) {
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name }).click();
    const file = await pending;
    const content = await readFile((await file.path())!, "utf8");
    expect(content).toContain("Offline demo");
    expect(content).toContain(
      name.endsWith("JSON") ? "limitation" : "Limitations",
    );
  }
  await context.setOffline(false);
  await page.reload();
  await page
    .getByRole("button", { name: "Developer · Offline demo", exact: true })
    .click();
  await expect(page.getByRole("button", { name: "Export JSON" })).toBeVisible();
  await page.getByRole("button", { name: /^Delete Developer/ }).click();
  await expect(page.getByText("No saved analyses yet.")).toBeVisible();
});
test("cloud requires explicit review and yields to Built-in on provider failure", async ({
  page,
}) => {
  await page.goto("/settings#intelligence");
  await page.getByLabel("Analysis engine").selectOption("openai");
  await page.getByLabel("Model", { exact: true }).fill("fixture-model");
  await expect(
    page.getByRole("button", { name: /Test connection/ }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Save engine settings" }).click();
  await page.goto("/insights");
  await page.getByRole("button", { name: "Prepare evidence" }).click();
  await expect(page.getByText("Exact evidence context")).toBeVisible();
  await page
    .getByRole("button", { name: "Authorize cloud generation" })
    .click();
  await expect(page.getByRole("status")).toContainText("desktop app");
  await page.getByRole("button", { name: "Use Built-in instead" }).click();
  await expect(page.getByText("Built-in interpretation")).toBeVisible();
});
test("repository snapshot is reusable after a network failure and themes preserve evidence", async ({
  page,
}) => {
  let hits = 0;
  await page.route("**/api/repository/**", async (route) => {
    hits++;
    if (hits > 1) return route.abort();
    await route.fulfill({
      json: {
        info: {
          full_name: "example/public",
          private: false,
          visibility: "public",
          archived: true,
          license: null,
        },
        notes: [],
        queried: "2025-01-01T00:00:00Z",
        files: null,
        languages: { Rust: 105 },
        latest: null,
        activity: [],
      },
    });
  });
  await page.goto("/insights?scope=Repository&first=example/public");
  await page.getByRole("button", { name: "Generate insights" }).click();
  await expect(page.getByText("Archived", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Generate insights" }).click();
  await page
    .locator("article")
    .filter({ has: page.getByRole("heading", { name: "Archive status" }) })
    .locator("summary")
    .click();
  await expect(
    page
      .locator("details[open]")
      .getByText(/Saved snapshot; refresh unavailable/)
      .first(),
  ).toBeVisible();
  for (const theme of [
    "ember",
    "obsidian",
    "midnight",
    "terminal",
    "dracula",
    "paper",
  ]) {
    await page.goto("/settings");
    await page
      .getByRole("button", {
        name: theme[0].toUpperCase() + theme.slice(1),
        exact: true,
      })
      .click();
    await page.goto("/insights");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(
      page.getByRole("heading", { name: "Analysis history" }),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "Clear history" }).click();
  await expect(page.getByText("No saved analyses yet.")).toBeVisible();
});

test("simulated desktop generation sends only reviewed evidence after cloud consent", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "devpulse.insights.config",
      JSON.stringify({
        kind: "openai",
        base: "https://api.openai.com/v1",
        model: "fixture",
        timeout: 60,
        limit: 128,
      }),
    );
    Object.assign(window, {
      isTauri: true,
      __TAURI_INTERNALS__: {
        transformCallback: () => 1,
        unregisterCallback: () => {},
        invoke: async (
          cmd: string,
          args: { authorized: boolean; facts: Array<{ id: string }> },
        ) => {
          if (cmd === "ai_request") {
            sessionStorage.setItem("qa.request", JSON.stringify(args));
            return {
              highlights: ["profile.observation", "activity.limit"],
              usage: { input: 44, output: 12 },
            };
          }
          return 1;
        },
      },
    });
  });
  await page.goto("/#/insights");
  await page.getByRole("button", { name: "Prepare evidence" }).click();
  const expected = await page.locator("details pre").innerText();
  expect(
    await page.evaluate(() => sessionStorage.getItem("qa.request")),
  ).toBeNull();
  await page
    .getByRole("button", { name: "Authorize cloud generation" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Evidence briefing" }),
  ).toBeVisible();
  const sent = JSON.parse(
    (await page.evaluate(() => sessionStorage.getItem("qa.request")))!,
  );
  expect(sent.authorized).toBe(true);
  expect(sent.facts).toEqual(JSON.parse(expected));
  expect(sent.config).not.toHaveProperty("key");
  await expect(page.getByText("AI-generated interpretation")).toBeVisible();
});

test("GitHub credential entry stays in the OS dialog", async ({ page }) => {
  await page.addInitScript(() =>
    Object.assign(window, {
      isTauri: true,
      __TAURI_INTERNALS__: {
        transformCallback: () => 1,
        unregisterCallback: () => {},
        invoke: async (cmd: string, args: unknown) => {
          if (cmd === "connection_status")
            return { connected: false, quota: {} };
          if (cmd === "save_token")
            sessionStorage.setItem("qa.github.key.args", JSON.stringify(args));
          return 1;
        },
      },
    }),
  );
  await page.goto("/#/settings");
  await page.getByRole("button", { name: "Connect GitHub" }).click();
  await expect(page.locator("#github-connection input")).toHaveCount(0);
  await page.getByRole("button", { name: "Enter token securely" }).click();
  await expect(page.getByText("GitHub connection validated.")).toBeVisible();
  expect(
    await page.evaluate(() => sessionStorage.getItem("qa.github.key.args")),
  ).toBe("{}");
});
