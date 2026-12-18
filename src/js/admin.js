import "../styles/admin.css";

const loginView = document.getElementById("login-view");
const dashView = document.getElementById("dashboard-view");
const loginForm = document.getElementById("login-form");
const passwordInput = document.getElementById("admin-password");
const loginSubmitBtn = document.getElementById("login-submit");
const loginError = document.getElementById("login-error");

const kpiTotal = document.getElementById("kpi-total");
const kpiToday = document.getElementById("kpi-today");
const kpiSessions = document.getElementById("kpi-sessions");
const kpiActive = document.getElementById("kpi-active");
const kpiReturning = document.getElementById("kpi-returning");
const kpiDuration = document.getElementById("kpi-duration");
const kpiCompletion = document.getElementById("kpi-completion");
const kpiMobile = document.getElementById("kpi-mobile");
const kpiDesktop = document.getElementById("kpi-desktop");
const kpiTablet = document.getElementById("kpi-tablet");

const filterForm = document.getElementById("filter-form");
const filterSearch = document.getElementById("filter-search");
const filterPreset = document.getElementById("filter-preset");
const filterFrom = document.getElementById("filter-from");
const filterTo = document.getElementById("filter-to");
const filterDevice = document.getElementById("filter-device");
const filterCountry = document.getElementById("filter-country");
const filterStatus = document.getElementById("filter-status");
const clearBtn = document.getElementById("btn-clear-filters");

const chartDaily = document.getElementById("chart-daily");
const chartHourly = document.getElementById("chart-hourly");
const chartChapters = document.getElementById("chart-chapters");
const chartMusic = document.getElementById("chart-music");
const chartDeviceBrowser = document.getElementById("chart-device-browser");
const chartOsLocation = document.getElementById("chart-os-location");
const mostVisitedBadge = document.getElementById("most-visited-badge");

const tbody = document.getElementById("visits-tbody");
const emptyState = document.getElementById("empty-state");
const tableCountMeta = document.getElementById("table-count-meta");
const lastUpdatedLabel = document.getElementById("last-updated-label");
const pageInfo = document.getElementById("page-info");
const prevPageBtn = document.getElementById("btn-prev-page");
const nextPageBtn = document.getElementById("btn-next-page");

const refreshBtn = document.getElementById("btn-refresh");
const logoutBtn = document.getElementById("btn-logout");
const exportCsvBtn = document.getElementById("btn-export-csv");
const exportExcelBtn = document.getElementById("btn-export-excel");
const cleanupBtn = document.getElementById("btn-cleanup");
const dashError = document.getElementById("dash-error");
const dashErrorText = document.getElementById("dash-error-text");
const retryDashBtn = document.getElementById("btn-retry-dash");

const drawerBackdrop = document.getElementById("session-drawer-backdrop");
const drawerStatusPill = document.getElementById("drawer-status-pill");
const drawerSessionId = document.getElementById("drawer-session-id");
const drawerBody = document.getElementById("drawer-body");
const closeDrawerBtn = document.getElementById("btn-close-drawer");

let currentPage = 1;
let totalPages = 1;
let isSubmitting = false;
let isLoadingVisits = false;
let fallbackPollTimer = null;
let localTickTimer = null;
let sseSource = null;
let sseFailures = 0;
let lastSyncMs = Date.now();
let latestVisits = [];
let openSessionId = null;
const FALLBACK_POLL_MS = 5_000;
const LOCAL_TICK_MS = 1_000;

function computeClientLiveStatus(session, nowMs = Date.now()) {
  if (session.ended_at || session.is_legacy) return session.status || "Offline";
  const lastMs = Date.parse(session.last_active_at || session.started_at || "");
  if (!Number.isFinite(lastMs)) return "Offline";
  const idleSec = (nowMs - lastMs) / 1000;
  if (idleSec <= 45) return "Active";
  if (idleSec <= 180) return "Inactive";
  return "Offline";
}

