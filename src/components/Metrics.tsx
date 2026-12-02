import {
  BookMarked,
  GitCommitHorizontal,
  Star,
  UsersRound,
} from "lucide-react";
import type { Dataset, Day } from "@/domain/model";
import { number } from "@/lib/metrics";
function Spark({ points }: { points: number[] }) {
  const lo = Math.min(...points),
    hi = Math.max(...points);
  const coords = points
    .map((p, i) =>
      [
        (i * 88) / (points.length - 1),
        26 - ((p - lo) / Math.max(hi - lo, 1)) * 22,
      ].join(","),
    )
    .join(" ");
  return (
    <svg viewBox="0 0 90 30" aria-hidden="true">
      <polygon
        points={"0,30 " + coords + " 88,30"}
        fill="currentColor"
        opacity=".07"
      />
      <polyline
        points={coords}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Metrics({ data, days }: { data: Dataset; days: Day[] }) {
  const last = data.history.at(-1)!;
  const h = data.history.slice(-Math.round(days.length / 30.5));
  const sums = Array.from({ length: 12 }, (_, i) =>
    days
      .slice(
        Math.floor((i * days.length) / 12),
        Math.floor(((i + 1) * days.length) / 12),
      )
      .reduce((a, d) => a + d.count, 0),
  );
  const items = [
    {
      name: "Public repositories",
      value: last.repositories,
      icon: BookMarked,
      detail: "Public projects",
      points: h.map((x) => x.repositories),
    },
    {
      name: "Total contributions",
      value: days.reduce((a, d) => a + d.count, 0),
      icon: GitCommitHorizontal,
      detail: "In selected period",
      points: sums,
    },
    {
      name: "Total stars",
      value: last.stars,
      icon: Star,
      detail: "Across repositories",
      points: h.map((x) => x.stars),
    },
    {
      name: "Followers",
      value: last.followers,
      icon: UsersRound,
      detail: number(data.profile.following) + " following",
      points: h.map((x) => x.followers),
    },
  ];
  return (
    <div className="metrics">
      {items.map((m) => (
        <article className="panel metric" key={m.name}>
          <span className="metriclabel">
            <m.icon />
            {m.name}
          </span>
          <strong>{number(m.value)}</strong>
          <div className="metricfoot">
            <span>{m.detail}</span>
            <Spark points={m.points} />
          </div>
        </article>
      ))}
    </div>
  );
}
