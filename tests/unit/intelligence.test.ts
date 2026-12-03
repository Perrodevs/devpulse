import { expect, it, vi } from "vitest";
import { GitHubClient } from "../../src/data/github/client";
import {
  repositoryKey,
  repositoryReader,
  publicMetadata,
} from "../../src/data/github/intelligence";
const base = {
  private: false,
  visibility: "public",
  full_name: "Example/Library",
  archived: true,
  watchers_count: 99,
};
const sig = () => new AbortController().signal;
it("accepts exact owner/name and blocks ambiguous paths", () => {
  expect(repositoryKey(" Example/Library ")).toBe("example/library");
  for (const s of [
    "a/..",
    "a/r/x",
    "a/r?x",
    "/a/r",
    "https://github.com/a/r",
    "x//",
  ])
    expect(repositoryKey(s)).toBeNull();
});
it("requires matching public identity and preserves unknown counters", () => {
  for (const raw of [
    { ...base, private: true },
    { ...base, visibility: "internal" },
    { ...base, full_name: "other/Repo" },
  ])
    expect(() => publicMetadata(raw, "example/library")).toThrow();
  const info = publicMetadata(base, "example/library");
  expect(info.archived).toBe(true);
  expect(info.subscribers_count).toBeUndefined();
});
it("uses anonymous requests and shares cached partial data", async () => {
  const fetcher = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(new Headers(init?.headers).has("Authorization")).toBe(false);
      const p = new URL(String(input)).pathname;
      return p.endsWith("/latest")
        ? new Response(null, { status: 404 })
        : Response.json(
            p.endsWith("/events")
              ? []
              : p.endsWith("/languages")
                ? { Go: 10 }
                : base,
          );
    },
  );
  const read = repositoryReader(new GitHubClient(fetcher), 300000);
  const a = await read("example/library", sig());
  expect(a.latest?.release).toBeNull();
  expect(a.files).toBeNull();
  expect(a.languages?.Go).toBe(10);
  await read("Example/Library", sig());
  expect(fetcher).toHaveBeenCalledTimes(5);
});
it("propagates offline and rate errors before enrichment", async () => {
  for (const [code, fn] of [
    [
      "network",
      async () => {
        throw Error("offline");
      },
    ],
    [
      "rate",
      async () =>
        new Response(null, { status: 429, headers: { "retry-after": "31" } }),
    ],
  ] as const) {
    const fetcher = vi.fn(fn);
    const read = repositoryReader(new GitHubClient(fetcher), 300000);
    await expect(read("a/b", sig())).rejects.toMatchObject({ code });
    expect(fetcher).toHaveBeenCalledTimes(1);
  }
});

it("bounds GitHub response bytes before parsing in preview", async () => {
  const client = new GitHubClient(
    async () => new Response(new Uint8Array(5_000_001)),
  );
  await expect(client.request("/users/octocat", sig())).rejects.toMatchObject({
    code: "schema",
  });
});
