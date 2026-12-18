import { isAuthenticated } from "../_lib/auth.js";
import { formatFetchError, parseSupabaseError, supabaseFetch } from "../_lib/supabase.js";
import { formatCountryName } from "../_lib/geo.js";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const CHAPTER_ORDER = [
  { id: "gate", label: "Lantern Gate" },
  { id: "star-heart", label: "The Star Heart" },
  { id: "cake", label: "Cake & Candles" },
  { id: "lanterns", label: "Floating Lanterns" },
  { id: "memories", label: "Memory String" },
  { id: "cards", label: "Wish Cards" },
  { id: "letter", label: "The Letter" },
  { id: "finale", label: "Celebrate Now" },
];

function computeSessionStatus(session, nowMs = Date.now()) {
  if (session.ended_at) return "Offline";
  const lastMs = Date.parse(session.last_active_at || session.started_at || "");
  if (!Number.isFinite(lastMs)) return "Offline";
  const idleSec = (nowMs - lastMs) / 1000;
  if (idleSec <= 45) return "Active";
  if (idleSec <= 180) return "Inactive";
  return "Offline";
}

function getIstDayBounds(offsetDays = 0) {
  const nowIst = new Date(Date.now() + IST_OFFSET_MS);
  nowIst.setUTCHours(0, 0, 0, 0);
  nowIst.setUTCDate(nowIst.getUTCDate() + offsetDays);
  const startUtc = new Date(nowIst.getTime() - IST_OFFSET_MS);
  const endUtc = new Date(startUtc.getTime() + 24 * 60 * 60 * 1000 - 1);
  return { startUtc, endUtc };
}

function resolveDateRange({ preset, from, to }) {
  if (preset === "today") {
    const { startUtc, endUtc } = getIstDayBounds(0);
    return { startMs: startUtc.getTime(), endMs: endUtc.getTime() };
  }
  if (preset === "yesterday") {
    const { startUtc, endUtc } = getIstDayBounds(-1);
    return { startMs: startUtc.getTime(), endMs: endUtc.getTime() };
  }
  if (preset === "7d") {
    const { startUtc } = getIstDayBounds(-6);
    return { startMs: startUtc.getTime(), endMs: Date.now() };
  }
  if (preset === "30d") {
    const { startUtc } = getIstDayBounds(-29);
    return { startMs: startUtc.getTime(), endMs: Date.now() };
  }
  if (preset === "month") {
    const nowIst = new Date(Date.now() + IST_OFFSET_MS);
    nowIst.setUTCDate(1);
    nowIst.setUTCHours(0, 0, 0, 0);
    return { startMs: nowIst.getTime() - IST_OFFSET_MS, endMs: Date.now() };
  }
  let startMs = null;
  let endMs = null;
  if (from) {
    const parsed = Date.parse(`${from}T00:00:00+05:30`);
    if (Number.isFinite(parsed)) startMs = parsed;
  }
  if (to) {
    const parsed = Date.parse(`${to}T23:59:59.999+05:30`);
    if (Number.isFinite(parsed)) endMs = parsed;
  }
  return { startMs, endMs };
}

function toIstDateKey(iso) {
  const ms = Date.parse(iso || "");
  if (!Number.isFinite(ms)) return "Unknown";
  const d = new Date(ms + IST_OFFSET_MS);
  return d.toISOString().slice(0, 10);
}

function toIstHour(iso) {
  const ms = Date.parse(iso || "");
  if (!Number.isFinite(ms)) return null;
  return new Date(ms + IST_OFFSET_MS).getUTCHours();
}

function countMapToArray(map, limit = 8) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

