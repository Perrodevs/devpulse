import { clearHistory } from "@/analytics/history";
import { useEffect, useRef, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Github, Database } from "lucide-react";
import { resetEngine, type Connection } from "@/desktop/transport";
export function GitHubConnection() {
  const [connection, setConnection] = useState<Connection | null>(null),
    [editing, setEditing] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [problem, setProblem] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const native = isTauri();
  useEffect(() => {
    if (!native) return;
    let live = true;
    invoke<Connection>("connection_status").then(
      (s) => {
        if (live) setConnection(s);
      },
      () => {
        if (live) {
          setProblem(true);
          setMessage(
            "Credential store unavailable. Public REST remains available.",
          );
        }
      },
    );
    return () => {
      live = false;
    };
  }, [native]);
  async function perform(
    command: "save_token" | "validate_connection" | "disconnect",
  ) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const args =
        command === "save_token" ? { token: field.current?.value.trim() } : {};
      if (field.current) field.current.value = "";
      await invoke(command, args);
      if (command !== "validate_connection") resetEngine();
      setConnection(await invoke<Connection>("connection_status"));
      setEditing(false);
      setProblem(false);
      setMessage(
        command === "disconnect"
          ? "Credential removed from this device."
          : "GitHub connection validated.",
      );
    } catch (e) {
      setProblem(true);
      setMessage(
        typeof e === "string" ? e : "Connection could not be updated.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      id="github-connection"
      className="panel chartpanel connection-panel"
    >
      <h2>
        <Github />
        GitHub Connection
      </h2>
      <p className="caption">
        {native
          ? connection
            ? connection.connected
              ? "Connected · OS credential store"
              : "Anonymous · public REST"
            : problem
              ? "Credential store unavailable"
              : "Checking credential store…"
          : "Desktop connection settings are available in the installed app."}
      </p>
      <p>
        Public profiles work without signing in. Connect a public-read token to
        verify contribution history.
      </p>
      {native && (
        <>
          <div className="filters">
            <button
              className="button"
              disabled={busy}
              onClick={() => setEditing(!editing)}
            >
              {connection?.connected
                ? "Configure access token"
                : "Connect GitHub"}
            </button>
            <button
              className="button"
              disabled={busy}
              onClick={() => perform("validate_connection")}
            >
              Validate connection
            </button>
            {connection?.connected && (
              <button
                className="button"
                disabled={busy}
                onClick={() => perform("disconnect")}
              >
                Disconnect
              </button>
            )}
          </div>
          {editing && (
            <form
              className="connection-form"
              onSubmit={(e) => {
                e.preventDefault();
                void perform("save_token");
              }}
            >
              <p>
                Generate a fine-grained token with an expiration date. Select
                Public repositories (read-only) and leave additional permissions
                empty.
              </p>
              <a
                className="button"
                href="https://github.com/settings/personal-access-tokens/new"
              >
                Open GitHub token settings
              </a>
              <label>
                Fine-grained access token
                <input
                  autoFocus
                  ref={field}
                  type="password"
                  autoComplete="off"
                  spellCheck={false}
                  required
                  maxLength={256}
                />
              </label>
              <button className="primary" disabled={busy}>
                Validate and save
              </button>
            </form>
          )}
          <p className="caption">
            {Object.entries(connection?.quota ?? {})
              .map(
                ([key, q]) =>
                  key.toUpperCase() +
                  ": " +
                  (q.remaining ?? "unknown") +
                  " remaining" +
                  (q.reset
                    ? " · reset " +
                      new Date(q.reset * 1000).toLocaleTimeString()
                    : ""),
              )
              .join(" / ") ||
              "Rate limit information appears after a GitHub request."}
          </p>
        </>
      )}
      <p role={problem ? "alert" : "status"}>
        {busy ? "Contacting GitHub…" : message}
      </p>
    </section>
  );
}
export function LocalData() {
  const [message, setMessage] = useState("");
  return (
    <section className="panel chartpanel">
      <h2>
        <Database />
        Local data
      </h2>
      <p className="caption">
        Manage public query results and recently opened profiles on this device.
      </p>
      <div className="filters">
        <button
          className="button"
          onClick={() => {
            resetEngine();
            setMessage("Public query cache cleared.");
          }}
        >
          Clear query cache
        </button>
        <button
          className="button"
          onClick={() => {
            clearHistory();
            setMessage("Recent profile history cleared.");
          }}
        >
          Clear profile history
        </button>
      </div>
      <p role="status">{message}</p>
    </section>
  );
}
