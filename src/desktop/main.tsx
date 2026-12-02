import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { Status } from "@/components/Status";
import { Workspace } from "@/features/Workspace";
import { LiveWorkspace } from "@/features/LiveWorkspace";
import { dataset, demoProvider } from "@/data/demo";
import { nav } from "@/config/navigation";
import { normalizeUsername } from "@/lib/username";
import { useLocation } from "./navigation";
import type { Scenario } from "@/domain/model";
import "@/app/globals.css";
function Demo({
  slug,
  q,
  scenario,
}: {
  slug: string;
  q: string;
  scenario: Scenario;
}) {
  const [state, setState] = useState(scenario);
  useEffect(() => {
    if (scenario !== "loading") return;
    let active = true;
    demoProvider.load("loading").then(() => {
      if (active) setState("ready");
    });
    return () => {
      active = false;
    };
  }, [scenario]);
  return state === "ready" ? (
    <Workspace slug={slug} query={q} data={dataset} />
  ) : (
    <Status kind={state} />
  );
}
function App() {
  const path = useLocation(),
    url = new URL(path, "https://devpulse.local");
  const slug = url.pathname.slice(1);
  const live = /^developer\/([^/]+)$/.exec(slug);
  const user = live && normalizeUsername(live[1]);
  const scenario = url.searchParams.get("scenario");
  return (
    <Shell names={dataset.repositories.map((r) => r.name)}>
      {user ? (
        <LiveWorkspace key={user} user={user} />
      ) : nav.some((n) => n.slug === slug) ? (
        <Demo
          key={url.pathname + url.search}
          slug={slug}
          q={url.searchParams.get("q") ?? ""}
          scenario={
            scenario === "error" ||
            scenario === "loading" ||
            scenario === "empty"
              ? scenario
              : "ready"
          }
        />
      ) : (
        <section className="panel status">
          <h1>Page not found</h1>
        </section>
      )}
    </Shell>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
