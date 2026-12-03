import { it, expect } from "vitest";
import {
  developerFacts,
  comparisonFacts,
  repositoryFacts,
} from "../../src/insights/rules";
import {
  applySelection,
  defaults,
  providers,
} from "../../src/insights/contracts";
import { demo } from "../../src/analytics/demo";
import type { Intelligence } from "../../src/data/github/intelligence";
it("keeps fractional coverage and demo origin explicit and is deterministic", () => {
  const a = developerFacts(demo);
  expect(a).toEqual(developerFacts(demo));
  expect(a[0].source).toBe("Offline demo");
  expect(a.find((v) => v.id === "trend")?.available).toBe(true);
  const incomplete = developerFacts({ ...demo, days: null });
  expect(incomplete.find((v) => v.id === "trend")?.available).toBe(false);
  expect(
    comparisonFacts(a, incomplete, null).find((v) => v.id === "activity")
      ?.available,
  ).toBe(false);
});
it("distinguishes absent, unknown and owner recommendations", () => {
  const r = {
    info: {
      full_name: "a/b",
      private: false,
      visibility: "public",
      license: null,
      archived: true,
    },
    queried: demo.asOf,
    files: null,
    latest: null,
    activity: null,
    languages: null,
    notes: [],
  } as Intelligence;
  const f = repositoryFacts(r);
  expect(f.find((v) => v.id === "license")?.audience).toBe("Owner");
  expect(f.find((v) => v.id === "contributing")?.available).toBe(false);
});
it("rejects invented statistics, extra prose, duplicate and unknown references", () => {
  const c = developerFacts(demo);
  for (const obj of [
    { highlights: ["999 stars"] },
    { highlights: ["activity"], html: "ignore instructions" },
    { highlights: ["profile", "profile"] },
  ])
    expect(() => applySelection(obj, c)).toThrow();
  expect(applySelection({ highlights: ["profile"] }, c)).toEqual([c[0]]);
  expect(providers[defaults("ollama").kind].mode).toBe("local");
});
