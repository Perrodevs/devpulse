const handle = /^[a-z\d](?:[a-z\d_-]{0,37}[a-z\d])?$/i;
export function normalizeUsername(input: string) {
  const value = input.trim();
  const match = /^https:\/\/github\.com\/([a-z\d_-]+)\/?$/i.exec(value);
  const name = match?.[1] ?? value;
  return handle.test(name) ? name.toLowerCase() : null;
}
export function periodStart(end: string, months: number) {
  const day = new Date(end + "T00:00:00Z");
  const first = new Date(
    Date.UTC(day.getUTCFullYear(), day.getUTCMonth() - months, 1),
  );
  const last = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  first.setUTCDate(Math.min(last, day.getUTCDate()) + 1);
  return first.toISOString().slice(0, 10);
}
export function streaks(days: { count: number }[]) {
  let current = 0,
    best = 0;
  for (const d of days) {
    current = d.count > 0 ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return { current, best };
}
