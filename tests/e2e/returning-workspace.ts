import { test as base, expect } from "@playwright/test";
export { expect };
export const test = base.extend<{ returningWorkspace: void }>({
  returningWorkspace: [
    async ({ page }, use) => {
      await page.addInitScript(() => {
        if (!localStorage.getItem("devpulse.preferences.v1"))
          localStorage.setItem(
            "devpulse.preferences.v1",
            JSON.stringify({
              welcome: "completed",
              theme: "ember",
              reduceMotion: false,
            }),
          );
      });
      await use();
    },
    { auto: true },
  ],
});
