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

export function parseUserAgent(ua = "") {
  const s = String(ua);

  // Device category
  let device_type = "Desktop";
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(s)) {
    device_type = "Tablet";
  } else if (/Mobile|iPhone|iPod|Android.*Mobile|BlackBerry|IEMobile|Opera Mini|FxiOS|CriOS|EdgiOS/i.test(s)) {
    device_type = "Mobile";
  }

  // OS (check iPhone/iPad/iPod before Mac OS X because iOS UAs include "like Mac OS X")
  let os = "Other";
  if (/iPhone|iPad|iPod/i.test(s)) os = "iOS";
  else if (/Android/i.test(s)) os = "Android";
  else if (/Windows NT|Windows/i.test(s)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(s)) os = "macOS";
  else if (/CrOS/i.test(s)) os = "ChromeOS";
  else if (/Linux|X11/i.test(s)) os = "Linux";

  // Browser (check specific browsers before Chrome/Safari tokens)
  let browser = "Other";
  if (/Edg\/|EdgA\/|EdgiOS\//i.test(s)) browser = "Edge";
  else if (/SamsungBrowser/i.test(s)) browser = "Samsung Internet";
  else if (/OPR\/|Opera/i.test(s)) browser = "Opera";
  else if (/Firefox\/|FxiOS\//i.test(s)) browser = "Firefox";
  else if (/CriOS\/|Chrome\//i.test(s)) browser = "Chrome";
  else if (/Safari\//i.test(s)) browser = "Safari";

  return { device_type, browser, os };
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
  const region = decodeGeoHeader(headers["x-vercel-ip-country-region"], 48);
  const cityOnly = decodeGeoHeader(headers["x-vercel-ip-city"], 80);

  let city = "Unknown";
  if (cityOnly && region && region.toLowerCase() !== cityOnly.toLowerCase()) {
    city = `${cityOnly}, ${region}`.slice(0, 80);
  } else if (cityOnly) {
    city = cityOnly;
  } else if (region) {
    city = region;
  }

  return { country, city };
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

    const referrer = cleanReferrer(body.referrer);
    const session_id = body.session_id ? String(body.session_id).slice(0, 64) : null;

    const { device_type, device_model, browser, os } = parseDeviceInfo(ua, body.client_hints);
    // Use ONLY Vercel's trusted incoming request geolocation headers (never server IP)
    const { country, city } = extractVercelGeo(req.headers);

    const record = {
      visited_at: new Date().toISOString(),
      session_id,
      device_type,
      device_model,
      browser,
      os,
      country,
      city,
      page_path,
      referrer,
    };

    let dbRes = await supabaseFetch("visitor_logs", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify(record),
    });

    // Backward-compatible fallback if migration_device_model.sql has not been run yet
    if (!dbRes.ok) {
      const dbErr = await parseSupabaseError(dbRes);
      const missingDeviceModel =
        (dbErr.code === "PGRST204" || dbErr.code === "42703") &&
        /device_model/i.test(dbErr.message || "");
      if (missingDeviceModel) {
        const { device_model: _omit, ...legacyRecord } = record;
        dbRes = await supabaseFetch("visitor_logs", {
          method: "POST",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify(legacyRecord),
        });
      } else {
        console.error("[track] Supabase insert failed:", dbErr);
        return res.status(502).json({
          error: "Failed to store visit",
          upstreamStatus: dbErr.status,
          code: dbErr.code,
        });
      }
    }

    if (!dbRes.ok) {
      const dbErr = await parseSupabaseError(dbRes);
      console.error("[track] Supabase insert failed:", dbErr);
      return res.status(502).json({
        error: "Failed to store visit",
        upstreamStatus: dbErr.status,
        code: dbErr.code,
      });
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
