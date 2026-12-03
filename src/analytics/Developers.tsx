import { useState } from "react";
import { entries, saveEntries, clearHistory } from "./history";
import { ProfileSearch } from "../components/ProfileSearch";
import Link from "../desktop/navigation";
export function Developers() {
  const [rows, set] = useState(entries),
    [query, search] = useState(""),
    [favorites, only] = useState(false);
  const visible = rows.filter(
    (r) =>
      r.name.includes(query.trim().toLowerCase()) && (!favorites || r.favorite),
  );
  return (
    <div className="analysis">
      <h1>Developers</h1>
      <ProfileSearch />
      <section className="panel chartpanel">
        <h2>Profile library</h2>
        <div className="analysis-controls">
          <label>
            Search saved profiles{" "}
            <input value={query} onChange={(e) => search(e.target.value)} />
          </label>
          <label>
            <input
              type="checkbox"
              checked={favorites}
              onChange={(e) => only(e.target.checked)}
            />{" "}
            Favorites only
          </label>
          <button
            className="button"
            onClick={() => {
              clearHistory();
              set(entries());
            }}
          >
            Clear history
          </button>
        </div>
        {visible.map((r) => (
          <div key={r.name} className="library-row">
            <div>
              <Link href={"/developer/" + r.name}>@{r.name}</Link>
              <small>
                {r.visited
                  ? new Date(r.visited).toLocaleString()
                  : "Last visit unavailable"}
              </small>
            </div>
            <Link className="button" href={"/analytics?user=" + r.name}>
              Analytics
            </Link>
            <button
              className="button"
              aria-pressed={r.favorite}
              onClick={() => {
                saveEntries(
                  rows.map((e) =>
                    e.name === r.name ? { ...e, favorite: !e.favorite } : e,
                  ),
                );
                set(entries());
              }}
            >
              {r.favorite ? "Unfavorite" : "Favorite"}
            </button>
            <button
              className="button"
              onClick={() => {
                saveEntries(rows.filter((e) => e.name !== r.name));
                set(entries());
              }}
            >
              Remove
            </button>
          </div>
        ))}
        {!visible.length && (
          <p>No matching profiles. Open a public profile to add it here.</p>
        )}
      </section>
    </div>
  );
}
