import { invoke, isTauri } from "@tauri-apps/api/core";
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
  if (isTauri())
    return (await invoke<boolean>("export_report", { name, content }))
      ? "Analysis saved."
      : "Save cancelled.";
  const url = URL.createObjectURL(
    new Blob([content], {
      type: format === "json" ? "application/json" : "text/markdown",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "Analysis downloaded.";
}
