import { useState, useEffect } from "react";
import { BookMarked, GitFork, Star, UsersRound, RefreshCw } from "lucide-react";
import type { ProfileResult, PublicDetails } from "@/domain/github";
import { ProfileSearch, rememberProfile } from "@/components/ProfileSearch";
import { Profile } from "@/components/Profile";
import { Heatmap } from "./Heatmap";
import { Languages } from "./Languages";
import { Repositories } from "./Repositories";
import { periodStart } from "@/lib/username";
import { workspaceResponse } from "@/desktop/transport";
import { number } from "@/lib/metrics";
class RequestFailure extends Error {
  constructor(
    public message: string,
    public retry: number,
  ) {
    super(message);
  }
}
async function read<T>(
  user: string,
  section: "profile" | "details",
  signal: AbortSignal,
): Promise<T> {
  const r = await workspaceResponse(user, section, signal);
  if (!r.ok) {
    const errors: Record<string, string> = {
      denied: "GitHub denied access",
      missing: "Profile not found",
      rate: "GitHub rate limit exceeded",
      busy: "Workspace request limit reached",
      network: "GitHub network error",
      schema: "GitHub data could not be verified",
      invalid: "Invalid username",
    };
    const body = await r.json();
    throw new RequestFailure(
      errors[body.code] ?? "GitHub request failed",
      body.retry || 0,
    );
  }
  return r.json();
}
function Skeleton() {
  return (
    <section
      className="panel chartpanel skeleton"
      role="status"
      aria-label="Loading public GitHub data"
    >
      <h2>Loading public GitHub data…</h2>
      <i />
      <i />
    </section>
  );
}
export function LiveWorkspace({ user }: { user: string }) {
  const [identity, setIdentity] = useState<ProfileResult>(),
    [data, setData] = useState<PublicDetails>(),
    [error, setError] = useState(""),
    [version, setVersion] = useState(0),
    [locked, setLocked] = useState(true),
    [period, setPeriod] = useState(12);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      let delay = 30000;
      try {
        const info = await read<ProfileResult>(
          user,
          "profile",
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setIdentity(info);
        rememberProfile(user);
        const result = await read<PublicDetails>(
          user,
          "details",
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setData(result);
          delay = Math.max(1000, Date.parse(result.refreshAfter) - Date.now());
        }
      } catch (e) {
        if (!controller.signal.aborted) {
          setError(
            e instanceof RequestFailure ? e.message : "GitHub network error",
          );
          if (e instanceof RequestFailure && e.retry) {
            setError(e.message + " · retry in " + e.retry + " seconds");
            delay = e.retry * 1000;
          }
        }
      } finally {
        if (!controller.signal.aborted)
          timer = setTimeout(() => setLocked(false), delay);
      }
    }
    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [user, version]);
  const days = data?.days?.filter(
    (d) => d.date >= periodStart(data.days!.at(-1)!.date, period),
  );
  const p = identity?.profile;
  return (
    <>
      <div className="pagehead">
        <div>
          <div className="eyebrow">
            <span />
            DEVELOPER INTELLIGENCE
          </div>
          <h1>Developer overview</h1>
        </div>
        <button
          disabled={locked}
          title={
            locked && data
              ? "Cached until " + data.refreshAfter
              : "Refresh public data"
          }
          className="button refresh"
          onClick={() => {
            setLocked(true);
            setError("");
            setData(undefined);
            setVersion(version + 1);
          }}
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>
      <ProfileSearch />
      {p && <Profile profile={p} live={p} />}{" "}
      {error && (
        <section className="panel chartpanel" role="alert">
          <h2>{error}</h2>
          <p>Search another profile or refresh after the cooldown.</p>
        </section>
      )}
      {!data && !error && <Skeleton />}
      {p && (
        <div className="metrics">
          {[
            {
              label: "Public repositories",
              value: p.publicRepos,
              detail: "Owned repositories",
              icon: BookMarked,
            },
            {
              label: "Total stars",
              value: data?.stars,
              detail: "Across owned repositories",
              icon: Star,
            },
            {
              label: "Total forks",
              value: data?.forks,
              detail: "Across owned repositories",
              icon: GitFork,
            },
            {
              label: "Followers",
              value: p.followers,
              detail: number(p.following) + " following",
              icon: UsersRound,
            },
          ].map((m) => (
            <article className="panel metric" key={m.label}>
              <span className="metriclabel">
                <m.icon />
                {m.label}
              </span>
              <strong>{m.value == null ? "—" : number(m.value)}</strong>
              <div className="metricfoot">
                <span>{m.value == null ? "Unavailable" : m.detail}</span>
              </div>
            </article>
          ))}
        </div>
      )}
      {data && (
        <>
          {data.notes.length > 0 && (
            <details className="panel coverage">
              <summary>Partial data · coverage details</summary>
              <ul>
                {data.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </details>
          )}
          <div id="analytics" className="chartgrid">
            <div>
              {days?.length ? (
                <>
                  <label className="period liveperiod">
                    Period
                    <select
                      aria-label="Activity period"
                      value={period}
                      onChange={(e) => setPeriod(+e.target.value)}
                    >
                      {[3, 6, 12].map((n) => (
                        <option value={n} key={n}>
                          {n} months
                        </option>
                      ))}
                    </select>
                  </label>
                  <Heatmap key={period} days={days} />
                </>
              ) : (
                <section className="panel chartpanel unavailable">
                  <h2>Contribution activity</h2>
                  <p>Public daily counts and streaks unavailable.</p>
                  <p className="caption">
                    {data.notes.find((n) =>
                      n.toLowerCase().includes("contribution"),
                    )}
                  </p>
                </section>
              )}
            </div>
            <div>
              {data.languages.length ? (
                <Languages data={data.languages} />
              ) : (
                <section className="panel chartpanel">
                  <h2>Language footprint</h2>
                  <p>
                    {data.analyzed
                      ? "No language bytes reported."
                      : "Language bytes unavailable."}
                  </p>
                </section>
              )}
              <p className="caption">
                {data.analyzed ? number(data.bytes) : "Unavailable"} measured
                bytes · {data.analyzed} of {p?.publicRepos} repositories
              </p>
            </div>
          </div>
          <div id="repositories">
            <Repositories
              full
              repos={data.repositories}
              live
              complete={data.complete}
            />
          </div>
          <section className="panel chartpanel timeline">
            <h2>Recent public activity</h2>
            <p className="caption">
              Up to 30 recent public events, within GitHub’s 30-day window.
            </p>
            {data.events?.length ? (
              <ol>
                {data.events.map((e) => (
                  <li key={e.id}>
                    <span>
                      {e.title}{" "}
                      <a href={"https://github.com/" + e.repo}>{e.repo}</a>
                    </span>
                    <time dateTime={e.date}>{e.date.slice(0, 10)}</time>
                  </li>
                ))}
              </ol>
            ) : (
              <p>
                {data.events
                  ? "No supported events in this window."
                  : "Public events unavailable."}
              </p>
            )}
          </section>
        </>
      )}
      {identity && (
        <div className="pagefooter">
          <span>Public GitHub data</span>
          <span>
            Last refreshed ·{" "}
            {new Date(data?.refreshed ?? identity.refreshed)
              .toISOString()
              .replace("T", " ")
              .slice(0, 19)}{" "}
            UTC
          </span>
        </div>
      )}
    </>
  );
}