function tickLiveCounters() {
  if (dashView.hidden || document.visibilityState === "hidden") return;
  const nowMs = Date.now();
  const elapsedSec = Math.max(0, Math.floor((nowMs - lastSyncMs) / 1000));

  lastUpdatedLabel.textContent = `Live · ${new Date(nowMs).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST`;

  let activeCount = 0;
  for (const v of latestVisits) {
    if (v.is_legacy) continue;
    const liveStatus = computeClientLiveStatus(v, nowMs);
    if (liveStatus === "Active") activeCount += 1;

    const pillEl = tbody.querySelector(`[data-live-status="${CSS.escape(v.session_id)}"]`);
    if (pillEl && pillEl.textContent !== liveStatus) {
      pillEl.className = `status-pill status-pill--${liveStatus.toLowerCase()}`;
      pillEl.textContent = liveStatus;
    }

    const liveDur = liveStatus === "Active" ? (Number(v.duration_sec) || 0) + elapsedSec : Number(v.duration_sec) || 0;
    const durEl = tbody.querySelector(`[data-live-duration="${CSS.escape(v.session_id)}"]`);
    if (durEl) {
      durEl.textContent = formatDuration(liveDur);
    }

    if (openSessionId && openSessionId === v.session_id) {
      const drawerDurEl = drawerBody.querySelector("[data-live-drawer-duration]");
      if (drawerDurEl) {
        drawerDurEl.textContent = `${formatDuration(liveDur)} · ${v.is_returning ? "Returning" : "New"}`;
      }
      const drawerMusicEl = drawerBody.querySelector("[data-live-drawer-music-duration]");
      if (drawerMusicEl) {
        const liveMusic =
          liveStatus === "Active" && v.music_status === "playing"
            ? (Number(v.music_duration_sec) || 0) + elapsedSec
            : Number(v.music_duration_sec) || 0;
        drawerMusicEl.textContent = formatDuration(liveMusic);
      }
      drawerStatusPill.className = `status-pill status-pill--${liveStatus.toLowerCase()}`;
      drawerStatusPill.textContent = liveStatus;
    }
  }

  if (latestVisits.length > 0 && currentPage === 1 && !filterStatus.value && !filterDevice.value && !filterCountry.value && !filterSearch.value) {
    kpiActive.textContent = String(activeCount);
  }
}

function startLocalTicker() {
  if (localTickTimer !== null) return;
  localTickTimer = window.setInterval(tickLiveCounters, LOCAL_TICK_MS);
}

function stopLocalTicker() {
  if (localTickTimer !== null) {
    window.clearInterval(localTickTimer);
    localTickTimer = null;
  }
}

function startFallbackPolling() {
  if (fallbackPollTimer !== null) return;
  fallbackPollTimer = window.setInterval(() => {
    if (!dashView.hidden && document.visibilityState === "visible" && !isLoadingVisits) {
      loadVisits(currentPage, { silentOn401: true });
    }
  }, FALLBACK_POLL_MS);
}

function stopFallbackPolling() {
  if (fallbackPollTimer !== null) {
    window.clearInterval(fallbackPollTimer);
    fallbackPollTimer = null;
  }
}

function startRealtimeSync() {
  startLocalTicker();
  if (document.visibilityState === "hidden") return;

  if (typeof EventSource === "undefined") {
    startFallbackPolling();
    return;
  }
  if (sseSource) return;

  sseSource = new EventSource("/api/admin/stream", { withCredentials: true });
  sseSource.addEventListener("sync", (e) => {
    sseFailures = 0;
    stopFallbackPolling();
    try {
      const payload = JSON.parse(e.data || "{}");
      if (payload.changed && !dashView.hidden && document.visibilityState === "visible" && !isLoadingVisits) {
        loadVisits(currentPage, { silentOn401: true });
      }
    } catch {
      // Ignore malformed SSE payload
    }
  });
  sseSource.addEventListener("ping", () => {
    sseFailures = 0;
  });
  sseSource.onerror = () => {
    sseFailures += 1;
    if (sseFailures >= 3) {
      if (sseSource) {
        sseSource.close();
        sseSource = null;
      }
      startFallbackPolling();
    }
  };
}

