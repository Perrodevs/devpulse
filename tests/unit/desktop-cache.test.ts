import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  cacheGeneration,
  cachePublicReply,
  cachedPublicReply,
  clearPublicCache,
} from "../../src/desktop/cache";

beforeEach(() => {
  const items: Record<string, string> = Object.create({
    getItem(key: string) {
      return items[key] ?? null;
    },
    setItem(key: string, value: string) {
      items[key] = value;
    },
    removeItem(key: string) {
      delete items[key];
    },
  });
  vi.stubGlobal("localStorage", items);
  vi.useFakeTimers();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("persists public replies until their five-minute expiration", () => {
  cachePublicReply("/users/octocat", { login: "octocat" }, cacheGeneration());
  expect(cachedPublicReply("/users/octocat")).toEqual({ login: "octocat" });
  vi.advanceTimersByTime(300_000);
  expect(cachedPublicReply("/users/octocat")).toBeUndefined();
  expect(Object.keys(localStorage)).toEqual([]);
});

it("rejects writes from before a purge and preserves unrelated preferences", () => {
  const previous = cacheGeneration();
  localStorage.setItem("devpulse.preferences.v1", "user-preference");
  cachePublicReply("profile", 42, previous);
  localStorage.setItem("devpulse.insights.snapshots", "[]");
  clearPublicCache();
  cachePublicReply("late", 7, previous);
  expect(Object.keys(localStorage)).toEqual(["devpulse.preferences.v1"]);
  cachePublicReply("fresh", 9, cacheGeneration());
  expect(cachedPublicReply("fresh")).toBe(9);
});

it("ignores damaged, oversized and implausibly long-lived entries", () => {
  localStorage.setItem("devpulse.public.v1:broken", "invalid");
  localStorage.setItem(
    "devpulse.public.v1:long",
    JSON.stringify({ until: Date.now() + 500_000, body: true }),
  );
  cachePublicReply("large", "x".repeat(500_001), cacheGeneration());
  for (const key of ["broken", "long", "large"])
    expect(cachedPublicReply(key)).toBeUndefined();
});
