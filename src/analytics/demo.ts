import { dataset } from "../data/demo";
import type { Source } from "./model";
export const demo: Source = {
  handle: dataset.profile.handle,
  origin: "Demo",
  asOf: "2025-12-31T23:59:59Z",
  owned: dataset.repositories.length,
  followers: dataset.history.at(-1)!.followers,
  repos: dataset.repositories,
  complete: true,
  days: dataset.days,
  notes: [
    "Fictional demo snapshot. Repository creation dates and byte maps are unavailable.",
  ],
  events: dataset.events.map((e, i) => ({ ...e, id: String(i) })),
  languages: dataset.languages,
  analyzed: null,
};