function stopRealtimeSync() {
  stopLocalTicker();
  stopFallbackPolling();
  if (sseSource) {
    sseSource.close();
    sseSource = null;
  }
}

document.addEventListener("visibilitychange", () => {
  if (dashView.hidden) return;
  if (document.visibilityState === "hidden") {
    stopRealtimeSync();
  } else {
    loadVisits(currentPage, { silentOn401: true });
    startRealtimeSync();
  }
});

function showLoginError(message) {
  loginError.textContent = message;
  loginError.hidden = false;
}

function clearLoginError() {
  loginError.textContent = "";
  loginError.hidden = true;
}

function showDashError(message) {
  if (!dashError || !dashErrorText) return;
  dashErrorText.textContent = message;
  dashError.hidden = false;
}

function clearDashError() {
  if (!dashError || !dashErrorText) return;
  dashErrorText.textContent = "";
  dashError.hidden = true;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDateTime(iso) {
  if (!iso) return "Not Available";
  try {
    const formatted = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date(iso));
    return `${formatted} IST`;
  } catch {
    return iso;
  }
}

function formatDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return `${m}m ${rem}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

function formatLocation(city, region, country) {
  const parts = [city, region, country].filter((p) => p && p !== "Unknown");
  if (parts.length === 0) return "Unknown";
  return [...new Set(parts)].join(", ");
}

function getDeviceIconSvg(deviceType) {
  if (deviceType === "Mobile") {
    return `<svg class="device-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`;
  }
  if (deviceType === "Tablet") {
    return `<svg class="device-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`;
  }
  return `<svg class="device-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>`;
}

function renderSvgColumnChart(container, items, labelKey, emptyMsg) {
  if (!items || items.length === 0) {
    container.innerHTML = `<p class="empty-state">${escapeHtml(emptyMsg)}</p>`;
    return;
  }
  const max = Math.max(1, ...items.map((i) => i.count));
  const w = 520;
  const h = 160;
  const padL = 30;
  const padR = 10;
  const padT = 18;
  const padB = 24;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const step = plotW / items.length;
  const barW = Math.min(34, Math.max(6, Math.floor(step) - 6));

  const bars = items
    .map((item, idx) => {
      const barH = item.count > 0 ? Math.max(4, Math.round((plotH * item.count) / max)) : 0;
      const x = padL + idx * step + (step - barW) / 2;
      const y = padT + plotH - barH;
      const lbl = String(item[labelKey]).slice(-5);
      const showLbl = items.length <= 14 || idx % 3 === 0;
      return `
        <g>
          ${barH > 0 ? `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="url(#vsBarGrad)"><title>${escapeHtml(item[labelKey])}: ${item.count}</title></rect>` : ""}
          ${item.count > 0 && items.length <= 14 ? `<text x="${x + barW / 2}" y="${y - 4}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#334155">${item.count}</text>` : ""}
          ${showLbl ? `<text x="${x + barW / 2}" y="${h - 6}" text-anchor="middle" font-size="9.5" fill="#64748b">${escapeHtml(lbl)}</text>` : ""}
        </g>`;
    })
    .join("");

  container.innerHTML = `
    <svg class="svg-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Traffic bar chart">
      <defs>
        <linearGradient id="vsBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e11d48" />
          <stop offset="100%" stop-color="#6366f1" />
        </linearGradient>
      </defs>
      <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="#f1f5f9" stroke-width="1" />
      <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="#cbd5e1" stroke-width="1" />
      <text x="${padL - 5}" y="${padT + 4}" text-anchor="end" font-size="9.5" fill="#64748b">${max}</text>
      <text x="${padL - 5}" y="${padT + plotH + 3}" text-anchor="end" font-size="9.5" fill="#64748b">0</text>
      ${bars}
    </svg>`;
}

