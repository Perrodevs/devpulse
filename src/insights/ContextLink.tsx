import Link from "../desktop/navigation";
import type { Source } from "../analytics/model";
import type { Intelligence } from "../data/github/intelligence";
import { profileSnapshot, repoSnapshot, type Scope } from "./source";
import { storeSnapshot } from "./storage";

export function ContextLink({
  scope = "Developer",
  first = "",
  second = "",
  profiles = [],
  repos = [],
}: {
  scope?: Scope;
  first?: string;
  second?: string;
  profiles?: Source[];
  repos?: Intelligence[];
}) {
  const query = new URLSearchParams({ scope, first, second });
  return (
    <Link
      className="button"
      href={"/insights?" + query}
      onClick={() => {
        for (const p of profiles)
          if (p.origin === "Public GitHub") storeSnapshot(profileSnapshot(p));
        for (const r of repos) storeSnapshot(repoSnapshot(r));
      }}
    >
      Open insights
    </Link>
  );
}
