import { useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import type { Analysis } from "./model";
import { serialize, type Format } from "./export";
export function ExportControls({ report }: { report: Analysis }) {
  const [notice, set] = useState(""),
    [busy, lock] = useState(false);
  async function save(format: Format) {
    lock(true);
    try {
      const name =
        "DevPulse-" + report.profile + "-" + report.period.to + "." + format;
      const content = serialize(report, format);
      if (isTauri()) {
        const saved = await invoke<boolean>("export_report", { name, content });
        set(saved ? "Report saved." : "Save cancelled.");
      } else {
        const url = URL.createObjectURL(
          new Blob([content], { type: "text/plain;charset=utf-8" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        set("Report downloaded.");
      }
    } catch {
      set("Could not save the report.");
    } finally {
      lock(false);
    }
  }
  return (
    <section className="panel chartpanel">
      <h2>Export analytics</h2>
      <div className="analysis-controls">
        {(["json", "csv", "md"] as const).map((f) => (
          <button
            disabled={busy}
            className="button"
            key={f}
            onClick={() => void save(f)}
          >
            {f === "md" ? "Markdown" : f.toUpperCase()}
          </button>
        ))}
        <span role="status">{notice}</span>
      </div>
    </section>
  );
}
