import { cacheGeneration } from "../desktop/cache";
import { demo } from "../analytics/demo";
import { liveSource, type Source } from "../analytics/model";
import { EngineError } from "../data/github/client";
import { read, RequestFailure } from "../desktop/read";
import { repositoryResponse } from "../desktop/transport";
import type { ProfileResult, PublicDetails } from "../domain/github";
import { normalizeUsername } from "../lib/username";
import { repositoryKey, type Intelligence } from "../data/github/intelligence";
import { comparisonFacts, developerFacts, repositoryFacts } from "./rules";
import { cached, storeSnapshot, type Snapshot } from "./storage";
import type { Finding } from "./contracts";
export const scopes = [
  "Developer",
  "Repository",
  "Technology",
  "Compare developers",
  "Compare repositories",
] as const;
export type Scope = (typeof scopes)[number];
export function profileSnapshot(s: Source): Snapshot {
  return {
    key: "user/" + s.handle.toLowerCase(),
    at: Date.parse(s.asOf),
    facts: developerFacts(s),
    languages: [
      ...new Set(
        s.repos.map((r) => r.language).filter((v) => v && v !== "Unknown"),
      ),
    ],
  };
}
export function repoSnapshot(r: Intelligence): Snapshot {
  return {
    key: "repo/" + r.info.full_name.toLowerCase(),
    at: Date.parse(r.queried),
    facts: repositoryFacts(r),
    languages: r.languages ? Object.keys(r.languages) : null,
  };
}
async function snapshot(
  input: string,
  repo: boolean,
  signal: AbortSignal,
): Promise<Snapshot> {
  if (!repo && !input.trim()) return profileSnapshot(demo);
  const identity = repo ? repositoryKey(input) : normalizeUsername(input);
  if (!identity)
    throw Error(
      repo
        ? "Enter a valid owner/repository."
        : "Enter a valid GitHub username.",
    );
  const key = (repo ? "repo/" : "user/") + identity.toLowerCase(),
    candidate = cached(key);
  const previous =
    candidate && candidate.at <= Date.now() ? candidate : undefined;
  const epoch = cacheGeneration();
  if (previous && Date.now() - previous.at < 300000) return previous;
  try {
    let result: Snapshot;
    if (repo) {
      result = repoSnapshot(await repositoryResponse(identity, signal));
    } else {
      const profile = await read<ProfileResult>(identity, "profile", signal);
      const data = await read<PublicDetails>(identity, "details", signal);
      result = profileSnapshot(liveSource(profile, data));
    }
    signal.throwIfAborted();
    if (epoch === cacheGeneration()) storeSnapshot(result);
    return result;
  } catch (e) {
    signal.throwIfAborted();
    const transient =
      e instanceof EngineError
        ? ["network", "rate", "busy"].includes(e.code)
        : e instanceof RequestFailure
          ? /network|limit/i.test(e.message)
          : e instanceof TypeError;
    if (!previous || !transient || epoch !== cacheGeneration()) throw e;
    return {
      ...previous,
      facts: previous.facts.map((f) => ({
        ...f,
        limitation: "Saved snapshot; refresh unavailable. " + f.limitation,
      })),
    };
  }
}
export async function contextFor(
  scope: Scope,
  first: string,
  second: string,
  signal: AbortSignal,
): Promise<Finding[]> {
  const comparing = scope.startsWith("Compare"),
    repo =
      scope === "Repository" ||
      scope === "Compare repositories" ||
      (scope === "Technology" && first.includes("/"));
  if (
    comparing &&
    (!first.trim() ||
      !second.trim() ||
      (repo
        ? repositoryKey(first) === repositoryKey(second)
        : normalizeUsername(first) === normalizeUsername(second)))
  )
    throw Error("Enter two different public sources.");
  if (comparing) {
    const [a, b] = await Promise.all([
      snapshot(first, repo, signal),
      snapshot(second, repo, signal),
    ]);
    return comparisonFacts(
      a.facts,
      b.facts,
      a.languages && b.languages
        ? a.languages.filter((v) => b.languages!.includes(v))
        : null,
    );
  }
  const s = await snapshot(first, repo, signal);
  return scope === "Technology"
    ? s.facts.filter((f) => f.category === "Technology")
    : s.facts;
}
