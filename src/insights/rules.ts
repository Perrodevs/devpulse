import {
  analyze,
  ecosystemTopics,
  startDate,
  type Source,
} from "../analytics/model";
import type { Intelligence } from "../data/github/intelligence";
import type { Finding } from "./contracts";

type Metric = string | number | null | undefined;
const text = (v: Metric) =>
  v == null ? "Unavailable" : String(v).slice(0, 400);
function collector(
  source: string,
  period: string,
  category: Finding["category"],
  limitation: string,
) {
  const rows: Finding[] = [];
  function add(
    id: string,
    title: string,
    value: Metric,
    description: string,
    options: Partial<
      Pick<Finding, "limitation" | "audience" | "category">
    > = {},
  ) {
    rows.push({
      id,
      title,
      source,
      period,
      category,
      description,
      evidence: text(value),
      available: value != null,
      limitation,
      audience: "Visitor",
      ...options,
    });
  }
  return { rows, add };
}
export function developerFacts(s: Source) {
  const end = s.asOf.slice(0, 10),
    from = startDate(end, "12"),
    a = analyze(s, from, end);
  const { rows, add } = collector(
    s.origin === "Demo" ? "Offline demo" : "https://github.com/" + s.handle,
    from + " to " + end + " UTC",
    "Developer",
    "Public records available at " + s.asOf + ".",
  );
  add(
    "profile",
    "Public repository coverage",
    a.coverage.retrieved <= a.coverage.totalOwned
      ? a.coverage.retrieved + " of " + a.coverage.totalOwned
      : null,
    "Repositories retrieved for @" +
      s.handle +
      (a.coverage.retrieved > a.coverage.totalOwned
        ? ". Snapshot counters disagree; coverage cannot be established."
        : ". Directory coverage is " + a.coverage.directory + "."),
  );
  const top = [...a.repositories].sort(
    (l, r) => r.stars - l.stars || l.name.localeCompare(r.name),
  )[0];
  add(
    "featured",
    "Most starred in this sample",
    top ? top.name + " · " + top.stars + " stars" : null,
    "Stars reflect interest in the retrieved repositories at the snapshot date.",
  );
  add(
    "activity",
    "Public contributions",
    a.contributions.total,
    "Sum of verified contributions within the displayed period.",
    { limitation: "Requires complete public calendar coverage." },
  );
  add(
    "weekdays",
    "Activity by weekday",
    a.weekdays?.map((v) => v.label + " " + v.value).join(", "),
    "Contribution counts grouped by UTC weekday.",
    { limitation: "Requires a complete calendar for the period." },
  );
  add(
    "eventSample",
    "Recent public events",
    a.events?.length,
    "Retrieved public events dated within the selected interval.",
    { limitation: "The event feed covers at most 30 recent records." },
  );
  const days = a.daily;
  const total = (items: NonNullable<typeof days>) =>
    items.reduce((n, d) => n + d.count, 0);
  const trend =
    days && days.length >= 60
      ? [total(days.slice(-60, -30)), total(days.slice(-30))]
      : null;
  add(
    "trend",
    "Two adjacent activity windows",
    trend ? trend.join(" → ") : null,
    trend
      ? "Public contributions " +
          (trend[1] > trend[0]
            ? "increased"
            : trend[1] < trend[0]
              ? "decreased"
              : "were unchanged") +
          " between the previous and latest 30-day windows."
      : "There is insufficient calendar coverage to establish an activity trend.",
    { limitation: "Two equal windows describe observed public activity only." },
  );
  const topics = a.ecosystems.map((e) => e.topic);
  add(
    "ecosystems",
    "Declared ecosystems",
    topics.length ? topics.join(", ") : null,
    "Recognized public topics on retrieved repositories.",
    { category: "Technology" },
  );
  add(
    "languages",
    "Observed languages",
    a.snapshot.byLanguage
      .map((v) => v.label)
      .sort()
      .join(", ") || null,
    "Primary language labels across the retrieved directory.",
    { category: "Technology" },
  );
  add(
    "bytes",
    "Predominant measured languages",
    a.byteTotals.length
      ? a.byteTotals
          .slice(0, 6)
          .map((v) => v.label + " " + v.value + " B")
          .join(", ")
      : null,
    "Largest measured byte totals in descending order.",
    {
      category: "Technology",
      limitation:
        "Byte maps retrieved: " +
        text(a.coverage.byteMaps) +
        ". Current snapshot only.",
    },
  );
  add(
    "diversity",
    "Measured language diversity",
    a.byteTotals.length || ((a.coverage.byteMaps ?? 0) > 0 ? 0 : null),
    "Distinct languages across the measured byte maps.",
    { category: "Technology" },
  );
  return rows;
}
export function repositoryFacts(r: Intelligence) {
  const m = r.info,
    { rows, add } = collector(
      "https://github.com/" + m.full_name,
      "Snapshot " + r.queried,
      "Repository",
      "GitHub repository snapshot. " + r.notes.slice(0, 2).join(" · "),
    );
  add(
    "summary",
    "Public repository",
    m.full_name,
    "Current public metadata for " + m.full_name + ".",
  );
  add(
    "stars",
    "Repository stars",
    m.stargazers_count,
    "Current stargazer count.",
  );
  add(
    "archive",
    "Archive status",
    m.archived == null ? null : m.archived ? "Archived" : "Not archived",
    m.archived
      ? "Visitors can check for a maintained successor before adopting this repository."
      : "Archive status reported by GitHub.",
  );
  add("push", "Last push", m.pushed_at, "Timestamp of the last reported push.");
  add(
    "events",
    "Public event sample",
    r.activity
      ?.map((e) => e.type + " " + e.created_at.slice(0, 10))
      .join(", ") ?? null,
    "Up to five events. An empty sample does not establish inactivity.",
  );
  if (r.activity?.length === 0) rows.at(-1)!.evidence = "0 returned events";
  const detected = (f: { name: string } | null | undefined) =>
    f === undefined ? null : f === null ? "Not detected" : "Detected";
  add(
    "readme",
    "README",
    detected(r.files?.readme),
    "Documentation detected by GitHub’s community profile.",
  );
  add(
    "contributing",
    "Contribution guide",
    detected(r.files?.contributing),
    r.files?.contributing === null
      ? "Owners can document how contributors should submit changes."
      : "Contribution guidance detected by GitHub.",
    { audience: r.files?.contributing === null ? "Owner" : "Visitor" },
  );
  add(
    "license",
    "Declared license",
    m.license === null ? "Not specified" : m.license?.name,
    m.license === null
      ? "Owners can clarify the terms for reusing the project."
      : "License metadata reported by GitHub.",
    { audience: m.license === null ? "Owner" : "Visitor" },
  );
  add(
    "release",
    "Latest stable release",
    r.latest ? (r.latest.release?.tag_name ?? "No stable release") : null,
    r.latest && !r.latest.release
      ? "Owners distributing versioned software can consider publishing a stable release."
      : "Latest published stable release visible through the API.",
    { audience: r.latest && !r.latest.release ? "Owner" : "Visitor" },
  );
  const entries =
    r.languages && Object.entries(r.languages).sort((a, b) => b[1] - a[1]);
  add(
    "bytes",
    "Language distribution",
    entries
      ? entries
          .slice(0, 8)
          .map(([k, v]) => k + " " + v + " B")
          .join(", ") || "No measured languages"
      : null,
    "Largest languages by bytes in the current snapshot.",
    {
      category: "Technology",
      limitation: "Historical language shares are unavailable.",
    },
  );
  add(
    "ecosystems",
    "Declared ecosystems",
    m.topics
      ? m.topics.filter((t) => ecosystemTopics.includes(t)).join(", ") ||
          "No recognized ecosystem topics"
      : null,
    "Recognized ecosystems declared in public repository topics.",
    { category: "Technology" },
  );
  add(
    "diversity",
    "Measured language diversity",
    entries?.length,
    "Number of languages in the measured byte map.",
    { category: "Technology" },
  );
  return rows;
}
export function comparisonFacts(
  left: Finding[],
  right: Finding[],
  shared: string[] | null,
) {
  if (!left.length || !right.length) throw Error("Both sources are required.");
  const source = left[0].source + " | " + right[0].source;
  const { rows, add } = collector(
    source,
    left[0].period + " / " + right[0].period,
    "Comparison",
    "Left and right follow the selected order. Snapshot coverage may differ.",
  );
  for (const key of [
    "profile",
    "activity",
    "eventSample",
    "trend",
    "stars",
    "archive",
    "push",
    "events",
    "license",
    "release",
    "bytes",
  ]) {
    const l = left.find((f) => f.id === key),
      r = right.find((f) => f.id === key);
    if (l && r) {
      add(
        key,
        l.title,
        l.evidence + " | " + r.evidence,
        "Left and right observations, respectively.",
        {
          limitation: (
            "Left: " +
            l.limitation +
            " Right: " +
            r.limitation
          ).slice(0, 350),
        },
      );
      rows.at(-1)!.available = l.available && r.available;
    }
  }
  add(
    "shared",
    "Shared observed languages",
    shared ? shared.join(", ") || "None in the measured samples" : null,
    "Intersection of the two available language samples.",
  );
  return rows;
}
