export class EngineError extends Error {
  constructor(
    public code:
      "invalid" | "missing" | "rate" | "network" | "schema" | "busy" | "denied",
    public status: number,
    public retry = 0,
  ) {
    super(code);
  }
}
export interface Cache<T> {
  get(key: string): Promise<T | undefined>;
  set(key: string, value: T, ttlMs: number): Promise<void>;
}
export class MemoryCache<T> implements Cache<T> {
  private items = new Map<string, { value: T; until: number }>();
  async get(key: string) {
    const item = this.items.get(key);
    if (item && item.until > Date.now()) return item.value;
    this.items.delete(key);
  }
  async set(key: string, value: T, ttlMs: number) {
    if (this.items.size >= 128)
      this.items.delete(this.items.keys().next().value!);
    this.items.set(key, { value, until: Date.now() + ttlMs });
  }
}
type Job<T> = {
  promise: Promise<T>;
  controller: AbortController;
  users: number;
};
export class SharedReads<T> {
  private jobs = new Map<string, Job<T>>();
  constructor(
    private cache: Cache<T>,
    private ttl: number,
  ) {}
  async read(
    key: string,
    signal: AbortSignal,
    load: (signal: AbortSignal) => Promise<T>,
  ) {
    signal.throwIfAborted();
    const hit = await this.cache.get(key);
    if (hit !== undefined) return hit;
    let job = this.jobs.get(key);
    if (!job) {
      if (this.jobs.size >= 6) throw new EngineError("busy", 429, 10);
      const controller = new AbortController();
      const promise = load(
        AbortSignal.any([controller.signal, AbortSignal.timeout(45000)]),
      )
        .then(async (value) => {
          await this.cache.set(key, value, this.ttl);
          return value;
        })
        .finally(() => {
          if (this.jobs.get(key)?.controller === controller)
            this.jobs.delete(key);
        });
      job = { promise, controller, users: 0 };
      this.jobs.set(key, job);
    }
    job.users++;
    const shared = job;
    return new Promise<T>((resolve, reject) => {
      const cancel = () => reject(new EngineError("network", 503));
      signal.addEventListener("abort", cancel, { once: true });
      if (signal.aborted) cancel();
      shared.promise
        .then(resolve, reject)
        .finally(() => signal.removeEventListener("abort", cancel));
    }).finally(() => {
      if (--shared.users === 0) {
        shared.controller.abort();
        if (this.jobs.get(key) === shared) this.jobs.delete(key);
      }
    });
  }
}
async function boundedText(response: Response) {
  const limit = 5_000_000;
  const reader = response.body?.getReader();
  if (!reader) return "";
  let size = 0,
    text = "";
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new EngineError("schema", 502);
      }
      text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
  } finally {
    reader.releaseLock();
  }
}
export class GitHubClient {
  private active = 0;
  private windowStart = 0;
  private used = 0;
  private blocked = new Map<string, number>();
  constructor(
    private fetcher: typeof fetch = fetch,
    readonly authenticated = false,
  ) {}
  async request(
    path: string,
    signal: AbortSignal,
    body?: object,
  ): Promise<unknown> {
    if (
      !/^\/(users|repos)\/[\w./?=&%-]+$/.test(path) &&
      !(path === "/graphql" && body)
    )
      throw new EngineError("invalid", 400);
    const resource = body ? "graphql" : "rest";
    const now = Date.now(),
      until = this.blocked.get(resource) ?? 0;
    if (until > now)
      throw new EngineError("rate", 429, Math.ceil((until - now) / 1000));
    if (now - this.windowStart >= 60000) {
      this.windowStart = now;
      this.used = 0;
    }
    if (this.used >= 50 || this.active >= 12)
      throw new EngineError("busy", 429, 60);
    signal.throwIfAborted();
    this.used++;
    this.active++;
    try {
      const response = await this.fetcher("https://api.github.com" + path, {
        method: body ? "POST" : "GET",
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "DevPulse",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.any([signal, AbortSignal.timeout(9000)]),
        body: body ? JSON.stringify(body) : undefined,
      });
      const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
      const exhausted = response.headers.get("x-ratelimit-remaining") === "0";
      if (exhausted) this.blocked.set(resource, Math.max(reset, now + 1000));
      const forbidden = response.status === 403;
      const limitSignal =
        exhausted ||
        response.headers.has("retry-after") ||
        (forbidden &&
          /rate limit|secondary limit/i.test(await boundedText(response)));
      if (response.status === 429 || (forbidden && limitSignal)) {
        const retry = Math.max(
          1,
          Number(response.headers.get("retry-after")) ||
            (exhausted && Math.ceil((reset - now) / 1000)) ||
            60,
        );
        this.blocked.set(resource, now + retry * 1000);
        throw new EngineError("rate", 429, retry);
      }
      if (forbidden || response.status === 401)
        throw new EngineError("denied", 403);
      if (response.status === 404) throw new EngineError("missing", 404);
      if (!response.ok) throw new EngineError("network", 502);
      const data = JSON.parse(await boundedText(response));
      if (
        body &&
        Array.isArray(data?.errors) &&
        data.errors.some(
          (e: unknown) =>
            typeof e === "object" &&
            e !== null &&
            "type" in e &&
            e.type === "RATE_LIMITED",
        )
      ) {
        const retry = Math.max(60, Math.ceil((reset - now) / 1000));
        this.blocked.set(resource, now + retry * 1000);
        throw new EngineError("rate", 429, retry);
      }
      return data;
    } catch (e) {
      if (e instanceof EngineError) throw e;
      throw new EngineError("network", 502);
    } finally {
      this.active--;
    }
  }
}
