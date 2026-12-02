import { it, expect, vi } from "vitest";
import {
  normalizeUsername,
  streaks,
  periodStart,
} from "../../src/lib/username";
import {
  profile,
  repository,
  languageStats,
} from "../../src/data/github/normalize";
import {
  GitHubClient,
  MemoryCache,
  SharedReads,
} from "../../src/data/github/client";
import { createEngine } from "../../src/data/github/provider";
import { publicDays } from "../../src/data/github/contributions";
const sig = new AbortController().signal;
const p = {
  login: "Octocat",
  type: "User",
  name: null,
  avatar_url: "https://example.org/a",
  bio: null,
  blog: "javascript:alert(1)",
  location: null,
  created_at: "2020-01-01T00:00:00Z",
  public_repos: 101,
  followers: 0,
  following: 0,
};
const r = {
  name: "example",
  private: false,
  visibility: "public",
  owner: { login: "octocat" },
  description: null,
  language: null,
  stargazers_count: 3,
  forks_count: 1,
  license: null,
  topics: [],
  created_at: p.created_at,
  updated_at: p.created_at,
  archived: false,
  fork: false,
  default_branch: "main",
};
it("normalizes public handles and rejects arbitrary targets", () => {
  expect(normalizeUsername(" https://github.com/OcToCat/ ")).toBe("octocat");
  for (const v of [
    "http://127.0.0.1",
    "https://github.com.evil.test/a",
    "https://x@github.com/a",
    "https://github.com/a/b",
    "../../etc",
    "//a",
    "https://github.com/a?q=b",
    "a@b",
  ])
    expect(normalizeUsername(v)).toBeNull();
});
it("normalizes nulls, validates counts and excludes private metadata", () => {
  expect(profile(p, "octocat")).toMatchObject({
    name: "Octocat",
    followers: 0,
    website: null,
    avatar: null,
  });
  expect(() => profile({ ...p, followers: "0" }, "octocat")).toThrow();
  for (const overrides of [
    { private: true },
    { visibility: "internal" },
    { owner: { login: "other" } },
  ])
    expect(repository({ ...r, ...overrides }, "octocat")).toBeNull();
});
it("aggregates bytes only from successfully read maps", () => {
  const repo = repository(r, "octocat")!;
  expect(
    languageStats([{ ...repo, bytes: { Go: 30, Rust: 10 } }, repo]),
  ).toEqual({
    bytes: 40,
    analyzed: 1,
    languages: [
      { name: "Go", share: 75 },
      { name: "Rust", share: 25 },
    ],
  });
});
it("measures UTC periods and streaks", () => {
  expect(periodStart("2024-02-29", 12)).toBe("2023-03-01");
  expect(streaks([1, 1, 0, 2].map((count) => ({ count })))).toEqual({
    current: 1,
    best: 2,
  });
});
it("paginates, deduplicates, caps byte lookups and operates without credentials", async () => {
  const urls: string[] = [];
  const client = new GitHubClient(async (url, init) => {
    urls.push(String(url));
    expect(init?.headers).not.toHaveProperty("Authorization");
    const u = new URL(String(url));
    if (u.pathname.endsWith("/repos"))
      return Response.json(
        Array.from(
          { length: u.searchParams.get("page") === "1" ? 100 : 2 },
          (_, i) => ({
            ...r,
            name: "r" + (u.searchParams.get("page") === "1" ? i : i + 99),
          }),
        ),
      );
    if (u.pathname.endsWith("/languages")) return Response.json({ Rust: 15 });
    if (u.pathname.endsWith("/public")) return Response.json([]);
    return Response.json(p);
  }, "");
  const data = await createEngine(client).details("octocat", sig);
  expect(data.repositories).toHaveLength(101);
  expect(data.complete).toBe(true);
  expect(data.stars).toBe(303);
  expect(data.days).toBeNull();
  expect(data.analyzed).toBe(8);
  expect(urls.every((u) => new URL(u).host === "api.github.com")).toBe(true);
});
it("maps 404, network and rate errors and observes cooldown", async () => {
  const f = vi.fn(
    async () =>
      new Response(null, { status: 429, headers: { "Retry-After": "70" } }),
  );
  const c = new GitHubClient(f, "");
  for (let i = 0; i < 2; i++)
    await expect(c.request("/users/a", sig)).rejects.toMatchObject({
      code: "rate",
    });
  expect(f).toHaveBeenCalledTimes(1);
  for (const [fn, code] of [
    [async () => new Response(null, { status: 404 }), "missing"],
    [
      async () => {
        throw new Error("offline");
      },
      "network",
    ],
  ] as const)
    await expect(
      new GitHubClient(fn, "").request("/users/a", sig),
    ).rejects.toMatchObject({ code });
});
it("shares simultaneous reads and expires cached records", async () => {
  const cache = new MemoryCache<number>(),
    read = new SharedReads(cache, 500);
  const f = vi.fn(async () => 4);
  expect(
    await Promise.all([read.read("a", sig, f), read.read("a", sig, f)]),
  ).toEqual([4, 4]);
  await read.read("a", sig, f);
  expect(f).toHaveBeenCalledTimes(1);
  await cache.set("a", 9, -1);
  expect(await cache.get("a")).toBeUndefined();
});
it("counts only unrestricted contributions with explicit PUBLIC visibility", () => {
  const day = "2025-04-20",
    group = { nodes: [], pageInfo: { hasNextPage: false } };
  const nodes = ["PUBLIC", "PRIVATE", "INTERNAL", "PUBLIC"].map(
    (visibility, i) => ({
      occurredAt: day + "T02:00:00Z",
      isRestricted: i === 3,
      repository: { visibility },
      commitCount: 8,
    }),
  );
  const c = {
    commits: [{ contributions: { ...group, nodes } }],
    totalRepositoriesWithContributedCommits: 1,
    reviews: group,
    issues: group,
    pulls: group,
    repos: group,
  };
  const raw = { data: { user: { contributionsCollection: c } } };
  expect(publicDays(raw, day, day)).toEqual([{ date: day, count: 8 }]);
  c.totalRepositoriesWithContributedCommits = 3;
  expect(publicDays(raw, day, day)).toBeNull();
});
