import { invoke, isTauri } from "@tauri-apps/api/core";
import { z } from "zod";
import {
  applySelection,
  providers,
  usage,
  type Config,
  type Finding,
  type Operation,
  type ProviderAdapter,
} from "./contracts";
export function address(c: Config) {
  if (c.kind === "builtin") return "";
  let url: URL;
  try {
    url = new URL(c.base);
  } catch {
    throw Error("Enter a valid provider URL.");
  }
  const local =
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    /^127\.(\d{1,3}\.){2}\d{1,3}$/.test(url.hostname);
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !/^[\w/.-]*$/.test(url.pathname)
  )
    throw Error("Use a base URL without credentials, query or fragment.");
  if (providers[c.kind].mode === "cloud") {
    if (
      local ||
      url.protocol !== "https:" ||
      !url.hostname.includes(".") ||
      (c.kind === "openai" &&
        url.href.replace(/\/$/, "") !== providers.openai.base)
    )
      throw Error("Cloud requires the configured public HTTPS endpoint.");
  } else if (!local || !["http:", "https:"].includes(url.protocol))
    throw Error("Local inference requires a loopback address.");
  return url.href.replace(/\/$/, "");
}
export type ProviderErrorCode =
  | "authorization"
  | "connection"
  | "timeout"
  | "rate"
  | "cancelled"
  | "schema"
  | "configuration";
export class ProviderFailure extends Error {
  constructor(
    public code: ProviderErrorCode,
    message: string,
  ) {
    super(message);
  }
}
function failure(error: unknown): ProviderFailure {
  const raw = typeof error === "string" ? error : "";
  const matches: [RegExp, ProviderErrorCode, string][] = [
    [/cancel/i, "cancelled", "Request cancelled."],
    [/timed out/i, "timeout", "Provider timed out."],
    [
      /rate limit|busy|running/i,
      "rate",
      "Provider is busy or rate-limited. Retry later.",
    ],
    [
      /credential|authorization/i,
      "authorization",
      "Provider authorization failed. Check the key for this endpoint.",
    ],
    [
      /unreachable|lookup failed|Interrupted/i,
      "connection",
      "Provider unreachable. Check its server and address.",
    ],
    [
      /response|evidence|output/i,
      "schema",
      "The provider returned an invalid or unsupported evidence response.",
    ],
  ];
  for (const [pattern, code, notice] of matches)
    if (pattern.test(raw)) return new ProviderFailure(code, notice);
  return new ProviderFailure(
    "configuration",
    "Check the provider address, installed model and configuration.",
  );
}
let next = 0;
async function request(
  c: Config,
  action: Operation,
  facts: Finding[],
  signal: AbortSignal,
  authorized: boolean,
) {
  address(c);
  signal.throwIfAborted();
  if (providers[c.kind].mode === "cloud" && !authorized)
    throw Error("Review the destination and authorize this request.");
  if (!isTauri())
    throw Error(
      "Open the desktop app to contact an inference provider. Built-in is available here.",
    );
  const id = ++next;
  const cancel = () => {
    void invoke("ai_cancel", { id }).catch(() => {});
  };
  const pending = invoke("ai_request", {
    id,
    config: c,
    action,
    facts,
    authorized,
  });
  signal.addEventListener("abort", cancel, { once: true });
  try {
    const result = await pending;
    signal.throwIfAborted();
    return result;
  } catch (e) {
    signal.throwIfAborted();
    throw failure(e);
  } finally {
    signal.removeEventListener("abort", cancel);
  }
}
export const adapter: ProviderAdapter = {
  async discover(c, s, a) {
    return z
      .object({ models: z.array(z.string()).max(128) })
      .parse(await request(c, "discover", [], s, a)).models;
  },
  async generate(c, context, s, a) {
    const parsed = z
      .object({ highlights: z.array(z.string()), usage })
      .strict()
      .parse(await request(c, "generate", context, s, a));
    return {
      ...applySelection({ highlights: parsed.highlights }, context),
      usage: parsed.usage,
    };
  },
};
export function keyAction(
  config: Config,
  action: "status" | "save" | "remove",
) {
  address(config);
  if (!isTauri())
    throw Error("Credential storage is available in the desktop app.");
  return invoke<boolean>("ai_credential", { config, action });
}
export const message = (e: unknown) =>
  e instanceof Error
    ? e.message
    : typeof e === "string"
      ? e
      : "Operation failed.";
