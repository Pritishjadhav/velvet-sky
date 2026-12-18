const SESSION_KEY = "vs_visit_session";
const COOLDOWN_KEY = "vs_track_cooldown_until";
const COOLDOWN_MS = 60_000;

function isInCooldown() {
  try {
    const until = Number(sessionStorage.getItem(COOLDOWN_KEY) || "0");
    return Number.isFinite(until) && Date.now() < until;
  } catch {
    return false;
  }
}

function setCooldown() {
  try {
    sessionStorage.setItem(COOLDOWN_KEY, String(Date.now() + COOLDOWN_MS));
  } catch {
    // Ignore storage errors
  }
}

function isPrivacyOptOut() {
  if (typeof navigator === "undefined") return true;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return true;
  if (navigator.globalPrivacyControl === true) return true;
  return false;
}

function getSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/**
 * Non-blocking, privacy-respecting page/chapter visit tracker.
 * Sends zero PII and silently ignores offline/local dev errors.
 */
export function trackPageView(pagePath = "/") {
  if (isPrivacyOptOut() || isInCooldown()) return;

  try {
    const payload = JSON.stringify({
      page_path: pagePath,
      referrer: document.referrer || "",
      session_id: getSessionId(),
    });

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    })
      .then((res) => {
        if (res.status >= 500) setCooldown();
      })
      .catch(() => {
        setCooldown();
      });
  } catch {
    // Never interrupt the user experience
  }
}
