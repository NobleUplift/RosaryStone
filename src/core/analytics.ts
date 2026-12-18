/**
 * When the app reports to GoatCounter, and what a hit looks like. Pure: reading `location` and
 * `navigator`, and sending, are the caller's concern.
 */

/** The only host whose pages report: the live site on GitHub Pages. */
export const LIVE_HOST = "nobleuplift.github.io";

/** The GoatCounter site's code. Public anyway, since every hit names it. */
export const SITE_CODE = "nobleuplift";

/** The app's page path on the live host, under which every Visit is recorded and read back. */
export const APP_PATH = "/RosaryStone/";

/** The GoatCounter event each Recitation is recorded as. */
export const RECITATION_EVENT = "recitation";

/**
 * Whether a page reports at all: only on the live host, and never when the browser sends Global
 * Privacy Control. Local previews, CI and copies of the site on other hosts stay silent.
 */
export function reports(hostname: string, globalPrivacyControl: boolean | undefined): boolean {
  return hostname === LIVE_HOST && globalPrivacyControl !== true;
}

/**
 * The URL that records one Visit to the page at `path`. `ns` turns off GoatCounter's session
 * deduplication, which would otherwise count one Visit per browser per path every 8 hours and
 * ignore reloads. `nonce` only defeats caching.
 */
export function visitHit(path: string, nonce: string): string {
  const params = new URLSearchParams({ p: path, ns: "true", rnd: nonce });
  return `https://${SITE_CODE}.goatcounter.com/count?${params}`;
}

/** The URL that records one Recitation, as a `recitation` event kept apart from Visits. */
export function recitationHit(nonce: string): string {
  const params = new URLSearchParams({ p: RECITATION_EVENT, e: "true", ns: "true", rnd: nonce });
  return `https://${SITE_CODE}.goatcounter.com/count?${params}`;
}

/** How playback began: Play, or a tap on a single Phrase. */
export type Start = "play" | "tap";

/**
 * Whether one lap of playback was a Recitation: begun with Play, covering every one of the
 * Prayer's `phraseCount` Phrases in order, and spoken through to the end of the last. Judged by how
 * the lap began, never by where it ended, so a tapped last Phrase never counts.
 */
export function isRecitation(
  start: Start,
  phrases: readonly number[],
  phraseCount: number,
  spokenThrough: boolean,
): boolean {
  return start === "play" && spokenThrough && phraseCount > 0 &&
    phrases.length === phraseCount && phrases.every((phrase, i) => phrase === i);
}

/** GoatCounter's public count of a page path or an event name. */
export function counterUrl(path: string): string {
  return `https://${SITE_CODE}.goatcounter.com/counter/${encodeURIComponent(path)}.json`;
}

/**
 * Whether the footer shows the counter. A visitor sending Global Privacy Control is not counted, so
 * is not shown a number they are no part of. Localhost shows it, though it never adds to it.
 */
export function showsCounter(globalPrivacyControl: boolean | undefined): boolean {
  return globalPrivacyControl !== true;
}

/** One number in the counter line and the words after it, such as "1,234" and "visits". */
export interface CounterPart {
  readonly count: string;
  readonly words: string;
}

/**
 * Plain digits, or groups of three split by one separator used throughout. GoatCounter formats
 * counts with whichever thousands separator the site is set to.
 */
const GROUPED = /^(?:\d+|\d{1,3}([,.' \u00a0\u202f\u2009])\d{3}(?:\1\d{3})*)$/;

/** A GoatCounter count string as a positive number, or undefined for zero or anything unreadable. */
function parseCount(raw: string | undefined): number | undefined {
  const trimmed = raw?.trim();
  if (trimmed === undefined || !GROUPED.test(trimmed)) return undefined;

  const count = Number(trimmed.replace(/\D/g, ""));
  return Number.isSafeInteger(count) && count > 0 ? count : undefined;
}

function part(raw: string | undefined, one: string, many: string): CounterPart[] {
  const count = parseCount(raw);
  if (count === undefined) return [];
  return [{ count: count.toLocaleString("en-US"), words: count === 1 ? one : many }];
}

/**
 * The footer's counter line, from GoatCounter's count strings for Recitations and Visits: prayers
 * first, then Visits, leaving out any count that is zero or unreadable. Undefined when neither is
 * left, so the line stays hidden rather than showing an empty or broken number.
 */
export function counterLine(
  recitations: string | undefined,
  visits: string | undefined,
): CounterPart[] | undefined {
  const parts = [
    ...part(recitations, "prayer prayed with Rosary Stone", "prayers prayed with Rosary Stone"),
    ...part(visits, "visit", "visits"),
  ];
  return parts.length > 0 ? parts : undefined;
}
