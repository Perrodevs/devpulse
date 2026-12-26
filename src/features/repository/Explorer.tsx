import { Doctor } from "./Doctor";
import { ContextLink } from "@/insights/ContextLink";
import { useState } from "react";
import {
  BookOpen,
  ExternalLink,
  GitFork,
  Star,
  Eye,
  CircleDot,
} from "lucide-react";
import Link, { useRouter } from "@/desktop/navigation";
import { repositoryKey, type Intelligence } from "@/data/github/intelligence";
import { Chart } from "@/analytics/Chart";
import { fmt } from "@/analytics/Analytics";
import { loadedRepositories, useRepository } from "./useRepository";
export const unknown = "Unavailable";
export const day = (date?: string | null) => date?.slice(0, 10) ?? unknown;
export const archived = (value?: boolean | null) =>
  value == null ? unknown : value ? "Archived" : "Not archived";
export const presence = (file?: { name: string } | null) =>
  file === undefined ? unknown : file === null ? "Not detected" : file.name;
export const releaseLabel = (r: Intelligence) =>
  r.latest?.release
    ? r.latest.release.tag_name
    : r.latest
      ? "No published stable release"
      : unknown;
export function Explorer({ repo }: { repo: string }) {
  const [input, setInput] = useState(repo),
    [invalid, setInvalid] = useState(false);
  const [revision, refresh] = useState(0);
  const router = useRouter(),
    result = useRepository(repo, revision);
  return (
    <div className="analysis">
      <div className="eyebrow">
        <span />
        PUBLIC GITHUB
      </div>
      <h1>{repo ? "Repository intelligence" : "Repository Explorer"}</h1>
      <form
        className="profile-search"
        onSubmit={(e) => {
          e.preventDefault();
          const key = repositoryKey(input);
          setInvalid(!key);
          if (key === repo) refresh((v) => v + 1);
          else if (key) router.push("/explorer/" + key);
        }}
      >
        <label>
          <BookOpen size={16} />
          <input
            aria-label="Repository owner/name"
            value={input}
            placeholder="owner/repository"
            onChange={(e) => setInput(e.target.value)}
            required
          />
        </label>
        <button className="button">Open repository</button>
      </form>
      <Link
        href={
          "/repository-compare" +
          (repo ? "?first=" + encodeURIComponent(repo) : "")
        }
        className="caption"
      >
        Compare repositories →
      </Link>
      {invalid && (
        <p role="alert">
          Enter a GitHub owner and repository separated by a slash.
        </p>
      )}
      {repo ? (
        <>
          <Link className="caption" href="/explorer">
            ← Loaded repositories
          </Link>
          {result?.data ? (
            <Detail data={result.data} />
          ) : (
            <p
              className="panel chartpanel"
              role={result?.error ? "alert" : "status"}
            >
              {result?.error ?? "Loading public repository…"}
            </p>
          )}
        </>
      ) : (
        <Loaded />
      )}
    </div>
  );
}
function Loaded() {
  const [query, search] = useState(""),
    [sort, order] = useState("stars"),
    [status, filter] = useState("All");
  const rows = loadedRepositories()
    .filter(
      (r) =>
        (status === "All" || archived(r.archived) === status) &&
        [r.full_name, r.description, ...(r.topics ?? [])].some((t) =>
          t?.toLowerCase().includes(query.toLowerCase()),
        ),
    )
    .sort((a, b) =>
      sort === "name"
        ? a.full_name.localeCompare(b.full_name)
        : sort === "updated"
          ? (b.updated_at ?? "").localeCompare(a.updated_at ?? "")
          : sort === "stars"
            ? (b.stargazers_count ?? -1) - (a.stargazers_count ?? -1)
            : (b.forks_count ?? -1) - (a.forks_count ?? -1),
    );
  return (
    <section className="panel chartpanel">
      <h2>Loaded repositories</h2>
      <p className="caption">
        Up to 50 public repositories opened in this session.
      </p>
      <div className="analysis-controls">
        <label>
          Filter{" "}
          <input
            value={query}
            placeholder="Name, topic or description"
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Status{" "}
          <select value={status} onChange={(e) => filter(e.target.value)}>
            {["All", "Archived", "Not archived"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Sort{" "}
          <select value={sort} onChange={(e) => order(e.target.value)}>
            {["stars", "forks", "updated", "name"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      {rows.map((r) => (
        <div className="library-row" key={r.full_name}>
          <Link href={"/explorer/" + r.full_name.toLowerCase()}>
            {r.full_name}
          </Link>
          <small>
            {fmt(r.stargazers_count)} stars · {fmt(r.forks_count)} forks ·{" "}
            {day(r.updated_at)}
          </small>
        </div>
      ))}
      {!rows.length && (
        <p>No matching repositories. Open a public repository above.</p>
      )}
    </section>
  );
}
function Detail({ data: d }: { data: Intelligence }) {
  const r = d.info;
  const bytes =
    d.languages &&
    Object.entries(d.languages)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value }));
  return (
    <>
      <section className="panel chartpanel">
        <div className="analysis-heading">
          <div>
            <h2>{r.full_name}</h2>
            <p>{r.description ?? "Description unavailable"}</p>
          </div>
          <ContextLink scope="Repository" first={r.full_name} repos={[d]} />
          <a className="button" href={"https://github.com/" + r.full_name}>
            <ExternalLink size={15} />
            Open on GitHub
          </a>
        </div>
        <div className="topics">
          {r.topics?.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </section>
      <Doctor key={d.queried} data={d} />
      <div className="analysis-metrics">
        {[
          { name: "Stars", n: r.stargazers_count, Icon: Star },
          { name: "Forks", n: r.forks_count, Icon: GitFork },
          { name: "Watchers", n: r.subscribers_count, Icon: Eye },
          {
            name: "Open issues + PRs",
            n: r.open_issues_count,
            Icon: CircleDot,
          },
        ].map(({ name, n, Icon }) => (
          <section className="panel" key={name}>
            <Icon size={16} />
            <small>{name}</small>
            <strong>{fmt(n)}</strong>
          </section>
        ))}
      </div>
      <div className="analysis-grid">
        <Chart
          title="Repository languages"
          legend="Bytes of code reported by GitHub"
          points={bytes}
        />
        <section className="panel chartpanel">
          <h2>Repository health</h2>
          <dl className="repo-facts">
            {Object.entries({
              "Last push": day(r.pushed_at),
              "Archive status": archived(r.archived),
              License:
                r.license === null
                  ? "Not specified"
                  : (r.license?.name ?? unknown),
              README: presence(d.files?.readme),
              "Contributing guide": presence(d.files?.contributing),
              "Latest stable release": releaseLabel(d),
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel chartpanel">
          <h2>Repository details</h2>
          <dl className="repo-facts">
            {Object.entries({
              Created: day(r.created_at),
              Updated: day(r.updated_at),
              "Default branch": r.default_branch ?? unknown,
              "Release published": day(d.latest?.release?.published_at),
              "Code of conduct": presence(d.files?.code_of_conduct),
              "Issue template": presence(d.files?.issue_template),
              "Pull request template": presence(d.files?.pull_request_template),
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel chartpanel">
          <h2>Recent public activity</h2>
          <p className="caption">Up to five public repository events.</p>
          {d.activity?.length ? (
            d.activity.map((e, i) => (
              <div className="library-row" key={i}>
                <span>{e.type.replace(/Event$/, "")}</span>
                <small>{day(e.created_at)}</small>
              </div>
            ))
          ) : (
            <p>{d.activity ? "No events in the returned sample." : unknown}</p>
          )}
        </section>
      </div>
      <p className="caption">
        Watchers count GitHub notification subscribers. The open count includes
        issues and pull requests. File indicators use GitHub’s community
        profile.
      </p>
      {d.notes.length > 0 && (
        <p role="status">Partial data · {d.notes.join(" · ")}</p>
      )}
    </>
  );
}
