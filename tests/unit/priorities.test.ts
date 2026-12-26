import { it, expect } from "vitest";
import { priorities } from "../../src/features/repository/priorities";
const base = {
  name: "demo",
  description: "good",
  license: "MIT",
  topics: ["web"],
  updated: "2026-01-01",
  stars: 0,
  forks: 0,
  language: "Rust",
};
it("uses the snapshot and excludes archives and forks", () => {
  const old = { ...base, url: "https://github.com/a/demo", archived: true };
  const fork = { ...old, archived: false, fork: true };
  expect(
    priorities([old, fork, base], "2026-04-01").map((r) => r.score),
  ).toEqual([20]);
  expect(priorities([base], "2026-03-31")).toEqual([]);
});
it("bounds popularity and ranks actionable fixes first", () => {
  const rows = priorities(
    [
      { ...base, stars: 100000 },
      { ...base, name: "fix", topics: [] },
    ],
    "2026-01-02",
  );
  expect(rows.map((r) => r.score)).toEqual([15, 10]);
  expect(rows[0].reasons[0].quick).toBe(true);
});
