import { useState } from "react";
import { startDate } from "./model";
export function useRange(end: string, min: string) {
  const [preset, choose] = useState("12"),
    [custom, set] = useState({ from: "", to: "" });
  const from = preset === "custom" ? custom.from : startDate(end, preset),
    to = preset === "custom" ? custom.to : end;
  const valid = from >= min && to <= end && from <= to && !!to;
  const controls = (
    <div className="analysis-controls">
      <label>
        Period{" "}
        <select
          aria-label="Period"
          value={preset}
          onChange={(e) => {
            if (e.target.value === "custom")
              set({ from: from || min, to: to || end });
            choose(e.target.value);
          }}
        >
          {[
            ["30", "Last 30 days"],
            ["90", "Last 90 days"],
            ["6", "Last 6 months"],
            ["12", "Last 12 months"],
            ["custom", "Custom dates"],
          ].map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      {preset === "custom" && (
        <>
          <label>
            From{" "}
            <input
              type="date"
              value={from}
              min={min}
              max={end}
              onChange={(e) => set({ ...custom, from: e.target.value })}
            />
          </label>
          <label>
            Through{" "}
            <input
              type="date"
              value={to}
              min={from || min}
              max={end}
              onChange={(e) => set({ ...custom, to: e.target.value })}
            />
          </label>
        </>
      )}
      {!valid && (
        <span role="alert">
          Choose an interval within {min} – {end}.
        </span>
      )}
    </div>
  );
  return { from, to, valid, controls };
}
