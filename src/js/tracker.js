const SESSION_KEY = "vs_visit_session";
const VISITOR_KEY = "vs_returning_visitor";
const OPTOUT_KEY = "vs_analytics_optout";
const COOLDOWN_KEY = "vs_track_cooldown_until";
const COOLDOWN_MS = 60_000;
const HEARTBEAT_MS = 15_000;

function isPrivacyOptOut() {
  if (typeof navigator === "undefined") return true;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return true;
  if (navigator.globalPrivacyControl === true) return true;
  try {
    if (localStorage.getItem(OPTOUT_KEY) === "1") return true;
  } catch {
    // Ignore storage errors
  }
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

function generateFallbackUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

let inMemorySessionId = null;

function getOrCreateSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = generateFallbackUuid();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    if (!inMemorySessionId) {
      inMemorySessionId = generateFallbackUuid();
    }
    return inMemorySessionId;
  }
}

function detectReturning() {
  try {
    const seenInSession = sessionStorage.getItem("vs_session_started") === "1";
    const seenPreviously = localStorage.getItem(VISITOR_KEY) === "1";
    if (!seenInSession) {
      sessionStorage.setItem("vs_session_started", "1");
      localStorage.setItem(VISITOR_KEY, "1");
      return seenPreviously;
    }
    return seenPreviously;
  } catch {
    return false;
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
      brands.find((b) => /Brave|Edge|Opera|Samsung|Chrome/i.test(b.brand)) ||
      brands.find((b) => !/Not.?A.?Brand/i.test(b.brand));
    return {
      model: hints.model ? String(hints.model).slice(0, 80) : "",
      platform: hints.platform ? String(hints.platform).slice(0, 40) : "",
      platformVersion: hints.platformVersion ? String(hints.platformVersion).slice(0, 32) : "",
      browserBrand: preferred?.brand ? String(preferred.brand).slice(0, 40) : "",
      browserVersion: preferred?.version ? String(preferred.version).slice(0, 32) : "",
      mobile: typeof uaData.mobile === "boolean" ? uaData.mobile : undefined,
    };
  } catch {
    return null;
  }
}

function getBrowserContext() {
  const screenRes =
    typeof window !== "undefined" && window.screen
      ? `${window.screen.width}x${window.screen.height}`
      : "Not Available";
  const language = typeof navigator !== "undefined" ? navigator.language || "Not Available" : "Not Available";
  let timezone = "Not Available";
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Not Available";
  } catch {
    // Ignore
  }
  const conn = typeof navigator !== "undefined" ? navigator.connection || navigator.mozConnection : null;
  const connectionType = conn?.effectiveType ? String(conn.effectiveType).toUpperCase() : "Not Available";
  return { screenRes, language, timezone, connectionType };
}

const state = {
  initialized: false,
  sessionId: null,
  isReturning: false,
  startedAt: new Date().toISOString(),
  lastTickMs: Date.now(),
  durationMs: 0,
  musicStatus: "not_started",
  musicDurationMs: 0,
  currentChapter: "gate",
  entryPage: "/",
  chapters: new Map(),
  events: [],
  clientHints: null,
  heartbeatTimer: null,
  syncDebounceTimer: null,
  sentStart: false,
};

function scheduleImmediateSync() {
  if (!state.sentStart || isPrivacyOptOut() || isAutomatedBrowser()) return;
  if (state.syncDebounceTimer) {
    window.clearTimeout(state.syncDebounceTimer);
  }
  state.syncDebounceTimer = window.setTimeout(() => {
    state.syncDebounceTimer = null;
    if (!document.hidden) {
      sendTelemetry("event", state.currentChapter === "gate" ? "/" : `/chapter/${state.currentChapter}`);
    }
  }, 300);
}

function flushTiming() {
  const now = Date.now();
  const delta = Math.max(0, Math.min(60_000, now - state.lastTickMs));
  state.lastTickMs = now;
  if (typeof document !== "undefined" && document.hidden) return;

  state.durationMs += delta;
  if (state.musicStatus === "playing") {
    state.musicDurationMs += delta;
  }
  const ch = state.chapters.get(state.currentChapter);
  if (ch) {
    ch.timeSpentMs += delta;
  }
}

