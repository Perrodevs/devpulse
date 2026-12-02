import { describe, it, expect } from "vitest";
import { dataset, demoProvider } from "../../src/data/demo";
import { activityLevel, filterRepos, selectDays } from "../../src/lib/metrics";
describe("demo snapshot", () => {
  it("covers every UTC day once", () => {
    expect(new Set(dataset.days.map((d) => d.date)).size).toBe(365);
    expect(dataset.days.at(-1)?.date).toBe("2025-12-31");
  });
  it("matches the final snapshot to repository records", () => {
    const last = dataset.history.at(-1)!;
    expect(last.repositories).toBe(dataset.repositories.length);
    expect(last.stars).toBe(
      dataset.repositories.reduce((n, r) => n + r.stars, 0),
    );
    expect(dataset.languages.reduce((n, l) => n + l.share, 0)).toBeCloseTo(100);
  });
  it("selects the final calendar quarter and half year", () => {
    expect(selectDays(dataset.days, 3)[0].date).toBe("2025-10-01");
    expect(selectDays(dataset.days, 6)[0].date).toBe("2025-07-01");
  });
  it("assigns activity levels at boundaries", () => {
    expect([0, 1, 3, 4, 7, 8, 12, 13].map(activityLevel)).toEqual([
      0, 1, 1, 2, 2, 3, 3, 4,
    ]);
  });
  it("filters topics and language while preserving source order", () => {
    const source = dataset.repositories.map((r) => r.name);
    expect(
      filterRepos(dataset.repositories, "TOOLING", "Go", "Name").map(
        (r) => r.name,
      ),
    ).toEqual(["pulse-cli"]);
    expect(
      filterRepos(dataset.repositories, "", "All languages", "Name")[0].name,
    ).toBe("orbit-engine");
    expect(dataset.repositories.map((r) => r.name)).toEqual(source);
  });
  it("provides explicit empty and failure cases", async () => {
    expect(await demoProvider.load("empty")).toBeNull();
    await expect(demoProvider.load("error")).rejects.toThrow();
  });
});
