"use client";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Check,
  Grid2X2,
  Code2,
  GitFork,
  History,
  Search,
  BookOpen,
} from "lucide-react";
import { ThemePicker } from "@/components/ThemePicker";
import { usePreferences } from "@/preferences/store";
import { themes } from "@/preferences/model";
import { normalizeUsername } from "@/lib/username";
import type { ProfileResult } from "@/domain/github";
const steps = [
  "Welcome to DevPulse",
  "Make it yours",
  "Explore any developer",
  "Understand the data",
  "You're ready",
];
const metrics = [
  {
    icon: Grid2X2,
    title: "Contribution activity",
    text: "Daily public contributions and streaks across the selected period.",
  },
  {
    icon: Code2,
    title: "Language footprint",
    text: "Languages weighted by measured bytes in sampled repositories.",
  },
  {
    icon: GitFork,
    title: "Repository statistics",
    text: "Ownership, stars, forks and topics for public projects.",
  },
  {
    icon: History,
    title: "Public activity",
    text: "A recent window of pushes, issues, releases and pull requests.",
  },
];
type Choice = { path: string; label: string };
function Lookup({
  select,
  selected,
}: {
  select: (p: Choice) => void;
  selected: Choice | null;
}) {
  const [input, setInput] = useState(""),
    [status, setStatus] = useState("");
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  async function search() {
    active.current?.abort();
    const name = normalizeUsername(input);
    if (!name) {
      setStatus("Enter a GitHub username or profile URL.");
      return;
    }
    const req = new AbortController();
    active.current = req;
    setStatus("Looking up public profile…");
    try {
      const r = await fetch("/api/developer/" + name + "?section=profile", {
        signal: req.signal,
      });
      if (!r.ok) {
        setStatus(
          r.status === 404
            ? "Profile not found."
            : r.status === 429
              ? "Request limit reached. Try again later."
              : "GitHub profile unavailable.",
        );
        return;
      }
      const { profile }: ProfileResult = await r.json();
      if (req.signal.aborted) return;
      select({ path: "/developer/" + name, label: "@" + profile.handle });
      setStatus("Public profile found · " + profile.name);
    } catch {
      if (!req.signal.aborted) setStatus("Could not reach GitHub.");
    }
  }
  return (
    <div className="lookup">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <label htmlFor="welcome-query">GitHub username or profile URL</label>
        <div>
          <input
            id="welcome-query"
            value={input}
            placeholder="e.g. octocat"
            onChange={(e) => {
              active.current?.abort();
              setStatus("");
              setInput(e.target.value);
            }}
          />
          <button type="submit" className="button">
            <Search size={14} /> Find profile
          </button>
        </div>
      </form>
      <p role="status">{status}</p>
      <button
        className="demo-option"
        aria-pressed={selected?.path === "/"}
        onClick={() => {
          active.current?.abort();
          select({ path: "/", label: "Alex Morgan · demo" });
          setStatus("Demo profile selected.");
        }}
      >
        <BookOpen size={18} />
        <span>
          <b>Use the demo profile</b>
          <small>Alex Morgan · fictional dataset</small>
        </span>
        {selected?.path === "/" && <Check size={16} />}
      </button>
    </div>
  );
}
export function Welcome({
  finish,
}: {
  finish: (
    state: "completed" | "skipped",
    path?: string,
    tour?: boolean,
  ) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0),
    [choice, setChoice] = useState<Choice | null>(null),
    [tour, setTour] = useState(false);
  const pref = usePreferences();
  const name = themes.find((t) => t.id === pref?.theme)?.name ?? "Ember";
  useEffect(() => {
    const d = dialog.current!;
    const previous = document.activeElement;
    d.showModal();
    return () => {
      d.close();
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    dialog.current?.scrollTo(0, 0);
  }, [step]);
  return (
    <dialog
      ref={dialog}
      className="welcome"
      aria-labelledby="welcome-title"
      onCancel={(e) => {
        e.preventDefault();
        finish("skipped");
      }}
    >
      <header className="welcomehead">
        <span className="welcome-brand">
          <Activity size={19} />
          DevPulse
        </span>
        <button onClick={() => finish("skipped")}>Skip</button>
      </header>
      <div className="welcomebody">
        <span className="stepcount">
          GETTING STARTED <i /> {String(step + 1).padStart(2, "0")} / 05
        </span>
        <h2 ref={heading} tabIndex={-1} id="welcome-title">
          {steps[step]}
        </h2>
        {step === 0 && (
          <>
            <p className="lead">Discover the story behind every developer.</p>
            <div className="signal-art" aria-hidden>
              <span className="signalring" />
              <span className="signalring inner" />
              <span className="signal-logo">
                <Activity size={58} strokeWidth={1.6} />
              </span>
            </div>
            <p>
              Explore repositories, languages and contribution patterns using
              public GitHub data.
            </p>
          </>
        )}
        {step === 1 && (
          <>
            <p>
              Choose a palette for your workspace. You can change it anytime.
            </p>
            <ThemePicker />
          </>
        )}
        {step === 2 && (
          <>
            <p>Find a public profile to open after setup, or try the demo.</p>
            <Lookup selected={choice} select={setChoice} />
          </>
        )}
        {step === 3 && (
          <>
            <div className="metric-guide">
              {metrics.map((m) => (
                <div key={m.title}>
                  <m.icon />
                  <h3>{m.title}</h3>
                  <p>{m.text}</p>
                </div>
              ))}
            </div>
            <p>Public activity shows only part of a developer’s experience.</p>
          </>
        )}
        {step === 4 && (
          <>
            <p>Your workspace is ready to explore.</p>
            <div className="readycard">
              <Check />
              <dl>
                <dt>Appearance</dt>
                <dd>{name}</dd>
                <dt>Workspace</dt>
                <dd>{choice?.label ?? "Current workspace"}</dd>
              </dl>
            </div>
            <label className="tour-opt">
              <input
                type="checkbox"
                checked={tour}
                onChange={(e) => setTour(e.target.checked)}
              />{" "}
              Take a guided tour of the dashboard
            </label>
          </>
        )}
      </div>
      <footer className="welcomefoot">
        <div aria-label={"Step " + (step + 1) + " of 5"} className="steps">
          {steps.map((s, i) => (
            <i key={s} data-active={i <= step} />
          ))}
        </div>
        <div>
          {step > 0 && (
            <button className="button" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          <button
            className="primary"
            onClick={() =>
              step === 4
                ? finish("completed", choice?.path, tour)
                : setStep(step + 1)
            }
          >
            {step === 4 ? "Start exploring" : "Next"}
          </button>
        </div>
      </footer>
    </dialog>
  );
}
