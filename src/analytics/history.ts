import { normalizeUsername } from "../lib/username";
export type Entry = { name: string; visited: string | null; favorite: boolean };
const key = "devpulse.developers.v1",
  legacy = "devpulse-recent";
export function entries(): Entry[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const rows: unknown = JSON.parse(raw);
      return Array.isArray(rows)
        ? rows.filter(
            (r) =>
              r &&
              typeof r.name === "string" &&
              normalizeUsername(r.name) === r.name &&
              (r.visited === null || typeof r.visited === "string") &&
              typeof r.favorite === "boolean",
          )
        : [];
    }
    const old: unknown = JSON.parse(localStorage.getItem(legacy) ?? "[]");
    return Array.isArray(old)
      ? [
          ...new Set(
            old.filter(
              (s): s is string =>
                typeof s === "string" && normalizeUsername(s) === s,
            ),
          ),
        ].map((name) => ({ name, visited: null, favorite: false }))
      : [];
  } catch {
    return [];
  }
}
export function saveEntries(list: Entry[]) {
  localStorage.setItem(key, JSON.stringify(list));
  localStorage.setItem(
    legacy,
    JSON.stringify(
      list
        .filter((e) => e.visited !== null || !e.favorite)
        .slice(0, 6)
        .map((e) => e.name),
    ),
  );
}
export function rememberProfile(name: string) {
  try {
    if (normalizeUsername(name) !== name) return;
    const all = entries();
    saveEntries([
      {
        name,
        visited: new Date().toISOString(),
        favorite: all.find((e) => e.name === name)?.favorite ?? false,
      },
      ...all.filter((e) => e.name !== name),
    ]);
  } catch {
    /* Local storage may be denied. */
  }
}
export function clearHistory() {
  saveEntries(
    entries()
      .filter((e) => e.favorite)
      .map((e) => ({ ...e, visited: null })),
  );
  localStorage.removeItem(legacy);
}
