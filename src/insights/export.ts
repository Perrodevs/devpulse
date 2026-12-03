import { saveReport } from "../desktop/save";
import { providers, type Report } from "./contracts";
const plain = (s: string) =>
  s
    .replace(/[\r\n]+/g, " ")
    .replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)
    .replace(/[^\p{L}\p{N}\s&;<>]/gu, (c) => "\\" + c);
export function serializeInsights(r: Report, format: "json" | "md") {
  if (format === "json") return JSON.stringify(r, null, 2);
  return [
    "# DevPulse Insights",
    plain(r.subject),
    plain(providers[r.kind].label + " · " + r.model + " · " + r.date),
    ...(r.briefing ?? []).map((c) =>
      plain(c.aspect + " [" + c.id + "] " + c.text),
    ),
    ...r.findings.flatMap((f) => [
      "## " + plain(f.title),
      plain(f.description),
      plain("Evidence [" + f.id + "] · " + f.evidence),
      plain("Source · " + f.source),
      plain("Period · " + f.period),
      plain("Limitations · " + f.limitation),
      plain(
        f.category +
          " · " +
          f.audience +
          " · " +
          (f.available ? "Available" : "Incomplete"),
      ),
    ]),
  ].join("\n\n");
}
export async function exportInsights(r: Report, format: "json" | "md") {
  const name = "DevPulse-Insights-" + r.date.slice(0, 10) + "." + format,
    content = serializeInsights(r, format);
  return saveReport(
    name,
    content,
    format === "json" ? "application/json" : "text/markdown",
  );
}
