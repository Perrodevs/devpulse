import { afterEach, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";
import { adapter, address } from "../../src/insights/provider";
import { capabilities, defaults } from "../../src/insights/contracts";
import { developerFacts } from "../../src/insights/rules";
import { demo } from "../../src/analytics/demo";
vi.mock("@tauri-apps/api/core", () => ({
  invoke: vi.fn(),
  isTauri: () => true,
}));
const ipc = vi.mocked(invoke);
afterEach(() => ipc.mockReset());
it("requires per-request cloud consent and distinguishes local endpoints", async () => {
  const s = new AbortController().signal;
  await expect(adapter.discover(defaults("openai"), s, false)).rejects.toThrow(
    "authorize",
  );
  expect(ipc).not.toHaveBeenCalled();
  expect(() =>
    address({ ...defaults("local"), base: "https://example.org" }),
  ).toThrow("loopback");
  expect(capabilities("openai").systemCredentials).toBe(true);
});
it("cancels the native job and hides provider error bodies", async () => {
  const ac = new AbortController();
  let reject!: (e: string) => void;
  ipc.mockImplementation((cmd) =>
    cmd === "ai_request"
      ? new Promise((_, r) => {
          reject = r;
        })
      : Promise.resolve(),
  );
  const pending = adapter.discover(defaults("ollama"), ac.signal, false);
  ac.abort();
  reject("cancelled");
  await expect(pending).rejects.toThrow();
  expect(ipc.mock.calls[1][0]).toBe("ai_cancel");
  ipc.mockRejectedValueOnce("Provider rejected the credential. private-marker");
  const failure = adapter.discover(
    defaults("ollama"),
    new AbortController().signal,
    false,
  );
  await expect(failure).rejects.toMatchObject({ code: "authorization" });
  await expect(failure).rejects.not.toThrow("private-marker");
});
it("constructs a cited briefing only from allowed evidence aspects", async () => {
  ipc.mockResolvedValueOnce({
    highlights: ["profile.observation", "activity.limit"],
    usage: { input: 40, output: 10 },
  });
  const result = await adapter.generate(
    { ...defaults("lmstudio"), model: "fixture" },
    developerFacts(demo),
    new AbortController().signal,
    false,
  );
  expect(result.briefing.map((c) => c.id)).toEqual(["profile", "activity"]);
  expect(result.usage.output).toBe(10);
});
