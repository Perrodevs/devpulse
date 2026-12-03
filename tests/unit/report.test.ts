import { expect, it } from "vitest";
import { analyze } from "../../src/analytics/model";
import { demo } from "../../src/analytics/demo";
import { serialize } from "../../src/analytics/export";
it("exports the selected measurements and provenance in every format", () => {
  const a = analyze(demo, "2025-12-01", "2025-12-31");
  for (const f of ["json", "csv", "md"] as const) {
    const text = serialize(a, f);
    for (const v of [
      a.profile,
      a.period.from,
      a.period.to,
      a.queriedAt,
      a.methodology,
    ])
      expect(text).toContain(v);
  }
  expect(JSON.parse(serialize(a, "json")).daily).toHaveLength(31);
});
it("quotes CSV and neutralizes formula-looking fields", () => {
  const a = analyze(
    { ...demo, notes: ['=A1,"x"'] },
    "2025-12-31",
    "2025-12-31",
  );
  expect(serialize(a, "csv")).toContain('"\'=A1,""x"""');
});
