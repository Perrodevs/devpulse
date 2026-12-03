import { ContextLink } from "@/insights/ContextLink";
import { ExportControls } from "./ExportControls";
import { useState } from "react";
import { useRouter } from "../desktop/navigation";
import { normalizeUsername } from "../lib/username";
import { analyze, startDate, type Source, type Analysis } from "./model";
import { useSource } from "./useSource";
import { demo } from "./demo";
import { useRange } from "./Range";
import { Chart } from "./Chart";
import { Heatmap } from "../features/Heatmap";
export const fmt = (n: number | null | undefined) =>
  n == null
    ? "Unavailable"
    : n.toLocaleString("en-US", { maximumFractionDigits: 2 });
export function Analytics({ user }: { user: string }) {
  const router = useRouter(),
    [input, set] = useState(user),
    [invalid, setInvalid] = useState(false);
  const result = useSource(user),
    source = user ? result?.data : demo;
  return (
    <div className="analysis">
      <div className="pagehead">
        <div>
          <div className="eyebrow">
            <span />
            DEVELOPER INTELLIGENCE
          </div>
          <h1>Analytics</h1>
        </div>
      </div>
      <form
        className="profile-search"
        onSubmit={(e) => {
          e.preventDefault();
          const login = normalizeUsername(input);
          setInvalid(!login);
          if (login) router.push("/analytics?user=" + login);
        }}
      >
        <label>
          <input
            aria-label="Analytics GitHub profile"
            placeholder="GitHub username or profile URL"
            value={input}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button className="button">Analyze profile</button>
      </form>
      {invalid && <p role="alert">Enter a valid GitHub username.</p>}
      {source ? (
        <Report source={source} key={source.handle} />
      ) : (
        <p role="status">{result?.error ?? "Loading public GitHub data…"}</p>
      )}
    </div>
  );
}
function Report({ source }: { source: Source }) {
  const end = source.asOf.slice(0, 10),
    range = useRange(end, startDate(end, "12"));
  const a = range.valid ? analyze(source, range.from, range.to) : null;
  return (
    <>
      <div className="analysis-heading">
        <div>
          <h2>@{source.handle}</h2>
          <ContextLink
            first={source.origin === "Demo" ? "" : source.handle}
            profiles={[source]}
          />
          <p className="caption">
            {source.origin} · Snapshot {end} UTC
          </p>
        </div>
        {range.controls}
      </div>
      {a && <ReportBody a={a} />}
    </>
  );
}
function ReportBody({ a }: { a: Analysis }) {
  const [language, set] = useState(""),
    [sort, order] = useState("stars");
  const filtered = a.repositories
    .filter(
      (r) =>
        !language || r.language === language || (r.bytes?.[language] ?? 0) > 0,
    )
    .sort((x, y) =>
      sort === "stars" ? y.stars - x.stars : y.updated.localeCompare(x.updated),
    );
  const metrics = [
    [
      "Public contributions",
      a.contributions.total,
      "Sum of verified public records",
    ],
    ["Active days", a.contributions.active, "UTC days with activity"],
    [
      "Current streak",
      a.contributions.current,
      "Consecutive days ending on the last date",
    ],
    [
      "Longest streak",
      a.contributions.longest,
      "Longest run inside the interval",
    ],
    [
      "Average per active day",
      a.contributions.average,
      "Contributions divided by active days",
    ],
  ] as const;
  const langNames = [
    ...new Set([
      ...a.snapshot.byLanguage.map((x) => x.label),
      ...a.byteTotals.map((x) => x.label),
    ]),
  ].sort();
  return (
    <>
      <div className="analysis-metrics">
        {metrics.map(([label, n, hint]) => (
          <section key={label} className="panel">
            <small>{label}</small>
            <strong>{fmt(n)}</strong>
            <p>{hint}</p>
          </section>
        ))}
      </div>
      <p className="caption">
        {a.period.from} – {a.period.to} UTC · Calendar {a.coverage.calendar}
      </p>
      <div className="analysis-grid">
        <Chart
          title="Contribution timeline"
          legend="Verified contributions per UTC day"
          points={
            a.daily?.map((d) => ({ label: d.date, value: d.count })) ?? null
          }
          line
        />
        <Chart
          title="Monthly activity"
          legend="Contributions within the selected month segments"
          points={a.monthly}
        />
        <Chart
          title="Weekly activity"
          legend="Contributions by Monday-start week"
          points={a.weekly}
        />
        <Chart
          title="Activity by weekday"
          legend="Total contributions across each UTC weekday"
          points={a.weekdays}
        />
      </div>
      {a.daily && <Heatmap key={a.period.from + a.period.to} days={a.daily} />}
      <h2>Repository analytics</h2>
      <p className="caption">
        Current snapshot · {a.coverage.retrieved} of {a.snapshot.owned} owned
        public repositories · {a.coverage.directory} directory
      </p>
      <div className="analysis-metrics">
        {[
          ["Owned", a.snapshot.owned],
          ["Originals", a.snapshot.originals],
          ["Forked projects", a.snapshot.forked],
          ["Archived", a.snapshot.archived],
        ].map(([k, n]) => (
          <section className="panel" key={k}>
            <small>{k}</small>
            <strong>{fmt(n as number | null)}</strong>
          </section>
        ))}
      </div>
      <div className="analysis-grid">
        <Chart
          title="Repository creation"
          legend="Owned repositories created per month within the interval"
          points={a.creations}
        />
        <Chart
          title="Public repository activity"
          legend="Recent public events by date, including activity in third-party projects"
          points={
            a.events &&
            Object.entries(
              a.events.reduce<Record<string, number>>((acc, e) => {
                const k = e.date.slice(0, 10);
                acc[k] = (acc[k] ?? 0) + 1;
                return acc;
              }, {}),
            )
              .sort()
              .map(([label, value]) => ({ label, value }))
          }
        />
        <Chart
          title="Primary languages"
          legend="Repository count by GitHub primary language"
          points={a.snapshot.byLanguage}
        />
        <Chart
          title="License distribution"
          legend="Repository count by reported SPDX identifier"
          points={a.snapshot.byLicense}
        />
      </div>
      <h2>Technology profile</h2>
      <section className="panel chartpanel">
        <h3>Detected ecosystems</h3>
        <p className="caption">
          Explicit technology topics on owned repositories
        </p>
        {a.ecosystems.length ? (
          a.ecosystems.map((e) => (
            <p key={e.topic}>
              <b>{e.topic}</b> · {e.repositories.join(", ")}
            </p>
          ))
        ) : (
          <p>No recognized technology topics in the retrieved sample.</p>
        )}
      </section>
      <p className="caption">
        {a.coverage.byteMaps === null
          ? "Byte measurements unavailable for this snapshot."
          : "Code volume from " +
            a.coverage.byteMaps +
            " measured repositories."}
        Topics are repository-declared ecosystem evidence.
      </p>
      <Chart
        title="Language distribution"
        legend={
          a.source === "Demo"
            ? "Simulated share of code (%)"
            : "Measured bytes by language"
        }
        points={
          a.source === "Demo"
            ? a.languageShares.map((l) => ({ label: l.name, value: l.share }))
            : a.coverage.byteMaps
              ? a.byteTotals
              : null
        }
      />
      <div className="analysis-controls">
        <label>
          Language{" "}
          <select value={language} onChange={(e) => set(e.target.value)}>
            <option value="">All languages</option>
            {langNames.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Sort{" "}
          <select value={sort} onChange={(e) => order(e.target.value)}>
            <option value="stars">Most starred</option>
            <option value="recent">Recently updated</option>
          </select>
        </label>
      </div>
      <div className="panel report-table">
        <table>
          <caption>Owned repositories · {filtered.length} matched</caption>
          <thead>
            <tr>
              {[
                "Repository",
                "Primary language / measured languages",
                "Stars",
                "Forks",
                "Age (days)",
                "Updated",
                "Topics",
              ].map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.name}>
                <th>{r.name}</th>
                <td>
                  {r.language}
                  <small>{Object.keys(r.bytes ?? {}).join(", ")}</small>
                </td>
                <td>{r.stars}</td>
                <td>{r.forks}</td>
                <td>{fmt(r.ageDays)}</td>
                <td>{r.updated.slice(0, 10)}</td>
                <td>{r.topics.join(", ") || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="panel chartpanel">
        <summary>Methodology and limitations</summary>
        <p>{a.methodology}</p>
        {a.limitations.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </details>
      <ExportControls report={a} />
    </>
  );
}
