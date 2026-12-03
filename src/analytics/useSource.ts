import { useEffect, useState } from "react";
import { read } from "../desktop/read";
import { liveSource, type Source } from "./model";
import type { ProfileResult, PublicDetails } from "../domain/github";
import { rememberProfile } from "../components/ProfileSearch";
export function useSource(user: string) {
  const [result, set] = useState<{
    user: string;
    data?: Source;
    error?: string;
  }>();
  useEffect(() => {
    if (!user) return;
    const ac = new AbortController();
    async function load() {
      try {
        const info = await read<ProfileResult>(user, "profile", ac.signal);
        if (ac.signal.aborted) return;
        rememberProfile(user);
        const data = await read<PublicDetails>(user, "details", ac.signal);
        if (!ac.signal.aborted) set({ user, data: liveSource(info, data) });
      } catch (e) {
        if (!ac.signal.aborted)
          set({
            user,
            error: e instanceof Error ? e.message : "Request failed",
          });
      }
    }
    void load();
    return () => ac.abort();
  }, [user]);
  return result?.user === user ? result : undefined;
}
