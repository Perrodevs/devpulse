"use client";
import { useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronDown, FlaskConical } from "lucide-react";
import { nav } from "@/config/navigation";
import { selectDays } from "@/lib/metrics";
import type { Dataset } from "@/domain/model";
import { ProfileSearch } from "@/components/ProfileSearch";
import { Profile } from "@/components/Profile";
import { Metrics } from "@/components/Metrics";
import { Heatmap } from "./Heatmap";
import { Languages } from "./Languages";
import { Repositories } from "./Repositories";
import { Timeline } from "./Timeline";
export function Workspace({
  slug,
  data,
  query,
}: {
  slug: string;
  data: Dataset;
  query: string;
}) {
  const [period, setPeriod] = useState(12);
  const days = selectDays(data.days, period),
    charts = slug === "" || slug === "analytics";
  const title =
    slug === ""
      ? "Developer overview"
      : nav.find((n) => n.slug === slug)!.label;
  return (
    <>
      <div className="pagehead">
        <div>
          <div className="eyebrow">
            <span />
            DEVELOPER INTELLIGENCE
          </div>
          <h1>{title}</h1>
        </div>
        {charts && (
          <label className="period">
            <CalendarDays size={15} />
            <select
              value={period}
              aria-label="Activity period"
              onChange={(e) => setPeriod(Number(e.target.value))}
            >
              {[12, 6, 3].map((n) => (
                <option value={n} key={n}>
                  Last {n} months
                </option>
              ))}
            </select>
            <ChevronDown size={13} />
          </label>
        )}
      </div>
      {(slug === "" || slug === "developers") && <ProfileSearch />}
      {(slug === "" || slug === "developers") && (
        <Profile profile={data.profile} />
      )}{" "}
      {charts && (
        <>
          <Metrics data={data} days={days} />
          <div className="chartgrid">
            <Heatmap key={period} days={days} />
            <Languages data={data.languages} />
          </div>
        </>
      )}
      {(slug === "" || slug === "repositories") && (
        <Repositories
          repos={data.repositories}
          full={slug === "repositories"}
          initial={query}
        />
      )}{" "}
      {charts && (
        <Timeline events={data.events.filter((e) => e.date >= days[0].date)} />
      )}{" "}
      {slug === "developers" && (
        <Link className="button" href="/">
          Explore developer activity
        </Link>
      )}
      {["ai-insights", "compare"].includes(slug) && (
        <section className="panel status">
          <FlaskConical />
          <h2>Planned for a future phase</h2>
          <p>
            {slug === "compare"
              ? "Developer and repository comparisons will appear here."
              : "AI-assisted repository analysis will appear here."}
          </p>
          <Link href="/" className="button">
            Return to overview
          </Link>
        </section>
      )}
      {slug === "settings" && (
        <section className="panel chartpanel">
          <h2>Workspace settings</h2>
          <p className="caption">
            Use the sun or moon in the top bar to change the theme on this
            device.
          </p>
          <h3>Preview data states</h3>
          <div className="filters">
            {["loading", "empty", "error"].map((v) => (
              <Link className="button" key={v} href={"/?scenario=" + v}>
                {v}
              </Link>
            ))}
          </div>
        </section>
      )}
      {slug === "help" && (
        <section className="panel chartpanel">
          <h2>Using DevPulse</h2>
          <p>
            Explore the fictional 2025 developer snapshot. Choose a period to
            change the contribution totals, chart and timeline. Profile counts
            reflect the final snapshot.
          </p>
          <p>
            Open workspace search with ⌘ K or Ctrl K. Use Tab to browse results,
            Enter to open and Escape to close. Use arrow keys inside the
            contribution calendar to inspect dates.
          </p>
          <p>
            Repository topics open a filtered directory. Demo data is local and
            requires no GitHub account.
          </p>
        </section>
      )}
      <div className="pagefooter">
        <span>DevPulse</span>
        <span>Demo snapshot · Dec 31, 2025</span>
      </div>
    </>
  );
}
