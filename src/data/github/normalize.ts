import { z } from "zod";
import type { PublicProfile, PublicRepository } from "../../domain/github";
import { EngineError } from "./client";
const count = z.number().int().nonnegative();
const timestamp = z.iso.datetime({ offset: true });
const text = z.string().nullable();
const profileSchema = z.object({
  login: z.string(),
  type: z.enum(["User", "Organization", "Bot"]),
  name: text,
  avatar_url: z.string(),
  bio: text,
  blog: text,
  location: text,
  created_at: timestamp,
  public_repos: count,
  followers: count,
  following: count,
});
function website(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(/^\w+:/.test(value) ? value : "https://" + value);
    return ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
export function profile(raw: unknown, user: string): PublicProfile {
  const p = profileSchema.parse(raw);
  if (p.login.toLowerCase() !== user) throw new EngineError("schema", 502);
  return {
    name: p.name || p.login,
    handle: p.login,
    avatar: /^https:\/\/avatars\.githubusercontent\.com\//.test(p.avatar_url)
      ? p.avatar_url
      : null,
    bio: p.bio ?? "",
    website: website(p.blog),
    location: p.location ?? "",
    joined: p.created_at.slice(0, 10),
    publicRepos: p.public_repos,
    following: p.following,
    followers: p.followers,
  };
}
const repo = z.object({
  name: z.string().regex(/^[\w.-]+$/),
  description: text,
  language: text,
  stargazers_count: count,
  forks_count: count,
  license: z.object({ spdx_id: text }).nullable(),
  topics: z.array(z.string()),
  created_at: timestamp,
  updated_at: timestamp,
  archived: z.boolean(),
  fork: z.boolean(),
  default_branch: z.string(),
});
export function repository(
  raw: unknown,
  user: string,
): PublicRepository | null {
  const guard = z
    .object({
      private: z.boolean(),
      visibility: z.string(),
      owner: z.object({ login: z.string() }),
    })
    .parse(raw);
  if (
    guard.private ||
    guard.visibility !== "public" ||
    guard.owner.login.toLowerCase() !== user
  )
    return null;
  const r = repo.parse(raw);
  return {
    name: r.name,
    description: r.description ?? "Description unavailable",
    language: r.language ?? "Unspecified",
    stars: r.stargazers_count,
    forks: r.forks_count,
    license: r.license?.spdx_id ?? "Unspecified",
    topics: r.topics,
    updated: r.updated_at,
    created: r.created_at,
    archived: r.archived,
    fork: r.fork,
    branch: r.default_branch,
    url: "https://github.com/" + user + "/" + encodeURIComponent(r.name),
    bytes: null,
  };
}
export const languageMap = z.record(z.string(), count);
export function languageStats(repos: PublicRepository[]) {
  const totals = new Map<string, number>();
  let analyzed = 0,
    bytes = 0;
  for (const r of repos) {
    if (!r.bytes) continue;
    analyzed++;
    for (const [name, n] of Object.entries(r.bytes)) {
      bytes += n;
      totals.set(name, (totals.get(name) ?? 0) + n);
    }
  }
  return {
    bytes,
    analyzed,
    languages: [...totals]
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([name, n]) => ({ name, share: (n / bytes) * 100 })),
  };
}
const eventTitles: Record<string, string> = {
  WatchEvent: "Starred a repository",
  PublicEvent: "Made a repository public",
  PushEvent: "Pushed commits",
  PullRequestEvent: "Pull request activity",
  IssuesEvent: "Issue activity",
  ReleaseEvent: "Release activity",
  ForkEvent: "Forked a repository",
  CreateEvent: "Created a repository",
};
export function events(raw: unknown, user: string) {
  return z
    .array(z.unknown())
    .parse(raw)
    .flatMap((item) => {
      const e = z.object({ public: z.boolean(), type: z.string() }).parse(item);
      if (!e.public || !Object.hasOwn(eventTitles, e.type)) return [];
      const v = z
        .object({
          id: z.string(),
          actor: z.object({ login: z.string() }),
          repo: z.object({ name: z.string().regex(/^[\w.-]+\/[\w.-]+$/) }),
          created_at: timestamp,
          payload: z.object({ ref_type: z.string().optional() }).nullable(),
        })
        .parse(item);
      if (
        v.actor.login.toLowerCase() !== user ||
        (e.type === "CreateEvent" && v.payload?.ref_type !== "repository")
      )
        return [];
      return [
        {
          id: v.id,
          date: v.created_at,
          title: eventTitles[e.type],
          repo: v.repo.name,
        },
      ];
    });
}
