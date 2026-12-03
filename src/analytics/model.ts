import type { Day, Repository } from "../domain/model";
import type {
  PublicRepository,
  PublicDetails,
  ProfileResult,
} from "../domain/github";
import { periodStart, streaks } from "../lib/username";
export type Repo = Repository & Partial<PublicRepository>;
export interface Source {
  handle: string;
  origin: "Demo" | "Public GitHub";
  asOf: string;
  owned: number;
  followers: number;
  repos: Repo[];
  complete: boolean;
  days: Day[] | null;
  notes: string[];
  events: PublicDetails["events"];
  languages: PublicDetails["languages"];
  analyzed: number | null;
}
export function liveSource(info: ProfileResult, data: PublicDetails): Source {
  return {
    handle: info.profile.handle,
    origin: "Public GitHub",
    asOf: data.refreshed,
    owned: info.profile.publicRepos,
    followers: info.profile.followers,
    repos: data.repositories,
    complete: data.complete,
    days: data.days,
    notes: data.notes,
    events: data.events,
    languages: data.languages,
    analyzed: data.analyzed,
  };
}
const DAY = 86400000;
export function offset(date: string, days: number) {
  return new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
}
export function startDate(end: string, preset: string) {
  return preset === "30" || preset === "90"
    ? offset(end, 1 - Number(preset))
    : periodStart(end, preset === "6" ? 6 : 12);
}
export const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function sum(rows: [string, number][]) {
  const totals = new Map<string, number>();
  for (const [k, v] of rows) totals.set(k, (totals.get(k) ?? 0) + v);
  return [...totals].map(([label, value]) => ({ label, value }));
}
export function eventsByDay(events: Source["events"]) {
  return (
    events &&
    sum(events.map((e) => [e.date.slice(0, 10), 1])).sort((a, b) =>
      a.label.localeCompare(b.label),
    )
  );
}
export const ecosystemTopics = [
  "react",
  "angular",
  "vue",
  "svelte",
  "nodejs",
  "deno",
  "bun",
  "django",
  "flask",
  "fastapi",
  "rails",
  "spring",
  "dotnet",
  "android",
  "ios",
  "swiftui",
  "flutter",
  "tauri",
  "electron",
  "arduino",
  "esp32",
  "webgl",
  "kubernetes",
  "docker",
  "pytorch",
  "tensorflow",
  "unity",
  "godot",
];
export function analyze(source: Source, from: string, to: string) {
  const within = (s: string) => s.slice(0, 10) >= from && s.slice(0, 10) <= to;
  const days = source.days?.filter((d) => within(d.date));
  const covered =
    !!days?.length &&
    days[0].date === from &&
    days.at(-1)?.date === to &&
    days.every((d, i) => i === 0 || offset(days[i - 1].date, 1) === d.date);
  const verified = covered ? days! : null;
  const total = verified?.reduce((n, d) => n + d.count, 0) ?? null;
  const active = verified?.filter((d) => d.count > 0).length ?? null;
  const streak = verified && streaks(verified);
  const repos = source.repos;
  const monthly =
    verified && sum(verified.map((d) => [d.date.slice(0, 7), d.count]));
  const weekly =
    verified &&
    sum(
      verified.map((d) => [
        offset(d.date, -((new Date(d.date).getUTCDay() + 6) % 7)),
        d.count,
      ]),
    );
  const weekdays =
    verified &&
    weekday.map((label, i) => ({
      label,
      value: verified.reduce(
        (n, d) => n + (new Date(d.date).getUTCDay() === i ? d.count : 0),
        0,
      ),
    }));
  const creations =
    source.complete && repos.every((r) => !!r.created)
      ? sum(
          repos
            .filter((r) => within(r.created!))
            .map((r) => [r.created!.slice(0, 7), 1]),
        ).sort((a, b) => a.label.localeCompare(b.label))
      : null;
  const byteTotals = sum(
    repos.flatMap((r) => Object.entries(r.bytes ?? {})),
  ).sort((a, b) => b.value - a.value);
  const events = source.events?.filter((e) => within(e.date)) ?? null;
  return {
    profile: source.handle,
    source: source.origin,
    queriedAt: source.asOf,
    period: { from, to },
    coverage: {
      calendar: covered ? "complete" : "unavailable",
      directory: source.complete ? "complete" : "partial",
      retrieved: repos.length,
      totalOwned: source.owned,
      byteMaps: source.analyzed,
    },
    contributions: {
      total,
      active,
      current: streak?.current ?? null,
      longest: streak?.best ?? null,
      average: active && total !== null ? total / active : null,
    },
    daily: verified,
    monthly,
    weekly,
    weekdays,
    creations,
    ecosystems: [...new Set(repos.flatMap((r) => r.topics))]
      .filter((topic) => ecosystemTopics.includes(topic))
      .sort()
      .map((topic) => ({
        topic,
        repositories: repos
          .filter((r) => r.topics.includes(topic))
          .map((r) => r.name),
      })),
    events,
    byteTotals,
    languageShares: source.languages,
    snapshot: {
      followers: source.followers,
      owned: source.owned,
      stars: source.complete ? repos.reduce((n, r) => n + r.stars, 0) : null,
      forks: source.complete ? repos.reduce((n, r) => n + r.forks, 0) : null,
      originals:
        source.complete && repos.every((r) => r.fork !== undefined)
          ? repos.filter((r) => !r.fork).length
          : null,
      forked:
        source.complete && repos.every((r) => r.fork !== undefined)
          ? repos.filter((r) => r.fork).length
          : null,
      archived:
        source.complete && repos.every((r) => r.archived !== undefined)
          ? repos.filter((r) => r.archived).length
          : null,
      byLanguage: sum(repos.map((r) => [r.language, 1])),
      byLicense: sum(repos.map((r) => [r.license, 1])),
    },
    repositories: repos.map((r) => ({
      name: r.name,
      language: r.language,
      topics: r.topics,
      stars: r.stars,
      forks: r.forks,
      license: r.license,
      updated: r.updated,
      created: r.created ?? null,
      ageDays: r.created
        ? Math.floor((Date.parse(source.asOf) - Date.parse(r.created)) / DAY)
        : null,
      bytes: r.bytes ?? null,
    })),
    methodology:
      "UTC inclusive dates. Contributions count verified unrestricted public records. Streaks are bounded by the selection. Current repository totals cover owned public repositories. Byte shares describe measured code volume. Events are a recent sample.",
    limitations: [
      ...source.notes,
      ...(covered ? [] : ["Contribution coverage unavailable for this range."]),
      "Stars, forks and followers are current snapshots. Events cover at most 30 recent public records.",
    ],
  };
}
export type Analysis = ReturnType<typeof analyze>;
