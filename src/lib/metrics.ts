import type { Day, Repository } from "../domain/model";
export const number = (n: number) => new Intl.NumberFormat("en-US").format(n);
export const activityLevel = (count: number) =>
  count === 0 ? 0 : count <= 3 ? 1 : count <= 7 ? 2 : count <= 12 ? 3 : 4;
export function selectDays(days: Day[], months: number) {
  return days.slice(-1 * ({ 3: 92, 6: 184, 12: 365 }[months] ?? 365));
}
export function filterRepos(
  repos: Repository[],
  query: string,
  language: string,
  sort: string,
) {
  const term = query.trim().toLowerCase();
  return repos
    .filter(
      (r) =>
        (language === "All languages" || language === r.language) &&
        [r.name, r.description, ...r.topics].some((v) =>
          v.toLowerCase().includes(term),
        ),
    )
    .sort((a, b) =>
      sort === "Name"
        ? a.name.localeCompare(b.name)
        : sort === "Updated"
          ? b.updated.localeCompare(a.updated)
          : sort === "Forks"
            ? b.forks - a.forks
            : b.stars - a.stars,
    );
}
export const colors: Record<string, string> = {
  TypeScript: "#619af6",
  Rust: "#ed936d",
  Python: "#e7c862",
  Go: "#57bcc4",
  JavaScript: "#b398dc",
};
