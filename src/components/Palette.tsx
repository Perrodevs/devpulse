import { useState, type RefObject } from "react";
import Link from "@/desktop/navigation";
import { Search, X, BookMarked } from "lucide-react";
import { nav } from "@/config/navigation";
import { requestGuide } from "@/features/guidance/controller";
import { normalizeUsername } from "@/lib/username";
export function Palette({
  dialog,
  names,
  destination,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  names: string[];
  destination: (slug: string) => string;
}) {
  const [query, setQuery] = useState("");
  const actions = [
    { name: "Appearance settings", url: "/settings#appearance", icon: Search },
    { name: "Restart onboarding", url: "#welcome", icon: Search },
    { name: "Replay guided tour", url: "#tour", icon: Search },
    ...nav.map((n) => ({
      name: n.label,
      url: destination(n.slug),
      icon: n.icon,
    })),
    ...names.map((name) => ({
      name,
      url: "/repositories?q=" + encodeURIComponent(name),
      icon: BookMarked,
    })),
  ].filter((n) => n.name.toLowerCase().includes(query.toLowerCase()));
  const handle = normalizeUsername(query);
  if (handle)
    actions.push({
      name: "Explore @" + handle + " on GitHub",
      url: "/developer/" + handle,
      icon: Search,
    });
  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Command palette"
      onClose={() => setQuery("")}
    >
      <div className="palettebar">
        <Search size={18} />
        <input
          autoFocus
          aria-label="Search pages and repositories"
          placeholder="Search pages, repositories or GitHub users..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              dialog.current?.querySelector("a")?.focus();
            }
            if (e.key === "Enter") dialog.current?.querySelector("a")?.click();
          }}
        />
        <button
          aria-label="Close search"
          className="icon"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <div className="results">
        {actions.map((a) => (
          <Link
            href={a.url}
            key={a.url}
            onClick={(event) => {
              dialog.current?.close();
              if (a.url === "#welcome" || a.url === "#tour") {
                event.preventDefault();
                requestGuide(a.url === "#welcome" ? "welcome" : "tour");
              }
            }}
          >
            <a.icon size={16} />
            {a.name}
          </Link>
        ))}
        {!actions.length && <p>No matches for “{query}”.</p>}
      </div>
    </dialog>
  );
}
