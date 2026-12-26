import { useState } from "react";
import { Stethoscope } from "lucide-react";
import type { Intelligence } from "@/data/github/intelligence";
import { saveReport } from "@/desktop/save";
import { diagnose, markdown } from "./diagnose";
import "./review.css";

export function Doctor({ data }: { data: Intelligence }) {
  const report = diagnose(data);
  const [message, setMessage] = useState("");
  async function download(json: boolean) {
    try {
      setMessage(
        await saveReport(
          "DevPulse-Doctor-" +
            report.repository.replace(/[^a-z0-9_.-]/gi, "-").slice(0, 90) +
            (json ? ".json" : ".md"),
          json ? JSON.stringify(report, null, 2) : markdown(report),
          json ? "application/json" : "text/markdown;charset=utf-8",
        ),
      );
    } catch {
      setMessage("Could not save the report. Try again.");
    }
  }
  return (
    <section className="panel chartpanel review" aria-label="Repository Doctor">
      <div className="review-head">
        <h2>
          <Stethoscope />
          Repository Doctor
        </h2>
        <strong>
          {report.score === null
            ? "Score unavailable"
            : report.score + " / 100"}
        </strong>
      </div>
      <p className="caption">
        Weighted coverage {report.coverage}% · {report.queried.slice(0, 10)}
      </p>
      <p>{report.scope}</p>
      <div className="review-track" aria-hidden="true">
        {report.rows.map((r) => (
          <span
            key={r.label}
            className={
              r.status === "Detected" ? "present" : r.action ? "gap" : ""
            }
            style={{ flex: r.weight }}
          />
        ))}
      </div>
      {report.rows
        .filter((r) => r.action)
        .sort((a, b) => b.weight - a.weight)
        .map((r) => (
          <div className="review-row" key={r.label}>
            <b>{r.label}</b> {r.action}
          </div>
        ))}
      <details>
        <summary>Evidence and weights</summary>
        {report.rows.map((r) => (
          <div className="review-head review-row" key={r.label}>
            <span>
              {r.label} · {r.weight}%
            </span>
            <b>{r.status}</b>
          </div>
        ))}
      </details>
      <div className="review-actions">
        <button className="button" onClick={() => download(false)}>
          Save Markdown
        </button>
        <button className="button" onClick={() => download(true)}>
          Save JSON
        </button>
        <span role="status">{message}</span>
      </div>
    </section>
  );
}
