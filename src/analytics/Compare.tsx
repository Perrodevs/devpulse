import { useState } from "react";
import { normalizeUsername } from "../lib/username";
import { useSource } from "./useSource";
import { analyze, startDate, type Source } from "./model";
import { useRange } from "./Range";
import { fmt } from "./Analytics";
import { Chart } from "./Chart";
export function Compare() {
  const [inputs, set] = useState(["", ""]),
    [users, submit] = useState<string[]>([]),
    [error, setError] = useState("");
  const left = useSource(users[0] ?? ""),
    right = useSource(users[1] ?? "");
  return (
    <div className="analysis">
      <div className="eyebrow">
        <span />
        PUBLIC GITHUB
      </div>
      <h1>Compare developers</h1>
      <form
        className="analysis-controls"
        onSubmit={(e) => {
          e.preventDefault();
          const [a, b] = inputs.map(normalizeUsername);
          if (!a || !b || a === b) {
            setError("Enter two different GitHub profiles.");
            return;
          }
          setError("");
          submit([a, b]);
        }}
      >
        {inputs.map((v, i) => (
          <label key={i}>
            {i ? "Second profile" : "First profile"}{" "}
            <input
              required
              value={v}
              placeholder={i ? "torvalds" : "octocat"}
              onChange={(e) =>
                set(inputs.map((x, j) => (j === i ? e.target.value : x)))
              }
            />
          </label>
        ))}
        <button className="primary">Compare profiles</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {users.length > 0 &&
        (left?.data && right?.data ? (
          <Comparison left={left.data} right={right.data} />
        ) : (
          <p role="status">
            {[left?.error, right?.error].filter(Boolean).join(" · ") ||
              "Loading public profiles…"}
          </p>
        ))}
    </div>
  );
}
function Comparison({ left, right }: { left: Source; right: Source }) {
  const end = [left.asOf, right.asOf].sort()[0].slice(0, 10),
    range = useRange(end, startDate(end, "12"));
  const reports = [left, right].map((s) => analyze(s, range.from, range.to));
  return (
    <>
      {range.controls}
      {range.valid && (
        <>
          <div className="analysis-grid">
            {reports.map((a) => (
              <section className="panel chartpanel" key={a.profile}>
                <h2>@{a.profile}</h2>
                <p className="caption">
                  {a.queriedAt.slice(0, 10)} UTC · {a.coverage.retrieved}/
                  {a.coverage.totalOwned} repositories · Calendar{" "}
                  {a.coverage.calendar}
                </p>
              </section>
            ))}
          </div>
          <section className="panel chartpanel">
            <h2>Profile comparison</h2>
            <p className="caption">
              Current counts, except contributions for {range.from} – {range.to}
              . Bars share a scale within each metric.
            </p>
            {(["owned", "stars", "forks", "followers", "total"] as const).map(
              (k, i) => {
                const vals = reports.map((a) =>
                  k === "total" ? a.contributions.total : a.snapshot[k],
                );
                return (
                  <div className="compare-row" key={k}>
                    <strong>
                      {
                        [
                          "Public repositories",
                          "Stars",
                          "Forks",
                          "Followers",
                          "Public contributions",
                        ][i]
                      }
                    </strong>
                    {vals.map((n, j) => (
                      <div key={j}>
                        <small>@{reports[j].profile}</small> {fmt(n)}
                        {n !== null && (
                          <span className="comparison-track" aria-hidden="true">
                            <span
                              style={{
                                width:
                                  (100 * n) /
                                    Math.max(1, ...vals.map((v) => v ?? 0)) +
                                  "%",
                              }}
                            />
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              },
            )}
          </section>
          <div className="analysis-grid">
            {reports.map((a) => (
              <div className="analysis" key={a.profile}>
                <Chart
                  title={"Activity · @" + a.profile}
                  legend="Monthly public contributions in the common period"
                  points={a.monthly}
                />
                <Chart
                  title={"Languages · @" + a.profile}
                  legend={
                    fmt(a.coverage.byteMaps) +
                    " sampled repositories · share of bytes (%)"
                  }
                  points={
                    a.coverage.byteMaps
                      ? a.languageShares.map((l) => ({
                          label: l.name,
                          value: l.share,
                        }))
                      : null
                  }
                />
                <Chart
                  title={"Repositories · @" + a.profile}
                  legend="Owned public repositories by primary language"
                  points={a.snapshot.byLanguage}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