function buildCharts(sessions) {
  const dailyMap = new Map();
  const hourly = Array.from({ length: 24 }, (_, h) => ({
    hour: `${String(h).padStart(2, "0")}:00`,
    count: 0,
  }));
  const deviceDist = { Mobile: 0, Desktop: 0, Tablet: 0 };
  const browserMap = new Map();
  const osMap = new Map();
  const locationMap = new Map();
  const musicEngagement = { playing: 0, paused: 0, muted: 0, ended: 0, not_started: 0, totalListeningSec: 0 };

  const chapterStats = new Map(
    CHAPTER_ORDER.map((c) => [c.id, { id: c.id, label: c.label, opened: 0, completed: 0, totalTimeSec: 0 }])
  );

  for (const s of sessions) {
    const dayKey = toIstDateKey(s.started_at);
    if (dayKey !== "Unknown") {
      dailyMap.set(dayKey, (dailyMap.get(dayKey) || 0) + 1);
    }
    const hr = toIstHour(s.started_at);
    if (hr !== null && hourly[hr]) hourly[hr].count += 1;

    if (s.device_type in deviceDist) deviceDist[s.device_type] += 1;

    const browserName = String(s.browser || "Unknown").split(" ")[0] || "Unknown";
    browserMap.set(browserName, (browserMap.get(browserName) || 0) + 1);

    const osName = String(s.os || "Unknown").split(" ")[0] || "Unknown";
    osMap.set(osName, (osMap.get(osName) || 0) + 1);

    const locLabel =
      s.region && s.region !== "Unknown"
        ? `${s.country || "Unknown"} · ${s.region}`
        : s.country || "Unknown";
    locationMap.set(locLabel, (locationMap.get(locLabel) || 0) + 1);

    const mStatus = s.music_status || "not_started";
    if (mStatus in musicEngagement) musicEngagement[mStatus] += 1;
    musicEngagement.totalListeningSec += Number(s.music_duration_sec) || 0;

    const openedArr = Array.isArray(s.chapters_opened) ? s.chapters_opened : [];
    for (const ch of openedArr) {
      const stat = chapterStats.get(ch.id);
      if (!stat) continue;
      stat.opened += 1;
      if (ch.completed_at) stat.completed += 1;
      stat.totalTimeSec += Number(ch.time_spent_sec) || 0;
    }
  }

  const dailyTraffic = [...dailyMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([date, count]) => ({ date, count }));

  const chapterEngagement = [...chapterStats.values()].map((c) => ({
    id: c.id,
    label: c.label,
    opened: c.opened,
    completed: c.completed,
    avgTimeSec: c.opened ? Math.round(c.totalTimeSec / c.opened) : 0,
  }));

  let mostVisitedChapter = "None";
  let maxOpened = 0;
  for (const c of chapterEngagement) {
    if (c.opened > maxOpened) {
      maxOpened = c.opened;
      mostVisitedChapter = c.label;
    }
  }

  return {
    dailyTraffic,
    hourlyTraffic: hourly,
    deviceDistribution: deviceDist,
    browserDistribution: countMapToArray(browserMap, 6),
    osDistribution: countMapToArray(osMap, 6),
    locationDistribution: countMapToArray(locationMap, 8),
    chapterEngagement,
    mostVisitedChapter,
    musicEngagement,
  };
}

