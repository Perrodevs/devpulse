import { normalizeUsername } from "@/lib/username";
import { engine } from "@/data/github/provider";
import { EngineError } from "@/data/github/client";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const user = normalizeUsername(username);
  const section = new URL(request.url).searchParams.get("section") ?? "profile";
  try {
    if (
      !user ||
      user !== username.toLowerCase() ||
      !["profile", "details"].includes(section)
    )
      throw new EngineError("invalid", 400);
    const value =
      section === "profile"
        ? await engine.profile({ user, signal: request.signal })
        : await engine.details(user, request.signal);
    return Response.json(value, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const error = e instanceof EngineError ? e : new EngineError("schema", 502);
    return Response.json(
      { code: error.code, retry: error.retry },
      {
        status: error.status,
        headers: {
          "Cache-Control": "no-store",
          ...(error.retry ? { "Retry-After": String(error.retry) } : {}),
        },
      },
    );
  }
}
