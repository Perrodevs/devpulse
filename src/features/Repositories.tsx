import Link from "next/link";
import { useState } from "react";
import { BookMarked, Star, GitFork, Scale, Search } from "lucide-react";
import type { Repository } from "@/domain/model";
import { filterRepos, colors, number } from "@/lib/metrics";
export function Repositories({
  repos,
  full = false,
  initial = "",
}: {
  repos: Repository[];
  full?: boolean;
  initial?: string;
}) {
  const [query, setQuery] = useState(initial),
    [lang, setLang] = useState("All languages"),
    [sort, setSort] = useState("Stars");
  const list = filterRepos(repos, query, lang, sort);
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
            {["Stars", "Updated", "Name"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
      )}
      <div className="repogrid">
        {(full ? list : list.slice(0, 3)).map((r) => (
          <article className="panel repo" key={r.name}>
            <div className="reponame">
              <BookMarked />
              <h3>{r.name}</h3>
              <small>Public</small>
            </div>
            <p>{r.description}</p>
            <div className="topics">
              {r.topics.map((t) => (
                <Link key={t} href={"/repositories?q=" + t}>
                  {t}
                </Link>
              ))}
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
            <footer>
              <span>
                <Scale />
                {r.license}
              </span>
              <time dateTime={r.updated}>Updated {r.updated}</time>
            </footer>
          </article>
        ))}
      </div>
      {!list.length && (
        <p className="status panel">No repositories match your filters.</p>
      )}
    </section>
  );
}
