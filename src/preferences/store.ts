"use client";
import { useSyncExternalStore } from "react";
import { defaults, key, readPreferences, type Preferences } from "./model";
let current: Preferences | undefined;
const listeners = new Set<() => void>();
function apply(p: Preferences) {
  document.documentElement.dataset.theme = p.theme;
  document.documentElement.dataset.motion = p.reduceMotion
    ? "reduce"
    : "system";
}
function snapshot() {
  if (!current) {
    try {
      current = readPreferences(localStorage);
    } catch {
      current = { ...defaults };
    }
  }
  return current;
}
function sync(event: StorageEvent) {
  if (event.key === key || event.key === null) {
    current = undefined;
    apply(snapshot());
    listeners.forEach((cb) => cb());
  }
}
function subscribe(cb: () => void) {
  if (!listeners.size) window.addEventListener("storage", sync);
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
    if (!listeners.size) window.removeEventListener("storage", sync);
  };
}
export function updatePreferences(change: Partial<Preferences>) {
  current = { ...snapshot(), ...change };
  apply(current);
  try {
    localStorage.setItem(key, JSON.stringify(current));
  } catch {}
  listeners.forEach((cb) => cb());
}
export function usePreferences() {
  return useSyncExternalStore<Preferences | undefined>(
    subscribe,
    snapshot,
    () => undefined,
  );
}
