import { formatFetchError, parseSupabaseError, supabaseFetch } from "./_lib/supabase.js";
import { parseDeviceInfo } from "./_lib/device.js";

export { parseDeviceInfo };

const BOT_UA_PATTERN =
  /bot\b|crawler|spider|scraper|headless|headlesschrome|phantomjs|playwright|puppeteer|selenium|webdriver|cypress|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|datadog|vercel|googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|sogou|exabot|facebot|facebookexternalhit|whatsapp|telegrambot|discordbot|slackbot|twitterbot|linkedinbot|pinterest|applebot|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|ccbot|curl\/|wget\/|python-requests|axios\/|node-fetch|undici|go-http-client|java\/|monitoring|check_http/i;

export function isAutomatedOrBot(ua = "", body = {}) {
  const s = String(ua || "").trim();
  if (!s) return true;
  if (body?.webdriver === true) return true;
  return BOT_UA_PATTERN.test(s);
}

function decodeGeoHeader(raw = "", maxLen = 80) {
  const str = String(raw || "").trim();
  if (!str) return "";
  try {
    return decodeURIComponent(str.replace(/\+/g, " ")).trim().slice(0, maxLen);
  } catch {
    return str.slice(0, maxLen);
  }
}

export function extractVercelGeo(headers = {}) {
  const country = decodeGeoHeader(headers["x-vercel-ip-country"], 64) || "Unknown";
  const region = decodeGeoHeader(headers["x-vercel-ip-country-region"], 48) || "Unknown";
  const cityOnly = decodeGeoHeader(headers["x-vercel-ip-city"], 80) || "Unknown";

  let cityWithRegion = cityOnly;
  if (cityOnly !== "Unknown" && region !== "Unknown" && region.toLowerCase() !== cityOnly.toLowerCase()) {
    cityWithRegion = `${cityOnly}, ${region}`.slice(0, 80);
  } else if (cityOnly === "Unknown" && region !== "Unknown") {
    cityWithRegion = region;
  }

  return { country, region, city: cityOnly, cityWithRegion };
}

function cleanReferrer(raw = "") {
  const str = String(raw || "").trim();
  if (!str) return "Direct";
  try {
    const u = new URL(str);
    return u.hostname.replace(/^www\./, "").slice(0, 120) || "Direct";
  } catch {
    return str.slice(0, 120) || "Direct";
  }
}

function safeText(val, fallback = "Not Available", maxLen = 64) {
  const s = String(val ?? "").trim();
  return s ? s.slice(0, maxLen) : fallback;
}

function sanitizeChapters(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 12).map((ch) => ({
    id: safeText(ch?.id, "unknown", 32),
    label: safeText(ch?.label, "Unknown", 48),
    entered_at: ch?.entered_at ? String(ch.entered_at).slice(0, 32) : null,
    completed_at: ch?.completed_at ? String(ch.completed_at).slice(0, 32) : null,
    time_spent_sec: Math.max(0, Math.min(86400, Math.round(Number(ch?.time_spent_sec) || 0))),
  }));
}

