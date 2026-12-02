import { GitCommitHorizontal, GitPullRequest, Tag } from "lucide-react";
import type { Dataset } from "@/domain/model";
import Link from "@/desktop/navigation";
export function Timeline({ events }: { events: Dataset["events"] }) {
  return (
    <section className="panel chartpanel timeline">
      <h2>
        <GitCommitHorizontal />
        Recent contribution activity
      </h2>
      <ol>
        {events.map((e) => {
          const Icon = {
            commit: GitCommitHorizontal,
            pull: GitPullRequest,
            release: Tag,
          }[e.kind];
          return (
            <li key={e.date}>
              <Icon />
              <span>
                {e.title}{" "}
                <Link href={"/repositories?q=" + e.repo}>{e.repo}</Link>
              </span>
              <time>{e.date}</time>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
