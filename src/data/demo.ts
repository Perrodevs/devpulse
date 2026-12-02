import type { DataProvider, Dataset, Repository } from "../domain/model";
const records: [string, string, string, number, number, string[]][] = [
  [
    "orbit-engine",
    "A lightweight rendering engine for interactive 3D scenes.",
    "TypeScript",
    1248,
    96,
    ["webgl", "graphics"],
  ],
  [
    "relay-kit",
    "Composable primitives for reliable event-driven services.",
    "Rust",
    864,
    72,
    ["events", "tooling"],
  ],
  [
    "signal-lab",
    "A playground for exploring and visualizing signal data.",
    "Python",
    623,
    48,
    ["data", "visualization"],
  ],
  [
    "vector-ui",
    "Accessible interface components for developer tools.",
    "TypeScript",
    412,
    35,
    ["react", "design-system"],
  ],
  [
    "pulse-cli",
    "Fast terminal workflows for local development.",
    "Go",
    294,
    21,
    ["cli", "tooling"],
  ],
  [
    "paper-trail",
    "Structured notes and search for engineering teams.",
    "JavaScript",
    183,
    12,
    ["search", "docs"],
  ],
];
const repositories: Repository[] = records.map(
  ([name, description, language, stars, forks, topics], i) => ({
    name,
    description,
    language,
    stars,
    forks,
    topics,
    license: i === 1 ? "Apache-2.0" : "MIT",
    updated: "2025-12-" + (31 - i * 3),
  }),
);
let seed = 82;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const days = Array.from({ length: 365 }, (_, i) => {
  const date = new Date(Date.UTC(2025, 0, 1 + i));
  const strength = 0.55 + 0.25 * Math.sin(i / 22) + 0.22 * Math.cos(i / 11);
  return {
    date: date.toISOString().slice(0, 10),
    count:
      random() < (date.getUTCDay() % 6 === 0 ? 0.42 : 0.17)
        ? 0
        : Math.max(0, Math.round(random() * 22 * strength)),
  };
});
const totalStars = repositories.reduce((n, r) => n + r.stars, 0);
export const dataset: Dataset = {
  profile: {
    name: "Alex Morgan",
    handle: "alexmorgan",
    bio: "Building open-source tools for the developer ecosystem.",
    location: "Portland, OR",
    joined: "March 2019",
    following: 86,
  },
  repositories,
  days,
  languages: [
    { name: "TypeScript", share: 48.6 },
    { name: "Rust", share: 24.2 },
    { name: "Python", share: 14.8 },
    { name: "Go", share: 8.1 },
    { name: "JavaScript", share: 4.3 },
  ],
  history: Array.from({ length: 12 }, (_, i) => ({
    date: new Date(Date.UTC(2025, i + 1, 0)).toISOString().slice(0, 10),
    repositories: [1, 1, 2, 2, 2, 3, 3, 4, 5, 5, 6, 6][i],
    stars: Math.round(
      totalStars *
        [0.24, 0.28, 0.27, 0.36, 0.42, 0.39, 0.58, 0.6, 0.74, 0.79, 0.91, 1][i],
    ),
    followers: [210, 269, 263, 328, 365, 352, 461, 589, 651, 733, 798, 924][i],
  })),
  events: [
    {
      date: "2025-12-31",
      title: "Pushed 6 commits",
      repo: "orbit-engine",
      kind: "commit",
    },
    {
      date: "2025-12-28",
      title: "Published v1.4.0",
      repo: "relay-kit",
      kind: "release",
    },
    {
      date: "2025-12-25",
      title: "Merged a pull request",
      repo: "signal-lab",
      kind: "pull",
    },
    {
      date: "2025-11-19",
      title: "Published v0.8.0",
      repo: "vector-ui",
      kind: "release",
    },
    {
      date: "2025-06-12",
      title: "Pushed 3 commits",
      repo: "pulse-cli",
      kind: "commit",
    },
  ],
};
export const demoProvider: DataProvider = {
  async load(scenario) {
    if (scenario === "loading") await new Promise((r) => setTimeout(r, 1800));
    if (scenario === "error") throw new Error("Demo provider unavailable");
    return scenario === "empty" ? null : dataset;
  },
};
