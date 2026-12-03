// Only anonymous REST replies are persisted. Every cache hit passes through the domain validators again.
const prefix = "devpulse.public.v1:";
const ttl = 300_000;
let generation = 0;
export function cacheGeneration() {
  return generation;
}
export function cachedPublicReply(key: string) {
  try {
    const raw = localStorage.getItem(prefix + key);
    if (raw) {
      const entry = JSON.parse(raw);
      if (
        Number.isFinite(entry.until) &&
        entry.until > Date.now() &&
        entry.until <= Date.now() + ttl
      )
        return entry.body;
      localStorage.removeItem(prefix + key);
    }
  } catch {}
  return undefined;
}
export function cachePublicReply(key: string, body: unknown, epoch: number) {
  if (epoch !== generation) return;
  try {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith(prefix));
    if (keys.length >= 80) localStorage.removeItem(keys[0]);
    const raw = JSON.stringify({ until: Date.now() + ttl, body });
    if (raw.length <= 500000) localStorage.setItem(prefix + key, raw);
  } catch {
    /* Quota or storage denial leaves the in-memory cache available. */
  }
}
export function clearPublicCache() {
  generation++;
  localStorage.removeItem("devpulse.insights.snapshots");
  for (const k of Object.keys(localStorage))
    if (k.startsWith(prefix)) localStorage.removeItem(k);
}
