import { useState } from "react";
import { ListChecks } from "lucide-react";
import Link from "@/desktop/navigation";
import type { Repository } from "@/domain/model";
import { priorities } from "./priorities";
import "./review.css";

export function Priorities({
  repos,
  snapshot,
  complete,
}: {
  repos: Repository[];
  snapshot: string;
  complete: boolean;
}) {
  const [quick, setQuick] = useState(false);
  const [all, setAll] = useState(false);
  const ranked = priorities(repos, snapshot).filter(
    (row) => !quick || row.reasons.some((r) => r.quick),
  );
  return (
    <section
      className="panel chartpanel review"
      aria-label="Project Intelligence"
    >
      <div className="review-head">
        <h2>
          <ListChecks />
          Project Intelligence
        </h2>
        <label>
          <input
            type="checkbox"
            checked={quick}
            onChange={(e) => setQuick(e.target.checked)}
          />{" "}
          Quick wins only
        </label>
      </div>
      <p className="caption">
        Suggested next steps · {snapshot.slice(0, 10)} ·{" "}
        {complete ? "Current filters" : "Partial results"} · Forks and archives
        excluded
      </p>
      <p>
        Priority points add up across public signals. Stars contribute up to 10
        points. Quick wins include description and topic edits.
      </p>
      {(all ? ranked : ranked.slice(0, 3)).map(
        ({ repo, reasons, score }, i) => (
          <div className="review-row" key={repo.name}>
            <div className="review-head">
              <b>
                {i + 1}. {repo.name}
              </b>
              <strong>{score} pts</strong>
            </div>
            <div>
              {(quick ? reasons.find((r) => r.quick) : reasons[0])?.text}
            </div>
            <details>
              <summary>Why this priority?</summary>
              {reasons.map((r) => (
                <div key={r.text}>
                  <b>+{r.points}</b>
                  {r.text}
                </div>
              ))}
            </details>
            {"url" in repo && typeof repo.url === "string" && (
              <Link
                href={
                  "/explorer/" +
                  new URL(repo.url).pathname.slice(1).toLowerCase()
                }
              >
                Open Repository Doctor →
              </Link>
            )}
          </div>
        ),
      )}
      {!ranked.length && (
        <p role="status">No suggestions for this selection.</p>
      )}
      {ranked.length > 3 && (
        <button
          className="button"
          aria-expanded={all}
          onClick={() => setAll(!all)}
        >
          {all
            ? "Show top three"
            : "Show all " + ranked.length + " suggestions"}
        </button>
      )}
    </section>
  );
}
