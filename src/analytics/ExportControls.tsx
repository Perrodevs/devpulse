import { useState } from "react";
import { saveReport } from "../desktop/save";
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
      set(await saveReport(name, content));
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
