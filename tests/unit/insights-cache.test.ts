import { afterEach, expect, it, vi } from "vitest";
import { EngineError } from "../../src/data/github/client";
import { clearPublicCache } from "../../src/desktop/cache";
import { repositoryResponse } from "../../src/desktop/transport";
import { contextFor } from "../../src/insights/source";
import { cached } from "../../src/insights/storage";

vi.mock("../../src/insights/storage", () => ({ cached: vi.fn() }));
vi.mock("../../src/desktop/transport", () => ({ repositoryResponse: vi.fn() }));

afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

it.each(["future", "cleared during refresh"])(
  "excludes a %s snapshot from offline fallback",
  async (condition) => {
    const key = "repo/octocat/hello-world";
    vi.mocked(cached).mockReturnValue({
      key,
      at: Date.now() + (condition === "future" ? 600_000 : -600_000),
      facts: [],
      languages: null,
    });
    vi.stubGlobal("localStorage", { removeItem: vi.fn() });
    const offline = new EngineError("network", 503);
    vi.mocked(repositoryResponse).mockImplementation(async () => {
      if (condition === "cleared during refresh") clearPublicCache();
      throw offline;
    });
    await expect(
      contextFor(
        "Repository",
        "octocat/Hello-World",
        "",
        new AbortController().signal,
      ),
    ).rejects.toBe(offline);
  },
);
