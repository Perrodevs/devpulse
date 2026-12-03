import { workspaceResponse } from "./transport";
export class RequestFailure extends Error {
  constructor(
    public message: string,
    public retry: number,
  ) {
    super(message);
  }
}
export async function read<T>(
  user: string,
  section: "profile" | "details",
  signal: AbortSignal,
): Promise<T> {
  const r = await workspaceResponse(user, section, signal);
  if (!r.ok) {
    const errors: Record<string, string> = {
      denied: "GitHub denied access",
      missing: "Profile not found",
      rate: "GitHub rate limit exceeded",
      busy: "Workspace request limit reached",
      network: "GitHub network error",
      schema: "GitHub data could not be verified",
      invalid: "Invalid username",
    };
    const body = await r.json();
    throw new RequestFailure(
      errors[body.code] ?? "GitHub request failed",
      body.retry || 0,
    );
  }
  return r.json();
}
