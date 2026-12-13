/**
 * Settings kept in this browser's local storage, and nowhere else. Storage that is blocked or full
 * behaves as if empty, so the app still runs with its defaults.
 */

import { readSettings, type Settings, writeSettings } from "../core/settings.ts";

const KEY = "rosary-stone:settings";

/** The saved settings that are still valid, to be layered with `settingsFrom`. */
export function loadSettings(prayers: readonly string[]): Partial<Settings> {
  try {
    return readSettings(localStorage.getItem(KEY), prayers);
  } catch {
    return {};
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEY, writeSettings(settings));
  } catch {
    // Private browsing or a full quota: the choices last for this visit only.
  }
}
