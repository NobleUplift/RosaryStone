/**
 * The choices kept between visits, and how they are read back. Pure: where they are kept is the
 * caller's concern. Every source is checked one field at a time, so a value saved by an older
 * version or edited by hand drops only the fields that no longer make sense. Sources are layered
 * over the defaults, a later one winning, so a value from a shared link can beat a saved one.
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
  prayer: "ave-maria",
  repeat: 1,
};

/** The speed slider's range and step. */
export const RATE_MIN = 0.5;
export const RATE_MAX = 1.5;
export const RATE_STEP = 0.1;

function snapRate(value: number): number {
  return Number((Math.round(value / RATE_STEP) * RATE_STEP).toFixed(1));
}

/**
 * The fields of `fields` that hold a valid setting, typed, with everything else left out. `prayers`
 * are the ids that exist now, since a saved Prayer may since have been renamed or removed.
 */
export function validSettings(
  fields: Readonly<Record<string, unknown>>,
  prayers: readonly string[],
): Partial<Settings> {
  const valid: { -readonly [K in keyof Settings]?: Settings[K] } = {};
  const { spoken, follow, voice, rate, prayer, repeat } = fields;

  const spokenLang = LANGS.find((l) => l === spoken);
  if (spokenLang !== undefined) valid.spoken = spokenLang;

  const followLang = LANGS.find((l) => l === follow);
  if (followLang !== undefined) valid.follow = followLang;

  if (typeof voice === "string" && voice !== "") valid.voice = voice;

  if (typeof rate === "number" && rate >= RATE_MIN && rate <= RATE_MAX) {
    valid.rate = snapRate(rate);
  }

  const prayerId = prayers.find((id) => id === prayer);
  if (prayerId !== undefined) valid.prayer = prayerId;

  const count = REPEATS.find((r) => r === repeat);
  if (count !== undefined) valid.repeat = count;

  return valid;
}

/**
 * Complete settings from partial layers, each overriding the ones before it and the defaults
 * beneath them all. A default Prayer that no longer exists gives way to the first that does.
 */
export function settingsFrom(
  prayers: readonly string[],
  ...layers: readonly Partial<Settings>[]
): Settings {
  const base: Settings = prayers.includes(DEFAULTS.prayer) || prayers.length === 0
    ? DEFAULTS
    : { ...DEFAULTS, prayer: prayers[0] };

  return Object.assign({}, base, ...layers);
}

export function writeSettings(settings: Settings): string {
  return JSON.stringify(settings);
}

/**
 * The ids Prayers had before they were named by their Slug, so that a Prayer saved under one is
 * still chosen on the next visit.
 */
export const RENAMED_PRAYERS: Readonly<Record<string, string>> = {
  "sign-of-the-cross": "signum-crucis",
  "apostles-creed": "symbolum-apostolorum",
  "hail-mary": "ave-maria",
  "our-father": "pater-noster",
  "glory-be": "gloria-patri",
  "fatima-prayer": "oratio-fatimae",
  "hail-holy-queen": "salve-regina",
};

/** The valid fields of what `writeSettings` stored, or none on a first visit. */
export function readSettings(raw: string | null, prayers: readonly string[]): Partial<Settings> {
  let parsed: unknown;
  try {
    parsed = raw === null ? undefined : JSON.parse(raw);
  } catch {
    parsed = undefined;
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};

  const fields = parsed as Record<string, unknown>;
  const { prayer } = fields;
  const renamed = typeof prayer === "string" && Object.hasOwn(RENAMED_PRAYERS, prayer)
    ? { ...fields, prayer: RENAMED_PRAYERS[prayer] }
    : fields;

  return validSettings(renamed, prayers);
}
