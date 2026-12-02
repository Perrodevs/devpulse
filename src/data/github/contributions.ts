import { z } from "zod";
import { GitHubClient, EngineError } from "./client";
import { periodStart } from "../../lib/username";
const query = `query PublicActivity($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){totalRepositoriesWithContributedCommits commits:commitContributionsByRepository(maxRepositories:50){contributions(first:100){pageInfo{hasNextPage} nodes{isRestricted occurredAt commitCount repository{visibility}}}} issues:issueContributions(first:100){pageInfo{hasNextPage} nodes{isRestricted occurredAt source:issue{repository{visibility}}}} pulls:pullRequestContributions(first:100){pageInfo{hasNextPage} nodes{isRestricted occurredAt source:pullRequest{repository{visibility}}}} reviews:pullRequestReviewContributions(first:100){pageInfo{hasNextPage} nodes{isRestricted occurredAt repository{visibility}}} repos:repositoryContributions(first:100){pageInfo{hasNextPage} nodes{isRestricted occurredAt repository{visibility}}}}}}`;
const visibility = z.object({
  visibility: z.enum(["PUBLIC", "PRIVATE", "INTERNAL"]),
});
const node = z.object({
  occurredAt: z.iso.datetime({ offset: true }),
  isRestricted: z.boolean(),
  repository: visibility.optional(),
  source: z.object({ repository: visibility }).optional(),
  commitCount: z.number().int().nonnegative().optional(),
});
const connection = z.object({
  pageInfo: z.object({ hasNextPage: z.boolean() }),
  nodes: z.array(node),
});
const collection = z.object({
  totalRepositoriesWithContributedCommits: z.number().int().nonnegative(),
  commits: z.array(z.object({ contributions: connection })),
  issues: connection,
  pulls: connection,
  reviews: connection,
  repos: connection,
});
export function publicDays(raw: unknown, from: string, to: string) {
  const wrap = z
    .object({
      errors: z.array(z.unknown()).optional(),
      data: z.object({
        user: z.object({ contributionsCollection: collection }),
      }),
    })
    .parse(raw);
  if (wrap.errors?.length) throw new EngineError("schema", 502);
  const c = wrap.data.user.contributionsCollection;
  const groups = [
    ...c.commits.map((g) => g.contributions),
    c.issues,
    c.pulls,
    c.reviews,
    c.repos,
  ];
  if (
    c.totalRepositoriesWithContributedCommits !== c.commits.length ||
    groups.some((g) => g.pageInfo.hasNextPage)
  )
    return null;
  const counts = new Map<string, number>();
  for (let t = Date.parse(from); t <= Date.parse(to); t += 86400000)
    counts.set(new Date(t).toISOString().slice(0, 10), 0);
  for (const [i, g] of groups.entries()) {
    for (const n of g.nodes) {
      if (n.isRestricted) continue;
      const repo = n.repository ?? n.source?.repository;
      if (!repo) throw new EngineError("schema", 502);
      if (repo.visibility !== "PUBLIC") continue;
      const date = new Date(n.occurredAt).toISOString().slice(0, 10);
      const num = i < c.commits.length ? n.commitCount : 1;
      if (num === undefined || !counts.has(date))
        throw new EngineError("schema", 502);
      counts.set(date, counts.get(date)! + num);
    }
  }
  return [...counts].map(([date, count]) => ({ date, count }));
}
export async function contributions(
  client: GitHubClient,
  user: string,
  signal: AbortSignal,
) {
  const end = new Date().toISOString().slice(0, 10);
  async function range(
    from: string,
    to: string,
    depth: number,
  ): Promise<{ date: string; count: number }[]> {
    const raw = await client.request("/graphql", signal, {
      query,
      variables: {
        login: user,
        from: from + "T00:00:00Z",
        to: to + "T23:59:59Z",
      },
    });
    const days = publicDays(raw, from, to);
    if (days) return days;
    if (depth === 3) throw new EngineError("schema", 502);
    const middle =
      Math.floor((Date.parse(from) + Date.parse(to)) / 2 / 86400000) * 86400000;
    return [
      ...(await range(
        from,
        new Date(middle).toISOString().slice(0, 10),
        depth + 1,
      )),
      ...(await range(
        new Date(middle + 86400000).toISOString().slice(0, 10),
        to,
        depth + 1,
      )),
    ];
  }
  return range(periodStart(end, 12), end, 0);
}