function renderBarList(items, { emerald = false, emptyMsg = "No data yet." } = {}) {
  if (!items || items.length === 0) {
    return `<p class="muted-meta">${escapeHtml(emptyMsg)}</p>`;
  }
  const max = Math.max(1, ...items.map((i) => i.count));
  return `<div class="bar-list">${items
    .map((i) => {
      const pct = Math.round((i.count / max) * 100);
      return `
        <div class="bar-row">
          <span class="bar-row-label" title="${escapeHtml(i.name)}">${escapeHtml(i.name)}</span>
          <div class="bar-track"><div class="bar-fill ${emerald ? "bar-fill--emerald" : ""}" style="width:${pct}%"></div></div>
          <span class="bar-row-val">${escapeHtml(i.display ?? i.count)}</span>
        </div>`;
    })
    .join("")}</div>`;
}

function renderCharts(charts = {}, summary = {}) {
  renderSvgColumnChart(chartDaily, charts.dailyTraffic || [], "date", "No daily traffic yet.");
  renderSvgColumnChart(chartHourly, charts.hourlyTraffic || [], "hour", "No hourly traffic yet.");

  mostVisitedBadge.textContent = `Most visited: ${charts.mostVisitedChapter || "None"}`;
  const chItems = (charts.chapterEngagement || []).map((c) => ({
    name: c.label,
    count: c.opened,
    display: `${c.opened} (${c.completed} done · ${c.avgTimeSec}s)`,
  }));
  chartChapters.innerHTML = renderBarList(chItems, { emerald: true, emptyMsg: "No chapter activity yet." });

  const m = charts.musicEngagement || {};
  const musicItems = [
    { name: "Playing", count: m.playing || 0 },
    { name: "Paused", count: m.paused || 0 },
    { name: "Muted", count: m.muted || 0 },
    { name: "Ended", count: m.ended || 0 },
    { name: "Not Started", count: m.not_started || 0 },
  ];
  chartMusic.innerHTML = `
    <div class="split-cols">
      <div>
        <h3 class="sub-chart-title">Playback Status</h3>
        ${renderBarList(musicItems)}
      </div>
      <div>
        <h3 class="sub-chart-title">Engagement Totals</h3>
        <div class="detail-grid">
          <div class="detail-item"><span>Listening Time</span><strong>${formatDuration(m.totalListeningSec || 0)}</strong></div>
          <div class="detail-item"><span>Avg Completion</span><strong>${summary.avgCompletionPct ?? 0}%</strong></div>
          <div class="detail-item"><span>Avg Duration</span><strong>${formatDuration(summary.avgDurationSec || 0)}</strong></div>
          <div class="detail-item"><span>Top Chapter</span><strong>${escapeHtml(charts.mostVisitedChapter || "—")}</strong></div>
        </div>
      </div>
    </div>`;

  const dev = charts.deviceDistribution || {};
  const devItems = [
    { name: "Mobile", count: dev.Mobile || 0 },
    { name: "Desktop", count: dev.Desktop || 0 },
    { name: "Tablet", count: dev.Tablet || 0 },
  ];
  chartDeviceBrowser.innerHTML = `
    <div class="split-cols">
      <div>
        <h3 class="sub-chart-title">Devices</h3>
        ${renderBarList(devItems)}
      </div>
      <div>
        <h3 class="sub-chart-title">Browsers</h3>
        ${renderBarList(charts.browserDistribution || [])}
      </div>
    </div>`;

  chartOsLocation.innerHTML = `
    <div class="split-cols">
      <div>
        <h3 class="sub-chart-title">Operating Systems</h3>
        ${renderBarList(charts.osDistribution || [])}
      </div>
      <div>
        <h3 class="sub-chart-title">Countries &amp; States</h3>
        ${renderBarList(charts.locationDistribution || [], { emerald: true })}
      </div>
    </div>`;
}

function buildFilterQuery(page, limit = 20) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    preset: filterPreset.value || "all",
  });
  if (filterSearch.value.trim()) params.set("search", filterSearch.value.trim());
  if (filterDevice.value) params.set("device", filterDevice.value);
  if (filterCountry.value) params.set("country", filterCountry.value);
  if (filterStatus.value) params.set("status", filterStatus.value);
  if (filterFrom.value) params.set("from", filterFrom.value);
  if (filterTo.value) params.set("to", filterTo.value);
  return params.toString();
}

