/**
 * Keeps the screen on while a Prayer plays. Where the Screen Wake Lock API is missing or refuses,
 * nothing happens and nothing is shown: the screen simply sleeps as it would have anyway.
 */

let wanted = false;
let sentinel: WakeLockSentinel | undefined;
let requesting = false;

async function acquire(): Promise<void> {
  if (!("wakeLock" in navigator) || sentinel !== undefined || requesting) return;
  if (document.visibilityState !== "visible") return;

  requesting = true;
  try {
    const lock = await navigator.wakeLock.request("screen");
    lock.addEventListener("release", () => {
      if (sentinel === lock) sentinel = undefined;
    });
    sentinel = lock;
    if (!wanted) release();
  } catch {
    // Refused, as on low battery or without a user gesture. The screen just follows its timeout.
  } finally {
    requesting = false;
  }
}

function release(): void {
  const lock = sentinel;
  sentinel = undefined;
  lock?.release().catch(() => {});
}

/** Holds the screen on, or lets it sleep again. */
export function keepAwake(on: boolean): void {
  wanted = on;
  if (on) acquire();
  else release();
}

// The platform drops the lock whenever the page is hidden, so it is taken again on return.
document.addEventListener("visibilitychange", () => {
  if (wanted) acquire();
});
