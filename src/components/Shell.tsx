import { useEffect, useRef, useState } from "react";
import Link from "@/desktop/navigation";
import { usePathname, useLocation } from "@/desktop/navigation";
import {
  Activity,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Menu,
  X,
  ChevronRight,
  Layers,
} from "lucide-react";
import { nav } from "@/config/navigation";
import { Guidance } from "@/features/guidance/Guidance";
import { Palette } from "./Palette";
export function Shell({
  children,
  names,
}: {
  children: React.ReactNode;
  names: string[];
}) {
  const path = usePathname();
  const location = useLocation();
  const analyticsUser =
    path === "/analytics" &&
    new URL(location, "https://devpulse.local").searchParams.get("user");
  const live = path.startsWith("/developer/") || !!analyticsUser;
  const insights = path === "/insights" || path === "/ai-insights";
  const publicWorkspace =
    live ||
    path.startsWith("/explorer") ||
    ["/compare", "/developers", "/repository-compare"].includes(path);
  const profilePath = analyticsUser
    ? "/developer/" + encodeURIComponent(analyticsUser)
    : path;
  const destination = (slug: string) =>
    live && slug === "analytics"
      ? "/analytics?user=" + profilePath.split("/")[2]
      : live && ["", "repositories"].includes(slug)
        ? profilePath +
          ({ repositories: "#repositories", analytics: "#analytics" }[slug] ??
            "")
        : "/" + slug;
  const [compact, setCompact] = useState(false),
    [mobile, setMobile] = useState(false);
  const modal = useRef<HTMLDialogElement>(null),
    drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        if (document.querySelector("dialog[open]") && !modal.current?.open)
          return;
        e.preventDefault();
        if (modal.current?.open) modal.current.close();
        else modal.current?.showModal();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const brand = (
    <span className="brand">
      <span className="brandmark">
        <Activity size={22} strokeWidth={2.6} />
      </span>
      <span className="brandtext">DevPulse</span>
    </span>
  );
  const links = (start: number, end: number) =>
    nav.slice(start, end).map((n) => (
      <Link
        key={n.slug}
        title={n.label}
        aria-label={n.label}
        aria-current={
          path === "/" + n.slug ||
          (n.slug === "explorer" && path.startsWith("/explorer/"))
            ? "page"
            : undefined
        }
        onClick={() => drawer.current?.close()}
        href={destination(n.slug)}
      >
        <n.icon size={17} />
        <span>{n.label}</span>
      </Link>
    ));
  const menu = (
    <>
      <div className="brandrow">{brand}</div>
      <nav aria-label="Workspace">{links(0, nav.length - 2)}</nav>
      <div className="sidebottom">
        <nav aria-label="Support">{links(nav.length - 2, nav.length)}</nav>
        <div className="workspace">
          <Layers size={17} />
          <span>
            {insights
              ? "Insights workspace"
              : publicWorkspace
                ? "GitHub workspace"
                : "Demo workspace"}
            <small>DEVPULSE v1.0.0-beta.1</small>
          </span>
        </div>
      </div>
    </>
  );
  return (
    <div className={"shell " + (compact ? "compact" : "")}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <aside>{menu}</aside>
      <dialog ref={drawer} onClose={() => setMobile(false)} className="drawer">
        <button
          className="icon close"
          aria-label="Close navigation"
          onClick={() => drawer.current?.close()}
        >
          <X />
        </button>
        {menu}
      </dialog>
      <div className="body">
        <header className="top">
          <div className="crumb">
            <button
              className="icon desktop"
              aria-label="Toggle sidebar"
              onClick={() => setCompact(!compact)}
            >
              {compact ? <PanelLeftOpen /> : <PanelLeftClose />}
            </button>
            <button
              className="icon mobile"
              aria-label="Open navigation"
              aria-expanded={mobile}
              onClick={() => {
                drawer.current?.showModal();
                setMobile(true);
              }}
            >
              <Menu />
            </button>
            <span>Workspace</span>
            <ChevronRight size={13} />
            <strong>
              {nav.find((n) => "/" + n.slug === path)?.label ??
                (live ? "Public profile" : "Page")}
            </strong>
          </div>
          <div className="tools">
            <button
              className="search"
              aria-label="Global search"
              onClick={() => modal.current?.showModal()}
            >
              <Search size={15} />
              <span>Search workspace...</span>
              <kbd>⌘ K</kbd>
            </button>
            <span className="demo">
              <i />
              {insights
                ? "Insights"
                : publicWorkspace
                  ? "Public GitHub"
                  : "Demo mode"}
            </span>
            <Link
              className="icon"
              href="/settings#appearance"
              aria-label="Appearance settings"
              title="Appearance settings"
            >
              <Sun />
            </Link>
          </div>
        </header>
        <main id="main">{children}</main>
      </div>
      <Guidance />
      <Palette
        destination={destination}
        dialog={modal}
        names={live ? [] : names}
      />
    </div>
  );
}