function openSessionDrawer(session) {
  if (!session) return;
  openSessionId = session.session_id;
  const st = (session.status || "Offline").toLowerCase();
  drawerStatusPill.className = `status-pill status-pill--${st}`;
  drawerStatusPill.textContent = session.status || "Offline";
  drawerSessionId.textContent = session.session_id;

  const isLegacy = Boolean(session.is_legacy);
  const chapters = Array.isArray(session.chapters_opened) ? session.chapters_opened : [];
  const events = Array.isArray(session.events) ? session.events : [];

  drawerBody.innerHTML = `
    <section class="detail-section">
      <h3>Session &amp; Timing (IST)</h3>
      <div class="detail-grid">
        <div class="detail-item"><span>Entry Time</span><strong>${escapeHtml(formatDateTime(session.started_at))}</strong></div>
        <div class="detail-item"><span>Last Active</span><strong>${escapeHtml(formatDateTime(session.last_active_at))}</strong></div>
        <div class="detail-item"><span>Approx. Exit Time</span><strong>${session.ended_at ? escapeHtml(formatDateTime(session.ended_at)) : "Estimated (Active/Idle)"}</strong></div>
        <div class="detail-item"><span>Active Duration</span><strong ${isLegacy ? "" : "data-live-drawer-duration"}>${isLegacy ? "Not Recorded (Legacy)" : `${formatDuration(session.duration_sec)} · ${session.is_returning ? "Returning" : "New"}`}</strong></div>
      </div>
    </section>

    <section class="detail-section">
      <h3>Device &amp; Environment</h3>
      <div class="detail-grid">
        <div class="detail-item"><span>Device Type</span><strong>${escapeHtml(session.device_type)}</strong></div>
        <div class="detail-item"><span>Manufacturer / Model</span><strong>${escapeHtml(session.manufacturer || "Unknown")} · ${escapeHtml(session.device_model || "Unknown Model")}</strong></div>
        <div class="detail-item"><span>Operating System</span><strong>${escapeHtml(session.os)}</strong></div>
        <div class="detail-item"><span>Browser</span><strong>${escapeHtml(session.browser)}</strong></div>
        <div class="detail-item"><span>Screen Resolution</span><strong>${escapeHtml(session.screen_resolution || "Not Available")}</strong></div>
        <div class="detail-item"><span>Language / Timezone</span><strong>${escapeHtml(session.language || "Not Available")} · ${escapeHtml(session.timezone || "Not Available")}</strong></div>
        <div class="detail-item"><span>Connection</span><strong>${escapeHtml(session.connection_type || "Not Available")}</strong></div>
        <div class="detail-item"><span>Approx. Location &amp; Referrer</span><strong>${escapeHtml(formatLocation(session.city, session.region, session.country))} (${escapeHtml(session.referrer || "Direct")})</strong></div>
      </div>
    </section>

    <section class="detail-section">
      <h3>Engagement &amp; Music</h3>
      <div class="detail-grid">
        <div class="detail-item"><span>Current Chapter</span><strong>${escapeHtml(session.current_chapter || "gate")}</strong></div>
        <div class="detail-item"><span>Completion</span><strong>${isLegacy ? "Not Recorded" : `${session.chapters_completed ?? 0}/8 (${session.completion_pct ?? 0}%)`}</strong></div>
        <div class="detail-item"><span>Music Status</span><strong>${isLegacy ? "Not Recorded" : escapeHtml(session.music_status || "not_started")}</strong></div>
        <div class="detail-item"><span>Music Listening</span><strong ${isLegacy ? "" : "data-live-drawer-music-duration"}>${isLegacy ? "Not Recorded" : formatDuration(session.music_duration_sec || 0)}</strong></div>
      </div>
    </section>

    <section class="detail-section">
      <h3>Chapter-Wise Engagement</h3>
      ${
        chapters.length
          ? `<div class="bar-list">${chapters
              .map(
                (c) => `
            <div class="bar-row">
              <span class="bar-row-label">${escapeHtml(c.label)}</span>
              <span class="muted-meta">${c.completed_at ? "Completed" : "Opened"}</span>
              <span class="bar-row-val">${formatDuration(c.time_spent_sec || 0)}</span>
            </div>`
              )
              .join("")}</div>`
          : `<p class="muted-meta">No chapter telemetry recorded for this session.</p>`
      }
    </section>

    <section class="detail-section">
      <h3>Interaction Timeline (IST)</h3>
      ${
        events.length
          ? `<ul class="timeline-list">${events
              .slice()
              .reverse()
              .map(
                (ev) => `
            <li class="timeline-item">
              <strong>${escapeHtml(ev.label || ev.type)}</strong>
              <span class="timeline-ts">${escapeHtml(formatDateTime(ev.ts))} · ${escapeHtml(ev.chapter || "")}</span>
            </li>`
              )
              .join("")}</ul>`
          : `<p class="muted-meta">No interaction events recorded.</p>`
      }
    </section>`;

  drawerBackdrop.hidden = false;
}

