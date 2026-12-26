import { expect, it } from "vitest";
import { diagnose, markdown } from "../../src/features/repository/diagnose";
import type { Intelligence } from "../../src/data/github/intelligence";
const empty: Intelligence = {
  info: { full_name: "a/b", private: false, visibility: "public" },
  files: null,
  latest: null,
  activity: null,
  languages: null,
  notes: [],
  queried: "2026-01-01T00:00:00Z",
};
it("never grades unavailable evidence", () => {
  expect(diagnose(empty)).toMatchObject({ coverage: 0, score: null });
  expect(markdown(diagnose(empty))).toContain("Score unavailable");
});
it("distinguishes missing signals from failed requests", () => {
  const d = diagnose({
    ...empty,
    files: { readme: { name: "Detected" }, issue_template: null },
  });
  expect(d).toMatchObject({ coverage: 40, score: 75 });
  expect(markdown(d)).toContain("Ask for reproduction");
  expect(d.rows.filter((r) => r.action)).toHaveLength(1);
});
