export const themes = [
  { id: "obsidian", name: "Obsidian", description: "Graphite and silver" },
  { id: "ember", name: "Ember", description: "Copper on charcoal" },
  { id: "midnight", name: "Midnight", description: "Electric blue on navy" },
  { id: "terminal", name: "Terminal", description: "Phosphor green on ink" },
  { id: "dracula", name: "Dracula", description: "Lavender on slate" },
  { id: "paper", name: "Paper", description: "Ink on warm white" },
] as const;
export type ThemeId = (typeof themes)[number]["id"];
export type Preferences = {
  theme: ThemeId;
  reduceMotion: boolean;
  welcome: "new" | "completed" | "skipped";
};
export const defaults: Preferences = {
  theme: "ember",
  reduceMotion: false,
  welcome: "new",
};
export const key = "devpulse.preferences.v1";
export function parsePreferences(
  raw: string | null,
  legacy: string | null,
): Preferences {
  let obj: Partial<Preferences> = {};
  try {
    obj = JSON.parse(raw ?? "{}") ?? {};
  } catch {}
  return {
    theme: themes.some((t) => t.id === obj.theme)
      ? obj.theme!
      : !raw && legacy === "light"
        ? "paper"
        : "ember",
    reduceMotion: obj.reduceMotion === true,
    welcome:
      obj.welcome === "completed" || obj.welcome === "skipped"
        ? obj.welcome
        : "new",
  };
}
export interface PreferenceStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export function readPreferences(storage: PreferenceStorage) {
  return parsePreferences(
    storage.getItem(key),
    storage.getItem("devpulse-theme"),
  );
}
export const bootstrap = `(()=>{let t='ember',m=false;try{const r=localStorage.getItem('${key}'),p=JSON.parse(r||'{}')||{};if(${JSON.stringify(themes.map((t) => t.id))}.includes(p.theme))t=p.theme;else if(!r&&localStorage.getItem('devpulse-theme')==='light')t='paper';m=p.reduceMotion===true}catch{}document.documentElement.dataset.theme=t;document.documentElement.dataset.motion=m?'reduce':'system'})()`;