function closeSessionDrawer() {
  openSessionId = null;
  drawerBackdrop.hidden = true;
}

async function loadVisits(page = 1, { silentOn401 = false } = {}) {
  if (isLoadingVisits) return false;
  isLoadingVisits = true;
  if (refreshBtn) refreshBtn.disabled = true;
  if (retryDashBtn) retryDashBtn.disabled = true;
  currentPage = page;

  try {
    const res = await fetch(`/api/admin/visits?${buildFilterQuery(currentPage, 20)}`, {
      credentials: "same-origin",
      cache: "no-store",
    });

    if (res.status === 401) {
      stopRealtimeSync();
      dashView.hidden = true;
      loginView.hidden = false;
      if (!silentOn401) {
        showLoginError("Session could not be established. Please check ADMIN_SESSION_SECRET and cookies.");
      }
      return false;
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      loginView.hidden = true;
      dashView.hidden = false;
      const detail = err.code || err.upstreamStatus ? ` (${err.code || `upstream ${err.upstreamStatus}`})` : "";
      showDashError(`${err.error || `Unable to load analytics (HTTP ${res.status})`}${detail}.`);
      return false;
    }

    const data = await res.json();
    if (data.migrationRequired) {
      showDashError("Database migration required: run supabase/migration_v2_analytics.sql in Supabase SQL Editor to enable live sessions, duration, chapters, and music tracking.");
    } else {
      clearDashError();
    }
    loginView.hidden = true;
    dashView.hidden = false;
    lastSyncMs = Date.now();
    startRealtimeSync();

    const s = data.summary || {};
    kpiTotal.textContent = String(s.totalVisitors ?? 0);
    kpiToday.textContent = String(s.todayVisitors ?? 0);
    kpiSessions.textContent = String(s.uniqueSessions ?? 0);
    kpiActive.textContent = String(s.activeSessions ?? 0);
    kpiReturning.textContent = String(s.returningSessions ?? 0);
    kpiDuration.textContent = formatDuration(s.avgDurationSec ?? 0);
    kpiCompletion.textContent = `${s.avgCompletionPct ?? 0}%`;
    kpiMobile.textContent = String(s.deviceBreakdown?.Mobile ?? 0);
    kpiDesktop.textContent = String(s.deviceBreakdown?.Desktop ?? 0);
    kpiTablet.textContent = String(s.deviceBreakdown?.Tablet ?? 0);

    // Populate Country filter options dynamically
    const prevCountry = filterCountry.value;
    const countries = Array.isArray(data.countries) ? data.countries : [];
    filterCountry.innerHTML = [
      `<option value="">All Countries</option>`,
      ...countries.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`),
    ].join("");
    if (countries.includes(prevCountry)) filterCountry.value = prevCountry;

    renderCharts(data.charts || {}, s);

    latestVisits = data.visits || [];
    emptyState.hidden = latestVisits.length > 0;
    tableCountMeta.textContent = `${data.pagination?.total ?? latestVisits.length} sessions`;
    lastUpdatedLabel.textContent = `Live · ${new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST`;

    const tableWrapEl = tbody.closest(".table-wrap");
    const prevScrollLeft = tableWrapEl ? tableWrapEl.scrollLeft : 0;

    tbody.innerHTML = latestVisits
      .map((v) => {
        const st = (v.status || "Offline").toLowerCase();
        const isLegacy = Boolean(v.is_legacy);
        return `
      <tr>
        <td><span class="status-pill status-pill--${st}" ${isLegacy ? "" : `data-live-status="${escapeHtml(v.session_id)}"`}>${escapeHtml(v.status || "Offline")}</span></td>
        <td>
          ${escapeHtml(formatDateTime(v.started_at))}
          <span class="cell-sub">Last: ${escapeHtml(formatDateTime(v.last_active_at))}</span>
        </td>
        <td ${isLegacy ? "" : `data-live-duration="${escapeHtml(v.session_id)}"`}>${isLegacy ? "Not Recorded" : formatDuration(v.duration_sec)}</td>
        <td><span class="badge-device">${getDeviceIconSvg(v.device_type)}${escapeHtml(v.device_type)}</span></td>
        <td class="device-model-cell">
          ${escapeHtml(v.device_model || "Unknown Model")}
          <span class="cell-sub">${escapeHtml(v.manufacturer || "Unknown")}</span>
        </td>
        <td>${escapeHtml(v.browser)}</td>
        <td>${escapeHtml(v.os)}</td>
        <td>
          ${escapeHtml(formatLocation(v.city, v.region, v.country))}
          <span class="cell-sub">Ref: ${escapeHtml(v.referrer || "Direct")}</span>
        </td>
        <td>
          ${
            isLegacy
              ? `<span class="muted-meta">Not Recorded</span>`
              : `${escapeHtml(v.current_chapter || "gate")} (${v.completion_pct ?? 0}%)<div class="mini-progress"><span style="width:${v.completion_pct ?? 0}%"></span></div>`
          }
        </td>
        <td>${isLegacy ? `<span class="muted-meta">Not Recorded</span>` : escapeHtml(v.music_status || "not_started")}</td>
        <td>
          <button type="button" class="btn-view-details" data-session-id="${escapeHtml(v.session_id)}">View Details</button>
        </td>
      </tr>`;
      })
      .join("");

    if (tableWrapEl) tableWrapEl.scrollLeft = prevScrollLeft;

    if (openSessionId) {
      const updated = latestVisits.find((v) => v.session_id === openSessionId);
      if (updated) {
        const prevDrawerScroll = drawerBody.scrollTop;
        openSessionDrawer(updated);
        drawerBody.scrollTop = prevDrawerScroll;
      }
    }

    totalPages = data.pagination?.totalPages || 1;
    pageInfo.textContent = `Page ${currentPage} of ${totalPages} (${data.pagination?.total ?? 0} sessions)`;
    prevPageBtn.disabled = currentPage <= 1;
    nextPageBtn.disabled = currentPage >= totalPages;
    return true;
  } catch {
    if (!dashView.hidden || !silentOn401) {
      loginView.hidden = true;
      dashView.hidden = false;
      showDashError("Network error while loading analytics. Please click Retry.");
    }
    return false;
  } finally {
    isLoadingVisits = false;
    if (refreshBtn) refreshBtn.disabled = false;
    if (retryDashBtn) retryDashBtn.disabled = false;
  }
}

async function exportReport(format = "csv") {
  const res = await fetch(`/api/admin/visits?${buildFilterQuery(1, 200)}`, {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!res.ok) return;
  const data = await res.json();
  const rows = data.visits || [];
  const headers = [
    "Session ID",
    "Status",
    "Entry (IST)",
    "Last Active (IST)",
    "Duration (sec)",
    "Returning",
    "Device Type",
    "Manufacturer",
    "Device Model",
    "Browser",
    "OS",
    "Screen",
    "Language",
    "Timezone",
    "Connection",
    "City",
    "State",
    "Country",
    "Referrer",
    "Current Chapter",
    "Completion %",
    "Music Status",
    "Music Duration (sec)",
  ];

  const mapped = rows.map((v) => [
    v.session_id,
    v.status,
    formatDateTime(v.started_at),
    formatDateTime(v.last_active_at),
    v.duration_sec ?? 0,
    v.is_returning ? "Yes" : "No",
    v.device_type,
    v.manufacturer || "Unknown",
    v.device_model || "Unknown Model",
    v.browser,
    v.os,
    v.screen_resolution || "Not Available",
    v.language || "Not Available",
    v.timezone || "Not Available",
    v.connection_type || "Not Available",
    v.city || "Unknown",
    v.region || "Unknown",
    v.country || "Unknown",
    v.referrer || "Direct",
    v.current_chapter || "gate",
    v.completion_pct ?? 0,
    v.music_status || "not_started",
    v.music_duration_sec ?? 0,
  ]);

  let content = "";
  let mime = "text/csv;charset=utf-8";
  let ext = "csv";

  if (format === "excel") {
    ext = "xls";
    mime = "application/vnd.ms-excel;charset=utf-8";
    const ths = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
    const trs = mapped
      .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`)
      .join("");
    content = `<html><head><meta charset="utf-8"></head><body><table border="1"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></body></html>`;
  } else {
    const csvEscape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    content = [headers.map(csvEscape).join(","), ...mapped.map((r) => r.map(csvEscape).join(","))].join("\n");
  }

  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `velvet-sky-analytics-${new Date().toISOString().slice(0, 10)}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (isSubmitting) return;

  const password = passwordInput.value;
  if (!password.trim()) {
    showLoginError("Please enter the admin password.");
    passwordInput.focus();
    return;
  }

  clearLoginError();
  isSubmitting = true;
  loginSubmitBtn.disabled = true;
  const originalLabel = loginSubmitBtn.textContent;
  loginSubmitBtn.textContent = "Signing in…";

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify({ password }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      showLoginError(data.error || "Sign in failed. Please check your password.");
      passwordInput.focus();
      passwordInput.select();
      return;
    }

    const loaded = await loadVisits(1, { silentOn401: false });
    if (loaded) {
      passwordInput.value = "";
    }
  } catch {
    showLoginError("Unable to reach the login service. Please check your connection.");
  } finally {
    isSubmitting = false;
    loginSubmitBtn.disabled = false;
    loginSubmitBtn.textContent = originalLabel;
  }
});

tbody.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-view-details");
  if (!btn) return;
  const session = latestVisits.find((v) => v.session_id === btn.dataset.sessionId);
  if (session) openSessionDrawer(session);
});

closeDrawerBtn?.addEventListener("click", closeSessionDrawer);
drawerBackdrop?.addEventListener("click", (e) => {
  if (e.target === drawerBackdrop) closeSessionDrawer();
});

filterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  loadVisits(1);
});

clearBtn.addEventListener("click", () => {
  filterSearch.value = "";
  filterPreset.value = "all";
  filterFrom.value = "";
  filterTo.value = "";
  filterDevice.value = "";
  filterCountry.value = "";
  filterStatus.value = "";
  loadVisits(1);
});

exportCsvBtn?.addEventListener("click", () => exportReport("csv"));
exportExcelBtn?.addEventListener("click", () => exportReport("excel"));
cleanupBtn?.addEventListener("click", async () => {
  if (!window.confirm("Delete visitor records older than the configured retention period (default 90 days)?")) {
    return;
  }
  const res = await fetch("/api/admin/cleanup", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  if (res.ok) {
    loadVisits(1);
  }
});

refreshBtn.addEventListener("click", () => loadVisits(currentPage));
retryDashBtn?.addEventListener("click", () => loadVisits(currentPage));
prevPageBtn.addEventListener("click", () => {
  if (currentPage > 1) loadVisits(currentPage - 1);
});
nextPageBtn.addEventListener("click", () => {
  if (currentPage < totalPages) loadVisits(currentPage + 1);
});

logoutBtn.addEventListener("click", async () => {
  stopRealtimeSync();
  closeSessionDrawer();
  await fetch("/api/admin/logout", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
  }).catch(() => {});
  dashView.hidden = true;
  loginView.hidden = false;
  clearLoginError();
  passwordInput.value = "";
});

// Check existing session on initial load
loadVisits(1, { silentOn401: true });
