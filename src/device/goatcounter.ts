/**
 * Sends hits straight to GoatCounter, without its script. Fire and forget: a blocked, offline or
 * failing endpoint is ignored, so measurement never gets in the way of praying.
 */

import { counterUrl, recitationHit, visitHit } from "../core/analytics.ts";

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

/**
 * GoatCounter's formatted count for a page path or event name, or undefined when it can't be read.
 * A path with no hits answers 404 with a count of "0", so the body is read whatever the status.
 */
export async function readCount(path: string): Promise<string | undefined> {
  try {
    const response = await fetch(counterUrl(path), { credentials: "omit" });
    const body: unknown = await response.json();
    const count = typeof body === "object" && body !== null && "count" in body
      ? body.count
      : undefined;
    return typeof count === "string" ? count : undefined;
  } catch {
    return undefined;
  }
}
