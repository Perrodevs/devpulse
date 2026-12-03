import type { Analysis } from "./model";
export type Format = "json" | "csv" | "md";
function csvCell(value: string) {
  const safe = /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}
function rows(value: unknown, path: string, out: [string, string][]) {
  if (value !== null && typeof value === "object") {
    const items = Object.entries(value);
    if (!items.length) out.push([path, "[]"]);
    for (const [k, v] of items) rows(v, path ? path + "." + k : k, out);
  } else out.push([path, value === null ? "Unavailable" : String(value)]);
}
export function serialize(a: Analysis, format: Format) {
  if (format === "json") return JSON.stringify(a, null, 2) + "\n";
  const fields: [string, string][] = [];
  rows(a, "", fields);
  if (format === "csv")
    return (
      [["Field", "Value"], ...fields]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n") + "\r\n"
    );
  const safe = (s: string) =>
    s.replace(/[\\|`*_<>[\]]/g, (c) => "\\" + c).replace(/[\r\n]+/g, " ");
  return [
    "# DevPulse · " + safe(a.profile),
    "",
    a.source + " · " + a.queriedAt,
    "",
    a.period.from + " to " + a.period.to + " UTC",
    "",
    "## Contributions",
    "",
    "| Metric | Value |",
    "| --- | ---: |",
    ...Object.entries(a.contributions).map(
      ([k, v]) => "| " + k + " | " + (v ?? "Unavailable") + " |",
    ),
    "",
    "## Methodology",
    "",
    a.methodology,
    "",
    ...a.limitations.map((l) => "- " + safe(l)),
    "",
    "## Public measurements",
    "",
    "| Field | Value |",
    "| --- | --- |",
    ...fields.map(([k, v]) => "| " + safe(k) + " | " + safe(v) + " |"),
    "",
  ].join("\n");
}
