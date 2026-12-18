const SESSION_KEY = "vs_visit_session";
const TRACKED_PATHS_KEY = "vs_tracked_paths";
const COOLDOWN_KEY = "vs_track_cooldown_until";
const COOLDOWN_MS = 60_000;

function isPrivacyOptOut() {
  if (typeof navigator === "undefined") return true;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return true;
  if (navigator.globalPrivacyControl === true) return true;
  return false;
}

function isAutomatedBrowser() {
  if (typeof navigator === "undefined") return true;
  if (navigator.webdriver === true) return true;
  return /HeadlessChrome|PhantomJS|Playwright|Puppeteer|Selenium|WebDriver|Lighthouse|bot\b|crawler|spider/i.test(
    navigator.userAgent || ""
  );
}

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

function hasAlreadyTrackedPath(pagePath) {
  try {
    const raw = sessionStorage.getItem(TRACKED_PATHS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) && list.includes(pagePath);
  } catch {
    return false;
  }
}

function markPathTracked(pagePath) {
  try {
    const raw = sessionStorage.getItem(TRACKED_PATHS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(list) ? list : [];
    if (!next.includes(pagePath)) {
      next.push(pagePath);
      sessionStorage.setItem(TRACKED_PATHS_KEY, JSON.stringify(next.slice(-30)));
    }
  } catch {
    // Ignore storage errors
  }
}

async function getClientHints() {
  try {
    const uaData = navigator.userAgentData;
    if (!uaData || typeof uaData.getHighEntropyValues !== "function") return null;
    const hints = await Promise.race([
      uaData.getHighEntropyValues(["model", "platform", "platformVersion", "fullVersionList"]),
      new Promise((resolve) => setTimeout(() => resolve(null), 400)),
    ]);
    if (!hints) return null;
    const brands = Array.isArray(hints.fullVersionList) ? hints.fullVersionList : [];
    const preferred =
      brands.find((b) => /Edge|Opera|Samsung|Chrome/i.test(b.brand)) ||
      brands.find((b) => !/Not.?A.?Brand/i.test(b.brand));
    return {
      model: hints.model ? String(hints.model).slice(0, 80) : "",
      platform: hints.platform ? String(hints.platform).slice(0, 40) : "",
      platformVersion: hints.platformVersion ? String(hints.platformVersion).slice(0, 32) : "",
      browserVersion: preferred?.version ? String(preferred.version).slice(0, 32) : "",
      mobile: typeof uaData.mobile === "boolean" ? uaData.mobile : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Non-blocking, privacy-respecting page/chapter visit tracker.
 * Excludes /admin, automated browsers, and duplicate session page views.
 */
export async function trackPageView(pagePath = "/") {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin") || String(pagePath).startsWith("/admin")) return;
  if (isPrivacyOptOut() || isAutomatedBrowser() || isInCooldown()) return;
  if (hasAlreadyTrackedPath(pagePath)) return;

  markPathTracked(pagePath);

  try {
    const clientHints = await getClientHints();
    const payload = JSON.stringify({
      page_path: pagePath,
      referrer: document.referrer || "",
      session_id: getSessionId(),
      ...(clientHints ? { client_hints: clientHints } : {}),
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
