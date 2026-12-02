"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { usePreferences, updatePreferences } from "@/preferences/store";
import { Welcome } from "./Welcome";
import type { Guide } from "./controller";
import { Tour } from "./Tour";
export function Guidance() {
  const preferences = usePreferences(),
    router = useRouter(),
    path = usePathname();
  const [replay, setReplay] = useState(false),
    [tourPath, setTourPath] = useState<string | null>(null);
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) {
    setLastPath(path);
    if (tourPath === lastPath) setTourPath(null);
  }
  useEffect(() => {
    function handle(event: Event) {
      const guide = (event as CustomEvent<Guide>).detail;
      if (guide === "welcome") {
        setTourPath(null);
        setReplay(true);
      } else if (guide === "tour") {
        const dest = path.startsWith("/developer/") ? path : "/";
        setTourPath(dest);
        if (path !== dest) router.push(dest);
      }
    }
    window.addEventListener("devpulse:guide", handle);
    return () => window.removeEventListener("devpulse:guide", handle);
  }, [path, router]);
  if (replay || preferences?.welcome === "new")
    return (
      <Welcome
        finish={(status, dest, tour) => {
          updatePreferences({ welcome: status });
          setReplay(false);
          if (tour) {
            dest = dest ?? (path.startsWith("/developer/") ? path : "/");
            setTourPath(dest);
          }
          if (dest && dest !== path) router.push(dest);
        }}
      />
    );
  return tourPath && path === tourPath ? (
    <Tour onExit={() => setTourPath(null)} />
  ) : null;
}
