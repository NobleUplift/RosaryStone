/**
 * Sends hits straight to GoatCounter, without its script. Fire and forget: a blocked, offline or
 * failing endpoint is ignored, so measurement never gets in the way of praying.
 */

import { recitationHit, visitHit } from "../core/analytics.ts";

/** Whether the browser sends Global Privacy Control, which the DOM typings don't know yet. */
export function globalPrivacyControl(): boolean | undefined {
  return (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl;
}

/**
 * Sends a hit in a way that survives the page closing: a beacon, or where the browser refuses one,
 * a `keepalive` fetch. The response is never read.
 */
function send(url: string): void {
  try {
    if (navigator.sendBeacon?.(url)) return;
  } catch {
    // Fall through to fetch.
  }

  try {
    fetch(url, { method: "GET", mode: "no-cors", keepalive: true, credentials: "omit" })
      .catch(() => {});
  } catch {
    // Nothing left to try.
  }
}

/** A short random string that only defeats caching. */
function nonce(): string {
  return Math.random().toString(36).slice(2, 7);
}

/** Records one Visit to the page at `path`. */
export function recordVisit(path: string): void {
  send(visitHit(path, nonce()));
}

/** Records one Recitation. */
export function recordRecitation(): void {
  send(recitationHit(nonce()));
}
