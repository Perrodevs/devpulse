import { ContextLink } from "@/insights/ContextLink";
import { useState } from "react";
import Link from "@/desktop/navigation";
import { ComparisonMetric } from "@/components/ComparisonMetric";
import { repositoryKey, type Intelligence } from "@/data/github/intelligence";
import { Chart } from "@/analytics/Chart";
import { archived, day, presence, releaseLabel, unknown } from "./Explorer";
import { useRepository } from "./useRepository";
export function RepositoryCompare({ initial }: { initial: string }) {
  const [input, set] = useState([initial, ""]),
    [keys, submit] = useState<string[]>([]),
    [revision, refresh] = useState(0),
    [invalid, error] = useState(false);
  const first = useRepository(keys[0] ?? "", revision),
    second = useRepository(keys[1] ?? "", revision);
  const data = first?.data && second?.data ? [first.data, second.data] : null;
  return (
    <div className="analysis">
      <div className="eyebrow">
        <span />
        PUBLIC GITHUB
      </div>
      <h1>Compare repositories</h1>
      <form
        className="analysis-controls"
        onSubmit={(e) => {
          e.preventDefault();
          const [a, b] = input.map(repositoryKey);
          const bad = !a || !b || a === b;
          error(bad);
          if (a && b && !bad) {
            submit([a, b]);
            refresh((v) => v + 1);
          }
        }}
      >
        {input.map((v, i) => (
          <label key={i}>
            {i ? "Second repository" : "First repository"}{" "}
            <input
              required
              placeholder="owner/repository"
              value={v}
              onChange={(e) =>
                set(input.map((s, j) => (i === j ? e.target.value : s)))
              }
            />
          </label>
        ))}
        <button className="primary">Compare repositories</button>
      </form>
      {invalid && (
        <p role="alert">Enter two different owner/repository names.</p>
      )}
      {data ? (
        <Results data={data} />
      ) : (
        keys.length > 0 && (
          <p role="status">
            {[first?.error, second?.error].filter(Boolean).join(" · ") ||
              "Loading public repositories…"}
          </p>
        )
      )}
    </div>
  );
}
function Results({ data }: { data: Intelligence[] }) {
  const names = data.map((d) => d.info.full_name);
  return (
    <>
      <section className="panel chartpanel">
        <h2>Public repository comparison</h2>
        <ContextLink
          scope="Compare repositories"
          first={names[0]}
          second={names[1]}
          repos={data}
        />
        <p className="caption">Current GitHub counts · shared scale per row</p>
        {(
          ["stargazers_count", "forks_count", "subscribers_count"] as const
        ).map((k, i) => (
          <ComparisonMetric
            key={k}
            label={["Stars", "Forks", "Watchers"][i]}
            names={names}
            values={data.map((d) => d.info[k])}
          />
        ))}
      </section>
      <div className="analysis-grid">
        {data.map((d) => (
          <section key={d.info.full_name} className="panel chartpanel">
            <h2>
              <Link href={"/explorer/" + d.info.full_name.toLowerCase()}>
                {d.info.full_name}
              </Link>
            </h2>
            <dl className="repo-facts">
              {Object.entries({
                "Age at query": d.info.created_at
                  ? Math.floor(
                      (Date.parse(d.queried) - Date.parse(d.info.created_at)) /
                        86400000,
                    ) + " days"
                  : unknown,
                "Archive status": archived(d.info.archived),
                "Last push": day(d.info.pushed_at),
                "Public events (sample of 5)": d.activity?.length ?? unknown,
                License:
                  d.info.license === null
                    ? "Not specified"
                    : (d.info.license?.name ?? unknown),
                "Latest stable release": releaseLabel(d),
                README: presence(d.files?.readme),
                "Contributing guide": presence(d.files?.contributing),
              }).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {d.notes.length > 0 && (
              <p className="caption">{d.notes.join(" · ")}</p>
            )}
          </section>
        ))}
      </div>
      <div className="analysis-grid">
        {data.map((d) => (
          <Chart
            key={d.info.full_name}
            title={d.info.full_name}
            legend="Measured bytes by language"
            points={
              d.languages &&
              Object.entries(d.languages)
                .sort((a, b) => b[1] - a[1])
                .map(([label, value]) => ({ label, value }))
            }
          />
        ))}
      </div>
    </>
  );
}
