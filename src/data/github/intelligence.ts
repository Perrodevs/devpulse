import { z } from "zod";
import { GitHubClient, EngineError, SharedReads, MemoryCache } from "./client";
import { languageMap } from "./normalize";
export function repositoryKey(value: string) {
  const m = /^([a-z\d](?:[a-z\d_-]{0,37}[a-z\d])?)\/([\w.-]{1,100})$/i.exec(
    value.trim(),
  );
  return m && m[2] !== "." && m[2] !== ".."
    ? (m[1] + "/" + m[2]).toLowerCase()
    : null;
}
const optionalText = z.string().nullish(),
  count = z.number().int().nonnegative().nullish(),
  date = z.iso.datetime({ offset: true }).nullish();
const metadata = z.object({
  full_name: z.string(),
  private: z.literal(false),
  visibility: z.literal("public"),
  description: optionalText,
  stargazers_count: count,
  forks_count: count,
  subscribers_count: count,
  open_issues_count: count,
  topics: z.array(z.string()).nullish(),
  license: z.object({ spdx_id: optionalText, name: optionalText }).nullish(),
  created_at: date,
  updated_at: date,
  pushed_at: date,
  default_branch: optionalText,
  archived: z.boolean().nullish(),
});
export function publicMetadata(raw: unknown, key: string) {
  const parsed = metadata.safeParse(raw);
  if (!parsed.success || parsed.data.full_name.toLowerCase() !== key)
    throw new EngineError("schema", 502);
  return parsed.data;
}
const release = z.object({
  tag_name: z.string(),
  published_at: z.iso.datetime({ offset: true }),
  draft: z.literal(false),
  prerelease: z.literal(false),
});
const file = z
  .object({ html_url: z.url() })
  .transform(() => ({ name: "Detected" }))
  .nullable()
  .optional();
const community = z.object({
  files: z.object({
    readme: file,
    contributing: file,
    code_of_conduct: file,
    issue_template: file,
    pull_request_template: file,
  }),
});
const event = z.object({
  public: z.boolean(),
  repo: z.object({ name: z.string() }),
  type: z.string(),
  created_at: z.iso.datetime({ offset: true }),
});
async function loadRepository(
  client: GitHubClient,
  key: string,
  signal: AbortSignal,
) {
  const base = "/repos/" + key;
  const info = publicMetadata(await client.request(base, signal), key);
  const notes: string[] = [];
  async function section<T>(
    suffix: string,
    parse: (v: unknown) => T,
    onMissing?: T,
  ): Promise<T | null> {
    try {
      return parse(await client.request(base + suffix, signal));
    } catch (e) {
      signal.throwIfAborted();
      if (
        e instanceof EngineError &&
        e.code === "missing" &&
        onMissing !== undefined
      )
        return onMissing;
      notes.push(
        suffix.slice(1).split("?")[0] +
          ": " +
          (e instanceof EngineError && (e.code === "rate" || e.code === "busy")
            ? "request limit; retry in " + e.retry + " s"
            : "data unavailable"),
      );
      return null;
    }
  }
  const [languages, latest, files, activity] = await Promise.all([
    section("/languages", (v) => languageMap.parse(v)),
    section(
      "/releases/latest",
      (v) =>
        ({ release: release.parse(v) }) as {
          release: z.infer<typeof release> | null;
        },
      { release: null },
    ),
    section("/community/profile", (v) => community.parse(v).files),
    section("/events?per_page=5", (v) =>
      z
        .array(event)
        .parse(v)
        .filter((e) => e.public && e.repo.name.toLowerCase() === key)
        .slice(0, 5),
    ),
  ]);
  return {
    info,
    languages,
    latest,
    files,
    activity,
    notes,
    queried: new Date().toISOString(),
  };
}
export type Intelligence = Awaited<ReturnType<typeof loadRepository>>;
export function repositoryReader(client: GitHubClient, ttl: number) {
  const reads = new SharedReads<Intelligence>(new MemoryCache(), ttl);
  return (input: string, signal: AbortSignal) => {
    const key = repositoryKey(input);
    if (!key) throw new EngineError("invalid", 400);
    return reads.read(key, signal, (s) => loadRepository(client, key, s));
  };
}