function normalizeLegacyRow(row) {
  const rawCountry = row.country || "Unknown";
  const country = rawCountry.length === 2 ? formatCountryName(rawCountry) : rawCountry;
  return {
    is_legacy: true,
    session_id: row.session_id || `legacy-${row.id}`,
    started_at: row.visited_at,
    last_active_at: row.visited_at,
    ended_at: row.visited_at,
    duration_sec: null,
    is_returning: false,
    device_type: row.device_type || "Desktop",
    manufacturer: "Not Recorded",
    device_model: row.device_model || "Unknown Model",
    os: row.os || "Unknown",
    browser: row.browser || "Unknown",
    screen_resolution: "Not Recorded",
    language: "Not Recorded",
    timezone: "Not Recorded",
    connection_type: "Not Recorded",
    country,
    region: "Not Recorded",
    city: row.city || "Unknown",
    referrer: row.referrer || "Direct",
    entry_page: row.page_path || "/",
    current_chapter: "Not Recorded",
    chapters_opened: [],
    chapters_completed: null,
    completion_pct: null,
    music_status: "not_recorded",
    music_duration_sec: null,
    events: [],
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!isAuthenticated(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const urlObj = new URL(req.url, "http://localhost");
    const page = Math.max(1, parseInt(urlObj.searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(urlObj.searchParams.get("limit") || "20", 10) || 20));
    const search = (urlObj.searchParams.get("search") || "").trim().toLowerCase();
    const device = (urlObj.searchParams.get("device") || "").trim();
    const country = (urlObj.searchParams.get("country") || "").trim();
    const statusFilter = (urlObj.searchParams.get("status") || "").trim();
    const preset = (urlObj.searchParams.get("preset") || "all").trim();
    const from = (urlObj.searchParams.get("from") || "").trim();
    const to = (urlObj.searchParams.get("to") || "").trim();

    // Fetch up to 1000 recent sessions for accurate real-time aggregation & filtering
    let useLegacy = false;
    let sessRes = await supabaseFetch(
      "visitor_sessions?select=*&order=last_active_at.desc&limit=1000"
    );

    if (!sessRes.ok) {
      const dbErr = await parseSupabaseError(sessRes);
      if (dbErr.code === "PGRST205" || dbErr.code === "42P01") {
        useLegacy = true;
      } else {
        console.error("[admin/visits] Supabase sessions query failed:", dbErr);
        return res.status(502).json({
          error: "Failed to query visitor sessions",
          upstreamStatus: dbErr.status,
          code: dbErr.code,
        });
      }
    }

    let allSessions = [];
    if (!useLegacy) {
      const raw = await sessRes.json();
      allSessions = Array.isArray(raw) ? raw : [];
    }

    // Fallback to legacy visitor_logs if visitor_sessions is missing or empty
    if (useLegacy || allSessions.length === 0) {
      let logsRes = await supabaseFetch(
        "visitor_logs?select=id,visited_at,session_id,device_type,device_model,browser,os,country,city,page_path,referrer&order=visited_at.desc&limit=500"
      );
      if (!logsRes.ok) {
        const logErr = await parseSupabaseError(logsRes);
        if ((logErr.code === "PGRST204" || logErr.code === "42703") && /device_model/i.test(logErr.message || "")) {
          logsRes = await supabaseFetch(
            "visitor_logs?select=id,visited_at,session_id,device_type,browser,os,country,city,page_path,referrer&order=visited_at.desc&limit=500"
          );
        }
      }
      if (logsRes.ok) {
        const rawLogs = await logsRes.json();
        if (Array.isArray(rawLogs) && rawLogs.length > 0 && allSessions.length === 0) {
          allSessions = rawLogs.map(normalizeLegacyRow);
        }
      }
    }

    const nowMs = Date.now();
    const enriched = allSessions.map((s) => ({
      ...s,
      status: computeSessionStatus(s, nowMs),
    }));

    // Global Summary KPIs (all sessions)
    const { startUtc: todayStartUtc } = getIstDayBounds(0);
    const todayStartMs = todayStartUtc.getTime();
    const deviceBreakdown = { Mobile: 0, Desktop: 0, Tablet: 0 };
    const uniqueCountries = new Set();
    let todayVisitors = 0;
    let activeSessions = 0;
    let returningSessions = 0;
    let totalDuration = 0;
    let totalCompletion = 0;

    let durationCount = 0;
    let completionCount = 0;

    for (const s of enriched) {
      if (s.device_type in deviceBreakdown) deviceBreakdown[s.device_type] += 1;
      if (s.country && s.country !== "Unknown") uniqueCountries.add(s.country);
      const startedMs = Date.parse(s.started_at || "");
      if (Number.isFinite(startedMs) && startedMs >= todayStartMs) todayVisitors += 1;
      if (s.status === "Active") activeSessions += 1;
      if (s.is_returning) returningSessions += 1;
      if (!s.is_legacy) {
        totalDuration += Number(s.duration_sec) || 0;
        totalCompletion += Number(s.completion_pct) || 0;
        durationCount += 1;
        completionCount += 1;
      }
    }

    const totalVisitors = enriched.length;
    const avgDurationSec = durationCount ? Math.round(totalDuration / durationCount) : 0;
    const avgCompletionPct = completionCount ? Math.round(totalCompletion / completionCount) : 0;

    // Apply Filters
    const { startMs, endMs } = resolveDateRange({ preset, from, to });
    const filtered = enriched.filter((s) => {
      if (device && s.device_type !== device) return false;
      if (country && s.country !== country) return false;
      if (statusFilter && s.status !== statusFilter) return false;
      if (startMs !== null || endMs !== null) {
        const t = Date.parse(s.started_at || "");
        if (!Number.isFinite(t)) return false;
        if (startMs !== null && t < startMs) return false;
        if (endMs !== null && t > endMs) return false;
      }
      if (search) {
        const haystack = [
          s.session_id,
          s.device_type,
          s.manufacturer,
          s.device_model,
          s.browser,
          s.os,
          s.country,
          s.region,
          s.city,
          s.current_chapter,
          s.referrer,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    const filteredTotal = filtered.length;
    const totalPages = Math.max(1, Math.ceil(filteredTotal / limit));
    const safePage = Math.min(page, totalPages);
    const offset = (safePage - 1) * limit;
    const paginatedVisits = filtered.slice(offset, offset + limit);
    const charts = buildCharts(filtered);

    return res.status(200).json({
      migrationRequired: useLegacy,
      summary: {
        totalVisitors,
        todayVisitors,
        uniqueSessions: totalVisitors,
        activeSessions,
        returningSessions,
        avgDurationSec,
        avgCompletionPct,
        deviceBreakdown,
        mostVisitedChapter: charts.mostVisitedChapter,
      },
      countries: [...uniqueCountries].sort(),
      charts,
      visits: paginatedVisits,
      pagination: {
        page: safePage,
        limit,
        total: filteredTotal,
        totalPages,
      },
    });
  } catch (err) {
    const diag = err?.diagnostic || formatFetchError(err);
    console.error("[admin/visits] Unexpected error:", diag);
    if (err?.diagnostic || err?.cause) {
      return res.status(502).json({
        error: "Database connection failed",
        code: diag.causeCode || diag.name || "FETCH_ERROR",
      });
    }
    return res.status(500).json({ error: "Failed to load analytics" });
  }
}
