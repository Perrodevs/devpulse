import { useEffect, useState } from "react";
import { repositoryResponse } from "@/desktop/transport";
import { EngineError } from "@/data/github/client";
import type { Intelligence } from "@/data/github/intelligence";
const loaded = new Map<string, Intelligence["info"]>();
export const loadedRepositories = () => [...loaded.values()];
export function useRepository(key: string, revision = 0) {
  const [state, set] = useState<{
    key: string;
    revision: number;
    data?: Intelligence;
    error?: string;
  }>();
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    repositoryResponse(key, controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        loaded.delete(key);
        loaded.set(key, data.info);
        if (loaded.size > 50) loaded.delete(loaded.keys().next().value!);
        set({ key, revision, data });
      },
      (e) => {
        if (controller.signal.aborted) return;
        const errors: Record<string, string> = {
          missing: "Public repository not found.",
          invalid: "Enter an owner/repository.",
          denied: "GitHub denied access.",
          schema: "Public repository identity could not be verified.",
          network: "GitHub network request failed.",
        };
        const error =
          e instanceof EngineError
            ? e.code === "rate" || e.code === "busy"
              ? "Request limit reached. Retry in " + e.retry + " seconds."
              : errors[e.code]
            : "Could not reach the repository service.";
        set({ key, revision, error });
      },
    );
    return () => controller.abort();
  }, [key, revision]);
  return state?.key === key && state.revision === revision ? state : undefined;
}
