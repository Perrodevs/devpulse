import { z } from "zod";
import {
  configuration,
  defaults,
  finding,
  report,
  type Config,
  type Report,
} from "./contracts";
export function load<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    const parsed = schema.safeParse(
      JSON.parse(localStorage.getItem("devpulse.insights." + key) ?? "null"),
    );
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  localStorage.setItem("devpulse.insights." + key, JSON.stringify(value));
}
export const getConfig = () =>
  load("config", configuration, defaults("builtin"));
export function setConfig(c: Config) {
  save("config", configuration.parse(c));
}
const list = z.array(report).max(30);
export const history = () => load("history", list, []);
export function remember(r: Report) {
  save("history", [report.parse(r), ...history()].slice(0, 30));
}
const snapshot = z.object({
  key: z.string(),
  at: z.number(),
  facts: z.array(finding).max(32),
  languages: z.array(z.string().max(128)).max(300).nullable(),
});
export type Snapshot = z.infer<typeof snapshot>;
const snapshots = () => load("snapshots", z.array(snapshot).max(24), []);
export const cached = (key: string) => snapshots().find((s) => s.key === key);
export function storeSnapshot(s: Snapshot) {
  try {
    save(
      "snapshots",
      [snapshot.parse(s), ...snapshots().filter((x) => x.key !== s.key)].slice(
        0,
        24,
      ),
    );
  } catch {
    /* optional local cache */
  }
}
