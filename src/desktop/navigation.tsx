import { useSyncExternalStore, type ComponentProps } from "react";
import { isTauri } from "@tauri-apps/api/core";
function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener("hashchange", cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener("hashchange", cb);
  };
}
function locationKey() {
  return isTauri()
    ? window.location.hash.slice(1) || "/"
    : location.pathname + location.search + location.hash;
}
export function useLocation() {
  return useSyncExternalStore(subscribe, locationKey);
}
export function usePathname() {
  return useLocation().split(/[?#]/)[0];
}
const router = {
  push(path: string) {
    if (!path.startsWith("/") || path.startsWith("//")) return;
    history.pushState(null, "", isTauri() ? "#" + path : path);
    window.dispatchEvent(new PopStateEvent("popstate"));
    const id = path.split("#")[1];
    requestAnimationFrame(() => {
      if (id) document.getElementById(id)?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
  },
};
export function useRouter() {
  return router;
}
export default function Link({
  href = "",
  onClick,
  ...props
}: ComponentProps<"a">) {
  return (
    <a
      {...props}
      href={isTauri() && href.startsWith("/") ? "#" + href : href}
      onClick={(e) => {
        onClick?.(e);
        if (
          !e.defaultPrevented &&
          href.startsWith("/") &&
          !e.ctrlKey &&
          !e.metaKey
        ) {
          e.preventDefault();
          router.push(href);
        }
      }}
    />
  );
}
