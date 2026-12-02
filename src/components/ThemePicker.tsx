"use client";
import { Check } from "lucide-react";
import { themes, defaults } from "@/preferences/model";
import { usePreferences, updatePreferences } from "@/preferences/store";
export function MiniDashboard() {
  return (
    <span className="mini" aria-hidden>
      <span className="miniside">
        <b />
        <i />
        <i />
        <i />
      </span>
      <span className="minibody">
        <span className="minititle" />
        <span className="minicards">
          <i />
          <i />
          <i />
        </span>
        <span className="minigraph">
          {[3, 5, 4, 8, 6, 10, 9, 13, 12, 15, 14, 17, 16, 19, 17, 22].map(
            (v, i) => (
              <i key={i} style={{ height: v }} />
            ),
          )}
        </span>
      </span>
    </span>
  );
}
export function ThemePicker() {
  const p = usePreferences() ?? defaults;
  return (
    <div className="themegrid" role="group" aria-label="Color themes">
      {themes.map((t) => (
        <button
          key={t.id}
          className="themechoice"
          aria-pressed={p.theme === t.id}
          aria-label={t.name}
          onClick={() => updatePreferences({ theme: t.id })}
        >
          <span data-palette={t.id}>
            <MiniDashboard />
            <span className="swatches" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </span>
          </span>
          <span className="choicetitle">
            {t.name}
            {p.theme === t.id && <Check size={14} />}
          </span>
          <small>{t.description}</small>
        </button>
      ))}
    </div>
  );
}
