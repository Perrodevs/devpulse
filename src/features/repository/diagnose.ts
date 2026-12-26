import type { Intelligence } from "../../data/github/intelligence";

export function diagnose({ info, files, latest, queried }: Intelligence) {
  const checks = [
    [
      "README",
      files?.readme,
      30,
      "Add setup instructions and a working example.",
    ],
    [
      "License metadata",
      info.license,
      20,
      "Clarify reuse terms and verify license detection.",
    ],
    [
      "Contribution guide",
      files?.contributing,
      15,
      "Document how to run checks and submit a patch.",
    ],
    [
      "Issue template",
      files?.issue_template,
      10,
      "Ask for reproduction steps and expected behavior.",
    ],
    [
      "Pull request template",
      files?.pull_request_template,
      10,
      "Add a checklist for changes and verification.",
    ],
    [
      "Code of conduct",
      files?.code_of_conduct,
      5,
      "Set expectations for community participation.",
    ],
    [
      "Stable release",
      latest?.release,
      10,
      "If you distribute versions, review release readiness.",
    ],
  ] as const;
  const rows = checks.map(([label, signal, weight, action]) => ({
    label,
    weight,
    status:
      signal === undefined
        ? "Unknown"
        : signal === null
          ? "Not detected"
          : "Detected",
    action: signal === null ? action : null,
  }));
  const weightOf = (status: string) =>
    rows.reduce((sum, r) => sum + (r.status === status ? r.weight : 0), 0);
  const coverage = 100 - weightOf("Unknown");
  return {
    repository: info.full_name,
    queried,
    coverage,
    score: coverage
      ? Math.round((100 * weightOf("Detected")) / coverage)
      : null,
    rows,
    scope:
      "Public project documentation, community files and stable release metadata. Unknown checks are excluded. Tests, CI and code quality are not assessed.",
  };
}
export function markdown(report: ReturnType<typeof diagnose>) {
  return [
    "# Repository Doctor · " + report.repository,
    "Snapshot " + report.queried,
    "Score " +
      (report.score === null ? "unavailable" : report.score + "/100") +
      " · Weighted coverage " +
      report.coverage +
      "%",
    report.scope,
    ...report.rows.map(
      (r) =>
        "- " +
        r.label +
        " (" +
        r.weight +
        "%) — " +
        r.status +
        (r.action ? ". " + r.action : ""),
    ),
  ].join("\n\n");
}
