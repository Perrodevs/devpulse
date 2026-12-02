import { useState, useRef } from "react";
import { Flame, Grid2X2 } from "lucide-react";
import type { Day } from "@/domain/model";
import { activityLevel, number } from "@/lib/metrics";
const fmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
export function Heatmap({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null),
    [focus, setFocus] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const pad = new Date(days[0].date).getUTCDay(),
    weeks = Math.ceil((days.length + pad) / 7);
  let streak = 0,
    best = 0;
  for (const d of days) {
    streak = d.count ? streak + 1 : 0;
    best = Math.max(streak, best);
  }
  const total = days.reduce((a, d) => a + d.count, 0);
  return (
    <section className="panel chartpanel heat">
      <h2>
        <Grid2X2 />
        Contribution activity
      </h2>
      <p className="caption">
        {number(total)} contributions in the selected period
      </p>
      <div className="calendar">
        <div className="weekdays">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
        </div>
        <div className="calbody">
          <div
            className="months"
            style={{ gridTemplateColumns: `repeat(${weeks},1fr)` }}
          >
            {days.map((d, i) => {
              if (d.date.slice(-2) !== "01") return null;
              const col = Math.floor((i + pad) / 7) + 1;
              return (
                col < weeks - 1 && (
                  <span key={d.date} style={{ gridColumn: col }}>
                    {d.date &&
                      new Date(d.date).toLocaleString("en-US", {
                        month: "short",
                        timeZone: "UTC",
                      })}
                  </span>
                )
              );
            })}
          </div>
          <div
            className="cells"
            ref={grid}
            style={{ gridTemplateColumns: `repeat(${weeks},1fr)` }}
          >
            {Array.from({ length: pad }, (_, i) => (
              <i key={i} />
            ))}
            {days.map((d, i) => {
              const label =
                fmt.format(new Date(d.date)) +
                " · " +
                d.count +
                " contributions · level " +
                activityLevel(d.count);
              return (
                <button
                  key={d.date}
                  tabIndex={i === focus ? 0 : -1}
                  className={"cell l" + activityLevel(d.count)}
                  title={label}
                  aria-label={label}
                  onFocus={() => {
                    setActive(i);
                    setFocus(i);
                  }}
                  onBlur={() => setActive(null)}
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    const step: Record<string, number> = {
                      ArrowRight: 7,
                      ArrowLeft: -7,
                      ArrowDown: 1,
                      ArrowUp: -1,
                    };
                    if (e.key === "Escape") setActive(null);
                    if (step[e.key]) {
                      e.preventDefault();
                      grid.current
                        ?.querySelectorAll("button")
                        [
                          Math.max(
                            0,
                            Math.min(days.length - 1, i + step[e.key]),
                          )
                        ]?.focus();
                    }
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
      <div className="heatfoot">
        <span role={active !== null ? "tooltip" : undefined}>
          {active !== null && days[active] ? (
            fmt.format(new Date(days[active].date)) +
            " · " +
            days[active].count +
            " contributions · L" +
            activityLevel(days[active].count)
          ) : (
            <>
              <Flame />
              {best}-day longest streak
            </>
          )}
        </span>
        <div className="legend">
          Less
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className={"l" + i} />
          ))}
          More
        </div>
      </div>
    </section>
  );
}
