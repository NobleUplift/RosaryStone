/**
 * The settings a shared link carries in its fragment, such as
 * `#prayer=ave-maria&spoken=ja&follow=en&speed=1&repeat=10`. Pure: reading and writing
 * `location` is the caller's concern. The voice is left out, since voices differ on every device.
 */

import { type Settings, validSettings } from "./settings.ts";

/** The settings a link can carry. */
export type LinkSettings = Omit<Settings, "voice">;

/**
 * The valid settings in a fragment, with or without its leading `#`. Anything missing, unknown or
 * invalid is left out, to be filled in from another layer by `settingsFrom`.
 */
export function readLink(hash: string, prayers: readonly string[]): Partial<LinkSettings> {
  const params = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);
  const fields: Record<string, unknown> = {};

  for (const key of ["prayer", "spoken", "follow"]) {
    const value = params.get(key);
    if (value !== null) fields[key] = value;
  }

  const speed = params.get("speed");
  if (speed !== null && speed.trim() !== "") fields.rate = Number(speed);

  const repeat = params.get("repeat");
  if (repeat !== null && repeat.trim() !== "") {
    fields.repeat = repeat === "forever" ? repeat : Number(repeat);
  }

  const { voice: _, ...valid } = validSettings(fields, prayers);
  return valid;
}

/** The fragment for the given settings, with its leading `#`. */
export function writeLink(settings: LinkSettings): string {
  const params = new URLSearchParams({
    prayer: settings.prayer,
    spoken: settings.spoken,
    follow: settings.follow,
    speed: String(settings.rate),
    repeat: String(settings.repeat),
  });

  return `#${params}`;
}
