import type { Repository } from "../../domain/model";
import type { PublicRepository } from "../../domain/github";

export function priorities(repos: Repository[], snapshot: string) {
  return repos
    .filter(
      (r) =>
        !(
          "url" in r &&
          ((r as PublicRepository).fork || (r as PublicRepository).archived)
        ),
    )
    .map((repo) => {
      const age = Math.floor(
        (Date.parse(snapshot) - Date.parse(repo.updated)) / 86400000,
      );
      const reasons: { points: number; text: string; quick: boolean }[] = [];
      function add(points: number, text: string, quick = false) {
        reasons.push({ points, text, quick });
      }
      if (
        !repo.description.trim() ||
        repo.description === "Description unavailable"
      )
        add(
          30,
          "Check the public description and add a short summary if missing.",
          true,
        );
      if (repo.license === "Unspecified" || repo.license === "NOASSERTION")
        add(25, "Verify the license. No standard identifier was reported.");
      if (age >= 90)
        add(
          20,
          "Last update " +
            age +
            " days ago. Check whether maintenance is still needed.",
        );
      if (!repo.topics.length)
        add(15, "Add topics to make the project easier to find.", true);
      if (repo.stars > 0)
        add(
          Math.min(10, Math.ceil(Math.log2(repo.stars + 1))),
          repo.stars +
            " stars. Review the getting-started guide for new users.",
        );
      return {
        repo,
        reasons,
        score: reasons.reduce((total, r) => total + r.points, 0),
      };
    })
    .filter((r) => r.score > 0)
    .sort(
      (a, b) => b.score - a.score || a.repo.name.localeCompare(b.repo.name),
    );
}
