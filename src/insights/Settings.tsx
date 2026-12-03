import { useEffect, useRef, useState } from "react";
import { BrainCircuit } from "lucide-react";
import { isTauri } from "@tauri-apps/api/core";
import {
  capabilities,
  configuration,
  defaults,
  kinds,
  providers,
  type Config,
  type Kind,
  type Finding,
} from "./contracts";
import { adapter, address, keyAction, message } from "./provider";
import { getConfig, load, save, setConfig } from "./storage";

export function prior(kind: Kind) {
  return load("provider." + kind, configuration, defaults(kind));
}
export function EngineSelect({
  kind,
  onChange,
  disabled = false,
}: {
  kind: Kind;
  onChange: (v: Kind) => void;
  disabled?: boolean;
}) {
  return (
    <label>
      Analysis engine{" "}
      <select
        value={kind}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as Kind)}
      >
        {kinds.map((k) => (
          <option value={k} key={k}>
            {providers[k].label}
          </option>
        ))}
      </select>
    </label>
  );
}
const probe: Finding = {
  id: "coverage",
  title: "Connection test",
  description: "Synthetic connection sample.",
  evidence: "One example",
  category: "Technology",
  source: "DevPulse test fixture",
  period: "Test",
  limitation: "Synthetic evidence only.",
  available: true,
  audience: "Visitor",
};
export function IntelligenceSettings() {
  const [c, set] = useState(getConfig),
    [status, notice] = useState(""),
    [models, list] = useState<string[]>([]),
    [busy, lock] = useState(false),
    [granted, grant] = useState(false);
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  const cloud = capabilities(c.kind).remoteConsent;
  function edit(next: Config) {
    set(next);
    list([]);
    grant(false);
    notice("Unsaved settings.");
  }
  const run = async (task: (s: AbortSignal) => Promise<string>) => {
    if (job.current) return;
    const ac = new AbortController();
    job.current = ac;
    lock(true);
    notice("Working…");
    try {
      const result = await task(ac.signal);
      if (!ac.signal.aborted) notice(result);
    } catch (e) {
      if (!ac.signal.aborted) notice(message(e));
    } finally {
      if (job.current === ac) {
        job.current = null;
        lock(false);
        grant(false);
      }
    }
  };
  function persist() {
    const valid = configuration.parse(c);
    address(valid);
    setConfig(valid);
    save("provider." + c.kind, valid);
  }
  return (
    <section className="panel chartpanel intel-settings" id="intelligence">
      <h2>
        <BrainCircuit />
        Intelligence
      </h2>
      <p className="caption">
        Built-in rules run on this device. Optional model connections are made
        by the desktop app.
      </p>
      <fieldset disabled={busy}>
        <div className="analysis-controls">
          <EngineSelect kind={c.kind} onChange={(k) => edit(prior(k))} />
        </div>
        {c.kind === "builtin" ? (
          <p>Available · offline rules and evidence. No API key required.</p>
        ) : (
          <>
            <div className="analysis-controls">
              <label>
                Base URL{" "}
                <input
                  value={c.base}
                  readOnly={c.kind === "openai"}
                  onChange={(e) => edit({ ...c, base: e.target.value })}
                  placeholder="https://provider.example/v1"
                />
              </label>
              <label>
                Model{" "}
                <input
                  value={c.model}
                  list="devpulse-models"
                  onChange={(e) => {
                    set({ ...c, model: e.target.value });
                    grant(false);
                    notice("Unsaved settings.");
                  }}
                />
              </label>
              <datalist id="devpulse-models">
                {models.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
            <div className="analysis-controls">
              <label>
                Timeout (seconds){" "}
                <input
                  type="number"
                  min={2}
                  max={180}
                  value={c.timeout}
                  onChange={(e) =>
                    edit({ ...c, timeout: Number(e.target.value) })
                  }
                />
              </label>
              <label>
                Output token limit{" "}
                <input
                  type="number"
                  min={32}
                  max={2048}
                  value={c.limit}
                  onChange={(e) =>
                    edit({ ...c, limit: Number(e.target.value) })
                  }
                />
              </label>
            </div>
            <p className="caption">
              {!isTauri()
                ? "Provider unavailable in browser preview. Open the desktop app for inference."
                : cloud
                  ? "Remote endpoint · verify the address before connecting."
                  : "Loopback endpoint · test the running server to check availability."}
            </p>
            {cloud && (
              <>
                <div className="filters">
                  {(["status", "save", "remove"] as const).map((a, i) => (
                    <button
                      key={a}
                      className="button"
                      onClick={() =>
                        void run(async () =>
                          (await keyAction(c, a))
                            ? "API key stored for this endpoint."
                            : "No key stored for this endpoint.",
                        )
                      }
                    >
                      {
                        [
                          "Check stored key",
                          "Enter key securely",
                          "Remove key",
                        ][i]
                      }
                    </button>
                  ))}
                </div>
                <p>
                  Connection testing sends a model-list request. Test generation
                  sends only the synthetic sample below. The selected endpoint
                  receives its saved API key. Provider charges may apply.
                </p>
                <details>
                  <summary>Review test context</summary>
                  <pre>{JSON.stringify([probe], null, 2)}</pre>
                </details>
                <label>
                  <input
                    type="checkbox"
                    checked={granted}
                    onChange={(e) => grant(e.target.checked)}
                  />{" "}
                  Authorize one test request to{" "}
                  {c.base || "the configured endpoint"}
                </label>
              </>
            )}
            <div className="filters">
              <button
                className="button"
                disabled={cloud && !granted}
                onClick={() =>
                  void run(async (s) => {
                    configuration.parse(c);
                    const names = await adapter.discover(c, s, granted);
                    list(names);
                    return "Connected · " + names.length + " models available.";
                  })
                }
              >
                Test connection &amp; discover models
              </button>
              <button
                className="button"
                disabled={!c.model || (cloud && !granted)}
                onClick={() =>
                  void run(async (s) => {
                    configuration.parse(c);
                    await adapter.generate(c, [probe], s, granted);
                    return "Generation verified with synthetic evidence.";
                  })
                }
              >
                Test generation
              </button>
            </div>
          </>
        )}
        <button
          className="button"
          onClick={() => {
            try {
              persist();
              notice("Engine settings saved.");
            } catch {
              notice("Check the endpoint, timeout and output limit.");
            }
          }}
        >
          Save engine settings
        </button>
      </fieldset>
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
      <p role="status" className="caption">
        {status}
      </p>
    </section>
  );
}
