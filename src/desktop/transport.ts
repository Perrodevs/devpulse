import { invoke, isTauri } from "@tauri-apps/api/core";
import { createEngine } from "@/data/github/provider";
import { GitHubClient, EngineError } from "@/data/github/client";
import {
  cacheGeneration,
  cachePublicReply,
  cachedPublicReply,
  clearPublicCache,
} from "./cache";
export interface Connection {
  connected: boolean;
  quota: Record<
    string,
    { remaining: number | null; reset: number | null; blocked_until: number }
  >;
}
let nextId = 0;
type Reply = { status: number; headers: Record<string, string>; body: unknown };
const nativeFetch: typeof fetch = async (input, init) => {
  const url = new URL(String(input));
  if (url.origin !== "https://api.github.com")
    throw new Error("Invalid upstream");
  const [, group, user, repo, action] = url.pathname.split("/");
  let operation;
  if (url.pathname === "/graphql") {
    const { variables: v } = JSON.parse(String(init?.body));
    operation = {
      kind: "calendar",
      user: v.login,
      from: v.from.slice(0, 10),
      to: v.to.slice(0, 10),
    };
  } else if (group === "repos" && action === "languages")
    operation = { kind: "languages", user, repo: decodeURIComponent(repo) };
  else if (group === "users" && repo === "repos")
    operation = {
      kind: "repositories",
      user,
      page: Number(url.searchParams.get("page")),
    };
  else if (group === "users" && repo === "events")
    operation = { kind: "events", user };
  else if (group === "users" && !repo) operation = { kind: "profile", user };
  else throw new Error("Unsupported GitHub operation");
  const key = url.pathname + url.search,
    publicRead = operation.kind !== "calendar",
    epoch = cacheGeneration();
  const signal = init?.signal;
  signal?.throwIfAborted();
  if (publicRead) {
    const hit = cachedPublicReply(key);
    if (hit !== undefined) return Response.json(hit);
  }
  const id = ++nextId;
  const cancel = () => {
    void invoke("cancel_request", { id }).catch(() => {});
  };
  const request = invoke<Reply>("github_request", { operation, id });
  signal?.addEventListener("abort", cancel, { once: true });
  try {
    const reply = await request;
    signal?.throwIfAborted();
    if (publicRead && reply.status === 200)
      cachePublicReply(key, reply.body, epoch);
    return Response.json(reply.body, {
      status: reply.status,
      headers: reply.headers,
    });
  } finally {
    signal?.removeEventListener("abort", cancel);
  }
};
let engine: Promise<ReturnType<typeof createEngine>> | undefined;
export function resetEngine() {
  engine = undefined;
  clearPublicCache();
}
export async function workspaceResponse(
  user: string,
  section: "profile" | "details",
  signal: AbortSignal,
) {
  if (!isTauri())
    return fetch("/api/developer/" + user + "?section=" + section, {
      signal,
      cache: "no-store",
    });
  engine ??= invoke<Connection>("connection_status")
    .then(
      (s) => s.connected,
      () => false,
    )
    .then((connected) =>
      createEngine(new GitHubClient(nativeFetch, connected)),
    );
  try {
    const e = await engine;
    return Response.json(
      section === "profile"
        ? await e.profile({ user, signal })
        : await e.details(user, signal),
    );
  } catch (error) {
    if (signal.aborted) throw error;
    const e =
      error instanceof EngineError ? error : new EngineError("schema", 502);
    return Response.json(
      { code: e.code, retry: e.retry },
      { status: e.status },
    );
  }
}
