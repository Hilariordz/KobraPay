const idleLimit = 15 * 60 * 1000;

export function watchPosInactivity(userId: string, signedInAt: string | undefined, expire: () => void) {
  const key = `kobrapay-pos-activity:${userId}`;
  let lastActivity = Date.parse(signedInAt ?? "") || Date.now();
  let timer: number;
  let stopped = false;

  function check(activity = false) {
    if (stopped) return;
    const now = Date.now();
    try {
      const saved = Number(localStorage.getItem(key));
      if (saved > lastActivity && saved <= now) lastActivity = saved;
    } catch {
      // Keep enforcing the timer in memory if storage is unavailable.
    }

    window.clearTimeout(timer);
    if (now - lastActivity >= idleLimit) {
      stopped = true;
      expire();
      return;
    }

    if (activity && document.visibilityState === "visible") {
      lastActivity = now;
      try {
        localStorage.setItem(key, String(now));
      } catch {
        // The current tab still tracks its own activity.
      }
    }
    timer = window.setTimeout(recheck, idleLimit - (now - lastActivity));
  }

  function recheck() { check(); }
  function onActivity() {
    // Pointer movement and scrolling can fire many times per frame.
    if (Date.now() - lastActivity >= 1000) check(true);
  }
  function onStorage(event: StorageEvent) {
    if (event.key === key) recheck();
  }

  const events = ["pointerdown", "pointermove", "keydown", "scroll", "input"];
  for (const event of events) document.addEventListener(event, onActivity, { capture: true, passive: true });
  document.addEventListener("visibilitychange", recheck);
  window.addEventListener("focus", recheck);
  window.addEventListener("storage", onStorage);
  recheck();

  return () => {
    stopped = true;
    window.clearTimeout(timer);
    for (const event of events) document.removeEventListener(event, onActivity, true);
    document.removeEventListener("visibilitychange", recheck);
    window.removeEventListener("focus", recheck);
    window.removeEventListener("storage", onStorage);
  };
}
