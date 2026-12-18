/**
 * When the app reports to GoatCounter, and what a hit looks like. Pure: reading `location` and
 * `navigator`, and sending, are the caller's concern.
 */

/** The only host whose pages report: the live site on GitHub Pages. */
export const LIVE_HOST = "nobleuplift.github.io";

/** The GoatCounter site's code. Public anyway, since every hit names it. */
export const SITE_CODE = "nobleuplift";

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
  const params = new URLSearchParams({ p: "recitation", e: "true", ns: "true", rnd: nonce });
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
