import { Insights } from "@/insights/Insights";
import { RepositoryCompare } from "@/features/repository/RepositoryCompare";
import { Explorer } from "@/features/repository/Explorer";
import { repositoryKey } from "@/data/github/intelligence";
import { Analytics } from "@/analytics/Analytics";
import { Compare } from "@/analytics/Compare";
import { Developers } from "@/analytics/Developers";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { Status } from "@/components/Status";
import { Workspace } from "@/features/Workspace";
import { LiveWorkspace } from "@/features/LiveWorkspace";
import { dataset, demoProvider } from "@/data/demo";
import { nav } from "@/config/navigation";
import { normalizeUsername } from "@/lib/username";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useRouter, useLocation } from "./navigation";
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
  const router = useRouter();
  useEffect(() => {
    if (!isTauri()) return;
    const listener = listen<string>("workspace-action", ({ payload }) => {
      if (document.querySelector("dialog[open]")) return;
      if (payload === "pulse-settings") router.push("/settings");
      if (payload === "pulse-search")
        document.querySelector<HTMLButtonElement>(".tools .search")?.click();
    });
    const external = (event: MouseEvent) => {
      const link = (event.target as Element)?.closest<HTMLAnchorElement>(
        "a[href]",
      );
      if (!link || !/^https?:/i.test(link.getAttribute("href") ?? "")) return;
      event.preventDefault();
      void invoke("open_external", { url: link.href }).catch(() =>
        window.alert("This external link could not be opened."),
      );
    };
    document.addEventListener("click", external, true);
    return () => {
      void listener.then((unlisten) => unlisten());
      document.removeEventListener("click", external, true);
    };
  }, [router]);
  const path = useLocation(),
    url = new URL(path, "https://devpulse.local");
  const slug = url.pathname.slice(1);
  const live = /^developer\/([^/]+)$/.exec(slug);
  const user = live && normalizeUsername(live[1]);
  const scenario = url.searchParams.get("scenario");
  return (
    <Shell names={dataset.repositories.map((r) => r.name)}>
      {slug === "insights" || slug === "ai-insights" ? (
        <Insights key={url.search} query={url.searchParams} />
      ) : slug === "repository-compare" ? (
        <RepositoryCompare
          initial={repositoryKey(url.searchParams.get("first") ?? "") ?? ""}
        />
      ) : slug === "explorer" ||
        (slug.startsWith("explorer/") && repositoryKey(slug.slice(9))) ? (
        <Explorer key={slug} repo={repositoryKey(slug.slice(9)) ?? ""} />
      ) : slug === "analytics" ? (
        <Analytics
          key={url.search}
          user={normalizeUsername(url.searchParams.get("user") ?? "") ?? ""}
        />
      ) : slug === "compare" ? (
        <Compare />
      ) : slug === "developers" ? (
        <Developers />
      ) : user ? (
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
