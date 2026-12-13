/**
 * The choices kept between visits, and how they are read back. Pure: the storage itself is the
 * caller's, so a value saved by an older version, or edited by hand, is checked here one field at a
 * time and only the fields that no longer make sense fall back to their defaults.
 */

import { type Repeat, REPEATS } from "./repeat.ts";
import { type Lang, LANGS } from "./text.ts";

export interface Settings {
  readonly spoken: Lang;
  readonly follow: Lang;
  /** A voice name, or none to let the platform pick its default for the spoken language. */
  readonly voice?: string;
  readonly rate: number;
  /** A Prayer's id. */
  readonly prayer: string;
  readonly repeat: Repeat;
}

export const DEFAULTS: Settings = {
  spoken: "en",
  follow: "la",
  rate: 1,
  prayer: "hail-mary",
  repeat: 1,
};

/** The speed slider's range and step. */
export const RATE_MIN = 0.5;
export const RATE_MAX = 1.5;
export const RATE_STEP = 0.1;

function lang(value: unknown, fallback: Lang): Lang {
  return LANGS.find((l) => l === value) ?? fallback;
}

function rate(value: unknown): number {
  if (typeof value !== "number" || !(value >= RATE_MIN && value <= RATE_MAX)) return DEFAULTS.rate;
  return Number((Math.round(value / RATE_STEP) * RATE_STEP).toFixed(1));
}

export function writeSettings(settings: Settings): string {
  return JSON.stringify(settings);
}

/**
 * Settings from what `writeSettings` stored, or from nothing on a first visit. `prayers` are the
 * ids that still exist, since a saved Prayer may since have been renamed or removed.
 */
export function readSettings(raw: string | null, prayers: readonly string[]): Settings {
  let parsed: unknown;
  try {
    parsed = raw === null ? undefined : JSON.parse(raw);
  } catch {
    parsed = undefined;
  }

  if (typeof parsed !== "object" || parsed === null) return DEFAULTS;
  const saved = parsed as Record<string, unknown>;

  const voice = typeof saved.voice === "string" && saved.voice !== "" ? saved.voice : undefined;

  return {
    spoken: lang(saved.spoken, DEFAULTS.spoken),
    follow: lang(saved.follow, DEFAULTS.follow),
    ...(voice === undefined ? {} : { voice }),
    rate: rate(saved.rate),
    prayer: prayers.find((id) => id === saved.prayer) ?? DEFAULTS.prayer,
    repeat: REPEATS.find((r) => r === saved.repeat) ?? DEFAULTS.repeat,
  };
}
