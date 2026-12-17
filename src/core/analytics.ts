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
