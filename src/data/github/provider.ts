import { z } from "zod";
import type { DataProvider } from "../../domain/model";
import type {
  ProfileResult,
  PublicRepository,
  PublicDetails,
} from "../../domain/github";
import { normalizeUsername } from "../../lib/username";
import { GitHubClient, EngineError, SharedReads, MemoryCache } from "./client";
import {
  repository,
  events,
  profile,
  languageMap,
  languageStats,
} from "./normalize";
import { contributions } from "./contributions";
function explain(e: unknown) {
  if (e instanceof EngineError) {
    if (e.code === "busy" || e.code === "rate")
      return "Request limit reached. Retry in " + e.retry + " s.";
    if (e.code === "denied")
      return "GitHub denied access. Check the public-read credential.";
    if (e.code === "network") return "GitHub network request failed.";
  }
  return "Response could not be verified.";
}
export function createEngine(client = new GitHubClient(), ttl = 300000) {
  const profiles = new SharedReads<ProfileResult>(new MemoryCache(), ttl),
    details = new SharedReads<PublicDetails>(new MemoryCache(), ttl);
  const provider: DataProvider<
    { user: string; signal: AbortSignal },
    ProfileResult
  > = {
    async load({ user, signal }) {
      if (normalizeUsername(user) !== user)
        throw new EngineError("invalid", 400);
      return profiles.read(user, signal, async (sig) => ({
        profile: profile(await client.request("/users/" + user, sig), user),
        refreshed: new Date().toISOString(),
      }));
    },
  };
  async function loadDetails(user: string, signal: AbortSignal) {
    const identity = await provider.load({ user, signal });
    return details.read(user, signal, async (sig) => {
      const notes: string[] = [];
      const repos = new Map<string, PublicRepository>();
      let complete = false;
      async function directory() {
        try {
          for (let page = 1; page <= 2; page++) {
            const rows = z
              .array(z.unknown())
              .parse(
                await client.request(
                  "/users/" +
                    user +
                    "/repos?type=owner&sort=full_name&direction=asc&per_page=100&page=" +
                    page,
                  sig,
                ),
              );
            for (const row of rows) {
              const r = repository(row, user);
              if (r) repos.set(r.name.toLowerCase(), r);
            }
            if (
              rows.length < 100 ||
              repos.size === identity.profile.publicRepos
            ) {
              complete = repos.size === identity.profile.publicRepos;
              break;
            }
          }
          if (!complete)
            notes.push(
              "Incomplete repository directory. Up to 200 owned repositories are analyzed.",
            );
        } catch (e) {
          notes.push("Repository directory incomplete. " + explain(e));
        }
        const sample = [...repos.values()]
          .sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name))
          .slice(0, 8);
        let failed = "";
        for (let i = 0; i < sample.length; i += 2) {
          await Promise.all(
            sample.slice(i, i + 2).map(async (r) => {
              try {
                r.bytes = languageMap.parse(
                  await client.request(
                    "/repos/" +
                      user +
                      "/" +
                      encodeURIComponent(r.name) +
                      "/languages",
                    sig,
                  ),
                );
              } catch (e) {
                failed = explain(e);
              }
            }),
          );
          if (failed) break;
        }
        if (failed || sample.length < repos.size || !complete)
          notes.push("Partial language coverage. " + failed);
      }
      const [activity, calendar] = await Promise.all([
        client
          .request("/users/" + user + "/events/public?per_page=30", sig)
          .then((v) => events(v, user))
          .catch((e) => {
            notes.push("Public events unavailable. " + explain(e));
            return null;
          }),
        client.token
          ? contributions(client, user, sig).catch((e) => {
              notes.push(
                "Public contributions could not be verified. " + explain(e),
              );
              return null;
            })
          : Promise.resolve(null),
        directory(),
      ]);
      if (!client.token)
        notes.push(
          "Contribution calendar requires a server-side GitHub token.",
        );
      sig.throwIfAborted();
      const repositories = [...repos.values()];

      return {
        repositories,
        complete,
        stars: complete ? repositories.reduce((s, r) => s + r.stars, 0) : null,
        forks: complete ? repositories.reduce((s, r) => s + r.forks, 0) : null,
        days: calendar,
        events: activity,
        ...languageStats(repositories),
        refreshAfter: new Date(Date.now() + ttl + 1000).toISOString(),
        notes,
        refreshed: new Date().toISOString(),
      };
    });
  }
  return { profile: provider.load, details: loadDetails };
}
const ttl = Number(process.env.GITHUB_CACHE_TTL_SECONDS || 300);
export const engine = createEngine(
  new GitHubClient(),
  (Number.isFinite(ttl) ? Math.min(3600, Math.max(30, ttl)) : 300) * 1000,
);