function sanitizeEvents(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(-60).map((ev) => ({
    type: safeText(ev?.type, "interaction", 40),
    label: safeText(ev?.label, "", 80),
    chapter: safeText(ev?.chapter, "gate", 32),
    ts: ev?.ts ? String(ev.ts).slice(0, 32) : new Date().toISOString(),
  }));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Respect Do Not Track / Global Privacy Control
  if (req.headers["dnt"] === "1" || req.headers["sec-gpc"] === "1") {
    return res.status(204).end();
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const page_path = String(body.page_path || "/").slice(0, 160);
    const ua = req.headers["user-agent"] || "";

    // Exclude admin dashboard visits and automated bots/crawlers/tests
    if (page_path.startsWith("/admin") || isAutomatedOrBot(ua, body)) {
      return res.status(204).end();
    }

    const eventKind = safeText(body.kind, "page_view", 24);
    const referrer = cleanReferrer(body.referrer);
    const session_id = body.session_id ? String(body.session_id).slice(0, 64) : null;
    const nowIso = new Date().toISOString();

    const { device_type, manufacturer, device_model, browser, os } = parseDeviceInfo(ua, body.client_hints);
    // Use ONLY Vercel's trusted incoming request geolocation headers (never server IP)
    const { country, region, city, cityWithRegion } = extractVercelGeo(req.headers);

    // 1. Upsert full session telemetry when session_id is present
    let sessionOk = true;
    if (session_id) {
      const chapters = sanitizeChapters(body.chapters_opened);
      const completedCount = Math.max(
        0,
        Math.min(8, Math.round(Number(body.chapters_completed) || chapters.filter((c) => c.completed_at).length))
      );
      const completionPct = Math.max(
        0,
        Math.min(100, Math.round(Number(body.completion_pct) ?? (completedCount / 8) * 100))
      );
      const musicStatus = ["playing", "paused", "muted", "not_started"].includes(body.music_status)
        ? body.music_status
        : "not_started";

      const sessionPayload = {
        session_id,
        started_at: body.started_at ? String(body.started_at).slice(0, 32) : nowIso,
        last_active_at: nowIso,
        ended_at: eventKind === "session_end" ? nowIso : null,
        duration_sec: Math.max(0, Math.min(86400, Math.round(Number(body.duration_sec) || 0))),
        is_returning: Boolean(body.is_returning),
        device_type,
        manufacturer,
        device_model,
        os,
        browser,
        screen_resolution: safeText(body.screen_resolution, "Not Available", 32),
        language: safeText(body.language, "Not Available", 32),
        timezone: safeText(body.timezone, "Not Available", 64),
        connection_type: safeText(body.connection_type, "Not Available", 32),
        country,
        region,
        city,
        referrer,
        entry_page: safeText(body.entry_page || page_path, "/", 160),
        current_chapter: safeText(body.current_chapter, "gate", 32),
        chapters_opened: chapters,
        chapters_completed: completedCount,
        completion_pct: completionPct,
        music_status: musicStatus,
        music_duration_sec: Math.max(0, Math.min(86400, Math.round(Number(body.music_duration_sec) || 0))),
        events: sanitizeEvents(body.events),
      };

      const sessRes = await supabaseFetch("visitor_sessions?on_conflict=session_id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify(sessionPayload),
      });

      if (!sessRes.ok) {
        const sessErr = await parseSupabaseError(sessRes);
        const missingTable = sessErr.code === "PGRST205" || sessErr.code === "42P01";
        if (!missingTable) {
          sessionOk = false;
          console.error("[track] Supabase session upsert failed:", sessErr);
        }
      }
    }

    // 2. Insert legacy visitor_logs row only on initial page_view / session_start
    if (eventKind === "page_view" || eventKind === "session_start") {
      const logRecord = {
        visited_at: nowIso,
        session_id,
        device_type,
        device_model,
        browser,
        os,
        country,
        city: cityWithRegion,
        page_path,
        referrer,
      };

      let dbRes = await supabaseFetch("visitor_logs", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(logRecord),
      });

      if (!dbRes.ok) {
        const dbErr = await parseSupabaseError(dbRes);
        const missingDeviceModel =
          (dbErr.code === "PGRST204" || dbErr.code === "42703") &&
          /device_model/i.test(dbErr.message || "");
        if (missingDeviceModel) {
          const { device_model: _omit, ...legacyRecord } = logRecord;
          dbRes = await supabaseFetch("visitor_logs", {
            method: "POST",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify(legacyRecord),
          });
        }
      }

      if (!dbRes.ok) {
        const dbErr = await parseSupabaseError(dbRes);
        console.error("[track] Supabase visitor_logs insert failed:", dbErr);
        return res.status(502).json({
          error: "Failed to store visit",
          upstreamStatus: dbErr.status,
          code: dbErr.code,
        });
      }
    }

    if (!sessionOk) {
      return res.status(502).json({ error: "Failed to store session" });
    }

    return res.status(201).json({ ok: true });
  } catch (err) {
    const diag = err?.diagnostic || formatFetchError(err);
    console.error("[track] Unexpected error:", diag);
    if (err?.diagnostic || err?.cause) {
      return res.status(502).json({
        error: "Database connection failed",
        code: diag.causeCode || diag.name || "FETCH_ERROR",
      });
    }
    return res.status(500).json({ error: "Tracking error" });
  }
}
