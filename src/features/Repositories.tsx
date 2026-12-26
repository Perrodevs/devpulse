import { Priorities } from "./repository/Priorities";
import Link from "@/desktop/navigation";
import { useState } from "react";
import { BookMarked, Star, GitFork, Scale, Search } from "lucide-react";
import type { Repository } from "@/domain/model";
import { filterRepos, colors, number } from "@/lib/metrics";
import type { PublicRepository } from "@/domain/github";
function publicRepo(r: Repository): r is PublicRepository {
  return "url" in r;
}
export function Repositories({
  repos,
  full = false,
  initial = "",
  live = false,
  complete = true,
  snapshot,
}: {
  repos: Repository[];
  full?: boolean;
  initial?: string;
  live?: boolean;
  complete?: boolean;
  snapshot?: string;
}) {
  const [query, setQuery] = useState(initial),
    [lang, setLang] = useState("All languages"),
    [sort, setSort] = useState("Stars");
  const [fork, setFork] = useState("All origins"),
    [archive, setArchive] = useState("All statuses"),
    [topic, setTopic] = useState("");
  const list = filterRepos(repos, query, lang, sort).filter(
    (r) =>
      (!topic || r.topics.includes(topic)) &&
      (!publicRepo(r) ||
        ((fork === "All origins" || r.fork === (fork === "Forks")) &&
          (archive === "All statuses" ||
            r.archived === (archive === "Archived")))),
  );
  return (
    <section>
      <div className="sectionhead">
        <h2>
          {full ? "Repository directory" : "Top repositories"}{" "}
          <small>{full ? list.length : repos.length}</small>
        </h2>
        {!full && (
          <Link className="button" href="/repositories">
            View all repositories
          </Link>
        )}
      </div>
      {full && (
        <div className="filters">
          <label>
            <Search size={16} />
            <input
              aria-label="Filter repositories"
              placeholder="Filter by name, topic or description"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <select
            aria-label="Language filter"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
          >
            {["All languages", ...new Set(repos.map((r) => r.language))].map(
              (v) => (
                <option key={v}>{v}</option>
              ),
            )}
          </select>
          <select
            aria-label="Sort repositories"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {["Stars", ...(live ? ["Forks"] : []), "Updated", "Name"].map(
              (v) => (
                <option key={v}>{v}</option>
              ),
            )}
          </select>
          {live && (
            <>
              <select
                aria-label="Origin"
                value={fork}
                onChange={(e) => setFork(e.target.value)}
              >
                {["All origins", "Originals", "Forks"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <select
                aria-label="Archive status"
                value={archive}
                onChange={(e) => setArchive(e.target.value)}
              >
                {["All statuses", "Active", "Archived"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <select
                aria-label="Topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option value="">All topics</option>
                {[...new Set(repos.flatMap((r) => r.topics))]
                  .sort()
                  .map((t) => (
                    <option key={t}>{t}</option>
                  ))}
              </select>
            </>
          )}
        </div>
      )}
      {full && snapshot && list.length > 0 && (
        <Priorities repos={list} snapshot={snapshot} complete={complete} />
      )}
      <div className="repogrid">
        {(full ? list : list.slice(0, 3)).map((r) => (
          <article className="panel repo" key={r.name}>
            <div className="reponame">
              <BookMarked />
              <h3>
                {publicRepo(r) ? (
                  <Link
                    href={
                      "/explorer/" +
                      new URL(r.url).pathname.slice(1).toLowerCase()
                    }
                  >
                    {r.name}
                  </Link>
                ) : (
                  r.name
                )}
              </h3>
              <small>{publicRepo(r) && r.fork ? "Fork" : "Public"}</small>
            </div>
            <p>{r.description}</p>
            <div className="topics">
              {r.topics.map((t) =>
                live ? (
                  <button
                    className="topicbutton"
                    key={t}
                    onClick={() => setTopic(t)}
                  >
                    {t}
                  </button>
                ) : (
                  <Link key={t} href={"/repositories?q=" + t}>
                    {t}
                  </Link>
                ),
              )}
            </div>
            <div className="repostats">
              <span>
                <i style={{ background: colors[r.language] }} />
                {r.language}
              </span>
              <span aria-label={r.stars + " stars"}>
                <Star />
                {number(r.stars)}
              </span>
              <span aria-label={r.forks + " forks"}>
                <GitFork />
                {r.forks}
              </span>
            </div>
            {publicRepo(r) && (
              <details className="repodetails">
                <summary>Repository details</summary>
                <p>
                  {r.archived ? "Archived" : "Active"} ·{" "}
                  {r.fork ? "Fork" : "Original"} · {r.branch}
                </p>
                <p>Created {r.created.slice(0, 10)}</p>
                <p>
                  {r.bytes
                    ? Object.entries(r.bytes)
                        .map(([k, v]) => k + " " + number(v) + " B")
                        .join(" · ") || "No language bytes reported"
                    : "Language breakdown unavailable"}
                </p>
              </details>
            )}
            <footer>
              <span>
                <Scale />
                {r.license}
              </span>
              <time dateTime={r.updated}>Updated {r.updated.slice(0, 10)}</time>
            </footer>
          </article>
        ))}
      </div>
      {!list.length && (
        <p className="status panel">
          {live && !repos.length
            ? complete
              ? "No public repositories."
              : "Repository directory unavailable."
            : "No repositories match your filters."}
        </p>
      )}
    </section>
  );
}
