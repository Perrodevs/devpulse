import { IntelligenceSettings } from "@/insights/Settings";
import { useState } from "react";
import Link from "@/desktop/navigation";
import { Compass, Palette, SlidersHorizontal, Info } from "lucide-react";
import { defaults } from "@/preferences/model";
import { usePreferences, updatePreferences } from "@/preferences/store";
import { ThemePicker } from "@/components/ThemePicker";
import { requestGuide } from "./guidance/controller";
import { GitHubConnection, LocalData } from "./GitHubConnection";
export function Settings() {
  const p = usePreferences() ?? defaults;
  const [notice, setNotice] = useState("");
  return (
    <div className="settingsgrid">
      <IntelligenceSettings />
      <GitHubConnection />
      <section id="appearance" className="panel chartpanel appearance-panel">
        <h2>
          <Palette />
          Appearance
        </h2>
        <p className="caption">Choose a color palette for this workspace.</p>
        <ThemePicker />
      </section>
      <section className="panel chartpanel">
        <h2>
          <SlidersHorizontal />
          Preferences
        </h2>
        <label className="prefrow">
          <span>
            Reduce animations
            <small>System motion preferences always apply.</small>
          </span>
          <input
            type="checkbox"
            checked={p.reduceMotion}
            onChange={(e) => {
              updatePreferences({ reduceMotion: e.target.checked });
              setNotice("");
            }}
          />
        </label>
        <button
          className="button"
          onClick={() => {
            updatePreferences({ theme: defaults.theme, reduceMotion: false });
            setNotice("Default appearance and motion restored.");
          }}
        >
          Restore default preferences
        </button>
        <p className="successnote" role="status">
          {notice}
        </p>
      </section>
      <section className="panel chartpanel" id="getting-started">
        <h2>
          <Compass />
          Help &amp; Getting Started
        </h2>
        <div className="filters">
          <button className="button" onClick={() => requestGuide("welcome")}>
            Restart onboarding
          </button>
          <button className="button" onClick={() => requestGuide("tour")}>
            Replay guided tour
          </button>
        </div>
        <details>
          <summary>Preview demo data states</summary>
          <div className="filters">
            {["loading", "empty", "error"].map((v) => (
              <Link className="button" key={v} href={"/?scenario=" + v}>
                {v}
              </Link>
            ))}
          </div>
        </details>
      </section>
      <section className="panel chartpanel">
        <h2>
          <Info />
          About DevPulse
        </h2>
        <p className="caption">Version 1.0.0-beta.1 · Desktop</p>
        <p>Explore public GitHub activity, languages and repositories.</p>
      </section>
      <LocalData />
    </div>
  );
}
