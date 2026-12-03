import { expect, it } from "vitest";
import { analyze, startDate } from "../../src/analytics/model";
import { demo } from "../../src/analytics/demo";
it("uses inclusive UTC intervals across leap day and year boundaries", () => {
  expect(startDate("2024-03-01", "30")).toBe("2024-02-01");
  expect(startDate("2024-02-29", "12")).toBe("2023-03-01");
});
it("bounds streaks and buckets to complete consecutive days", () => {
  const data = {
    ...demo,
    days: [
      { date: "2024-02-28", count: 2 },
      { date: "2024-02-29", count: 0 },
      { date: "2024-03-01", count: 4 },
    ],
  };
  const a = analyze(data, "2024-02-28", "2024-03-01");
  expect(a.contributions).toEqual({
    total: 6,
    active: 2,
    current: 1,
    longest: 1,
    average: 3,
  });
  expect(a.monthly?.map((x) => x.value)).toEqual([2, 4]);
  expect(
    analyze(
      { ...data, days: data.days.filter((d) => d.count) },
      "2024-02-28",
      "2024-03-01",
    ).daily,
  ).toBeNull();
});
it("keeps partial snapshot and missing calendar distinct from zero", () => {
  const a = analyze(
    { ...demo, days: null, complete: false },
    "2025-10-01",
    "2025-12-31",
  );
  expect(a.snapshot.stars).toBeNull();
  expect(a.contributions.total).toBeNull();
  expect(a.snapshot.followers).toBe(924);
});

it("withholds full-directory breakdowns when no rows were retrieved", () => {
  const a = analyze(
    { ...demo, complete: false, repos: [] },
    "2025-01-01",
    "2025-12-31",
  );
  expect([
    a.snapshot.archived,
    a.snapshot.originals,
    a.snapshot.forked,
    a.creations,
  ]).toEqual([null, null, null, null]);
});
