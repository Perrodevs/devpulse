import { useEffect, useRef, useState } from "react";
import { BrainCircuit, History, ScanText } from "lucide-react";
import { isTauri } from "@tauri-apps/api/core";
import Link from "../desktop/navigation";
import { providers, type Config, type Finding, type Report } from "./contracts";
import { adapter, message } from "./provider";
import { getConfig, history, remember, save } from "./storage";
import { contextFor, scopes, type Scope } from "./source";
import { EngineSelect, prior } from "./Settings";
import { exportInsights } from "./export";

type Review = { c: Config; facts: Finding[]; subject: string };
export function Insights({ query }: { query: URLSearchParams }) {
  const initial = query.get("scope") as Scope;
  const [scope, setScope] = useState<Scope>(
      scopes.includes(initial) ? initial : "Developer",
    ),
    [first, setFirst] = useState(query.get("first") ?? ""),
    [second, setSecond] = useState(query.get("second") ?? "");
  const [c, setC] = useState(getConfig),
    [review, setReview] = useState<Review | null>(null),
    [active, select] = useState<Report | null>(null),
    [rows, list] = useState(history),
    [status, notice] = useState(""),
    [busy, lock] = useState(false);
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  const compare = scope.startsWith("Compare"),
    repo = scope === "Repository" || scope === "Compare repositories";
  function reset() {
    setReview(null);
    notice("");
  }
  async function execute(fn: (s: AbortSignal) => Promise<void>) {
    if (job.current) return;
    const ac = new AbortController();
    job.current = ac;
    lock(true);
    try {
      await fn(ac.signal);
    } catch (e) {
      if (!ac.signal.aborted)
        notice(
          message(e) || "Source unavailable. Check the repository or profile.",
        );
    } finally {
      if (job.current === ac) {
        lock(false);
        job.current = null;
      }
    }
  }
  function publish(
    c: Config,
    findings: Finding[],
    subject: string,
    usage?: Report["usage"],
    briefing?: Report["briefing"],
  ) {
    const r: Report = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      subject,
      kind: c.kind,
      model: c.kind === "builtin" ? "Deterministic rules" : c.model,
      findings,
      briefing,
      usage,
    };
    select(r);
    setReview(null);
    try {
      remember(r);
      list(history());
      notice("Analysis ready.");
    } catch {
      notice("Analysis ready. Local history could not be saved.");
    }
  }
  function prepare() {
    reset();
    void execute(async (s) => {
      notice("Preparing evidence…");
      const facts = await contextFor(scope, first, second, s);
      s.throwIfAborted();
      const subject =
        scope +
        " · " +
        (first.trim() || "Offline demo") +
        (compare ? " / " + second.trim() : "");
      if (c.kind === "builtin") {
        publish(c, facts, subject);
        return;
      }
      setReview({ c: { ...c }, facts, subject });
      notice("Review the evidence before generation.");
    });
  }
  function generate(r: Review) {
    void execute(async (s) => {
      notice("Waiting for " + providers[r.c.kind].label + "…");
      const out = await adapter.generate(r.c, r.facts, s, true);
      s.throwIfAborted();
      publish(r.c, out.findings, r.subject, out.usage, out.briefing);
    });
  }
  function replace(next: Report[]) {
    try {
      save("history", next);
      list(next);
      if (active && !next.some((r) => r.id === active.id)) select(null);
    } catch {
      notice("Could not change local history.");
    }
  }
  return (
    <div className="analysis intel">
      <div className="eyebrow">
        <span />
        DEVELOPER INTELLIGENCE
      </div>
      <h1>Insights</h1>
      <section className="panel chartpanel">
        <h2>
          <BrainCircuit size={19} /> Analyze public evidence
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            prepare();
          }}
        >
          <fieldset disabled={busy}>
            <div className="analysis-controls">
              <label>
                Analysis type{" "}
                <select
                  value={scope}
                  onChange={(e) => {
                    setScope(e.target.value as Scope);
                    reset();
                  }}
                >
                  {scopes.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <EngineSelect
                kind={c.kind}
                onChange={(k) => {
                  setC(prior(k));
                  reset();
                }}
              />
            </div>
            <div className="analysis-controls">
              <label>
                {repo
                  ? "Repository"
                  : scope === "Technology"
                    ? "Profile or repository"
                    : "GitHub profile"}{" "}
                <input
                  required={repo || compare}
                  value={first}
                  onChange={(e) => {
                    setFirst(e.target.value);
                    reset();
                  }}
                  placeholder={
                    repo
                      ? "octocat/Hello-World"
                      : "Leave blank for offline demo"
                  }
                />
              </label>
              {compare && (
                <label>
                  Second source{" "}
                  <input
                    required
                    value={second}
                    onChange={(e) => {
                      setSecond(e.target.value);
                      reset();
                    }}
                  />
                </label>
              )}
              <button className="primary">
                {c.kind === "builtin"
                  ? "Generate insights"
                  : "Prepare evidence"}
              </button>
            </div>
          </fieldset>
        </form>
        <p className="caption">
          {c.kind === "builtin"
            ? "Built-in available · runs on this device"
            : providers[c.kind].label +
              " · " +
              (isTauri()
                ? c.model || "Select a model in Settings"
                : "Desktop connection required")}{" "}
          · <Link href="/settings#intelligence">Intelligence settings</Link>
        </p>
      </section>
      {review && (
        <section className="panel chartpanel">
          <h2>Review provider request</h2>
          <p>
            {providers[review.c.kind].label} · {review.c.base} ·{" "}
            {review.c.model || "No model selected"}
          </p>
          <p>
            {providers[review.c.kind].mode === "cloud"
              ? "This sends the displayed evidence to a remote provider. External API charges may apply."
              : "This sends the displayed evidence to the configured loopback server."}
          </p>
          <details open>
            <summary>Exact evidence context</summary>
            <pre>{JSON.stringify(review.facts, null, 2)}</pre>
          </details>
          <div className="filters">
            <button
              className="primary"
              disabled={busy || !review.c.model}
              onClick={() => generate(review)}
            >
              {providers[review.c.kind].mode === "cloud"
                ? "Authorize cloud generation"
                : "Generate locally"}
            </button>
            <button
              className="button"
              disabled={busy}
              onClick={() => {
                const builtin = prior("builtin");
                setC(builtin);
                publish(builtin, review.facts, review.subject);
              }}
            >
              Use Built-in instead
            </button>
          </div>
        </section>
      )}
      <div role="status" aria-live="polite" className="caption">
        {status}{" "}
        {busy && (
          <button
            className="button"
            onClick={() => {
              job.current?.abort();
              notice("Cancelled.");
            }}
          >
            Cancel request
          </button>
        )}
      </div>
      {active && (
        <section className="analysis">
          <div className="analysis-heading">
            <div>
              <div className="eyebrow">
                <span />
                {active.kind === "builtin"
                  ? "Built-in interpretation"
                  : "AI-generated interpretation"}
              </div>
              <h2>{active.subject}</h2>
              <p className="caption">
                {providers[active.kind].label} · {active.model} ·{" "}
                {new Date(active.date).toLocaleString()}
                {active.usage &&
                  " · Tokens in/out: " +
                    (active.usage.input ?? "unknown") +
                    "/" +
                    (active.usage.output ?? "unknown")}
              </p>
            </div>
            <div className="filters">
              {(["json", "md"] as const).map((f) => (
                <button
                  className="button"
                  key={f}
                  onClick={() =>
                    void exportInsights(active, f).then(notice, () =>
                      notice("Export failed."),
                    )
                  }
                >
                  {f === "json" ? "Export JSON" : "Export Markdown"}
                </button>
              ))}
            </div>
          </div>
          {active.briefing && (
            <section className="panel chartpanel">
              <h3>Evidence briefing</h3>
              <p className="caption">
                The model chose the focus and sequence. Each statement resolves
                to a cited observation, limitation or owner action.
              </p>
              {active.briefing.map((clause) => (
                <p key={clause.id + "." + clause.aspect}>
                  <strong>
                    {clause.aspect === "limit"
                      ? "Limitation"
                      : clause.aspect === "action"
                        ? "Owner recommendation"
                        : "Observation"}
                  </strong>{" "}
                  · {clause.text} <small>[{clause.id}]</small>
                </p>
              ))}
            </section>
          )}
          <div className="analysis-grid">
            {active.findings.map((f) => (
              <article className="panel chartpanel" key={f.id}>
                <p className="caption">
                  {f.category} ·{" "}
                  {f.audience === "Owner"
                    ? "Owner recommendation"
                    : "Visitor observation"}{" "}
                  · {f.available ? "Available" : "Incomplete"}
                </p>
                <h3>{f.title}</h3>
                <strong className="intel-value">{f.evidence}</strong>
                <p>{f.description}</p>
                <details>
                  <summary>
                    <ScanText size={15} />{" "}
                    {f.source === "Offline demo"
                      ? "Demo evidence"
                      : "Verified GitHub data"}{" "}
                    · {f.id}
                  </summary>
                  <p>{f.source}</p>
                  <p>{f.period}</p>
                  <p>{f.limitation}</p>
                </details>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="panel chartpanel">
        <h2>
          <History size={18} /> Analysis history
        </h2>
        <p className="caption">
          Last 30 analyses on this device. Saved snapshots can become outdated.
        </p>
        {rows.length === 0 ? (
          <p>No saved analyses yet.</p>
        ) : (
          <>
            <button className="button" onClick={() => replace([])}>
              Clear history
            </button>
            {rows.map((r) => (
              <div className="library-row" key={r.id}>
                <button className="button" onClick={() => select(r)}>
                  {r.subject}
                </button>
                <small>
                  {providers[r.kind].label} · {r.model} ·{" "}
                  {new Date(r.date).toLocaleString()}
                </small>
                <button
                  className="button"
                  aria-label={"Delete " + r.subject}
                  onClick={() => replace(rows.filter((x) => x.id !== r.id))}
                >
                  Delete
                </button>
              </div>
            ))}
          </>
        )}
      </section>
    </div>
  );
}
