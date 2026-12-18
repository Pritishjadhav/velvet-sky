const SESSION_KEY = "vs_visit_session";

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
  if (isPrivacyOptOut()) return;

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
    }).catch(() => {});
  } catch {
    // Never interrupt the user experience
  }
}
