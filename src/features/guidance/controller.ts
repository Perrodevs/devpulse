export type Guide = "welcome" | "tour";
export function requestGuide(guide: Guide) {
  window.dispatchEvent(new CustomEvent("devpulse:guide", { detail: guide }));
}