function getSavedCompletedChapters() {
  try {
    const raw = JSON.parse(sessionStorage.getItem("vs_completed_chapters") || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function buildPayload(kind, pagePath = "/") {
  flushTiming();
  const savedCompleted = new Set(getSavedCompletedChapters());
  const chaptersArr = [...state.chapters.values()].map((c) => {
    const completedAt = c.completedAt || (savedCompleted.has(c.id) ? c.enteredAt : null);
    return {
      id: c.id,
      label: c.label,
      entered_at: c.enteredAt,
      completed_at: completedAt,
      time_spent_sec: Math.round(c.timeSpentMs / 1000),
    };
  });
  const completedIds = new Set([
    ...savedCompleted,
    ...chaptersArr.filter((c) => c.completed_at).map((c) => c.id),
  ]);
  const completedCount = completedIds.size;
  const completionPct = Math.min(100, Math.round((completedCount / 8) * 100));
  const ctx = getBrowserContext();

  return {
    kind,
    page_path: pagePath,
    entry_page: state.entryPage,
    referrer: typeof document !== "undefined" ? document.referrer || "" : "",
    session_id: state.sessionId,
    started_at: state.startedAt,
    duration_sec: Math.round(state.durationMs / 1000),
    is_returning: state.isReturning,
    screen_resolution: ctx.screenRes,
    language: ctx.language,
    timezone: ctx.timezone,
    connection_type: ctx.connectionType,
    current_chapter: state.currentChapter,
    chapters_opened: chaptersArr,
    chapters_completed: completedCount,
    completion_pct: completionPct,
    music_status: state.musicStatus,
    music_duration_sec: Math.round(state.musicDurationMs / 1000),
    events: state.events.slice(-60),
    ...(state.clientHints ? { client_hints: state.clientHints } : {}),
  };
}

function sendTelemetry(kind, pagePath = "/", useBeacon = false) {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin") || String(pagePath).startsWith("/admin")) return;
  if (isPrivacyOptOut() || isAutomatedBrowser() || isInCooldown()) return;
  if (!state.sessionId) return;

  const body = JSON.stringify(buildPayload(kind, pagePath));
  if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    try {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/track", blob);
      return;
    } catch {
      // Fallback to fetch
    }
  }

  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: useBeacon,
  })
    .then((res) => {
      if (res.status >= 500) setCooldown();
    })
    .catch(() => {
      setCooldown();
    });
}

function pushEvent(type, label, chapter = state.currentChapter) {
  state.events.push({
    type,
    label,
    chapter,
    ts: new Date().toISOString(),
  });
  if (state.events.length > 60) {
    state.events.shift();
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("velvet-music-state", (e) => {
    flushTiming();
    const nextStatus = e?.detail?.status || "paused";
    if (nextStatus !== state.musicStatus) {
      state.musicStatus = nextStatus;
      pushEvent(`music_${nextStatus}`, `Music ${nextStatus}`);
      scheduleImmediateSync();
    }
  });
}

async function ensureInitialized(entryPage) {
  if (state.initialized) return;
  state.initialized = true;
  state.sessionId = getOrCreateSessionId();
  state.isReturning = detectReturning();
  state.entryPage = entryPage || "/";
  state.lastTickMs = Date.now();
  state.clientHints = await getClientHints();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      flushTiming();
    } else {
      state.lastTickMs = Date.now();
    }
  });

  window.addEventListener("pagehide", () => {
    sendTelemetry("session_end", state.entryPage, true);
  });

  state.heartbeatTimer = window.setInterval(() => {
    if (!document.hidden) {
      sendTelemetry("heartbeat", state.currentChapter === "gate" ? "/" : `/chapter/${state.currentChapter}`);
    }
  }, HEARTBEAT_MS);
}

export async function trackPageView(pagePath = "/", chapterId = "gate", chapterLabel = "Lantern Gate") {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin") || String(pagePath).startsWith("/admin")) return;
  if (isPrivacyOptOut() || isAutomatedBrowser()) return;

  await ensureInitialized(pagePath);
  flushTiming();

  state.currentChapter = chapterId;
  if (!state.chapters.has(chapterId)) {
    state.chapters.set(chapterId, {
      id: chapterId,
      label: chapterLabel,
      enteredAt: new Date().toISOString(),
      completedAt: null,
      timeSpentMs: 0,
    });
    pushEvent("chapter_enter", `Opened ${chapterLabel}`, chapterId);
  }

  if (chapterId === "finale") {
    pushEvent("final_chapter_reached", "Reached Celebrate Now Finale", chapterId);
  }

  if (!state.sentStart) {
    state.sentStart = true;
    sendTelemetry("session_start", pagePath);
  } else {
    sendTelemetry("event", pagePath);
  }
}

export function trackChapterComplete(chapterId) {
  const ch = state.chapters.get(chapterId);
  if (ch && !ch.completedAt) {
    ch.completedAt = new Date().toISOString();
    pushEvent("chapter_complete", `Completed ${ch.label}`, chapterId);
    if (chapterId === "gate") {
      pushEvent("experience_started", "Started Birthday Journey", chapterId);
    }
    if (chapterId === "finale") {
      pushEvent("experience_completed", "Completed Full Experience", chapterId);
    }
    if (state.sentStart) {
      sendTelemetry("event", chapterId === "gate" ? "/" : `/chapter/${chapterId}`);
    }
  }
}

export function trackInteraction(type, label) {
  if (isPrivacyOptOut() || isAutomatedBrowser()) return;
  pushEvent(type, label, state.currentChapter);
}

if (typeof window !== "undefined") {
  window.__vsAnalyticsOptOut = (optOut = true) => {
    try {
      localStorage.setItem(OPTOUT_KEY, optOut ? "1" : "0");
    } catch {
      // Ignore
    }
  };
}
