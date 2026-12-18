import { isAuthenticated } from "../_lib/auth.js";
import { formatFetchError, parseSupabaseError, supabaseFetch } from "../_lib/supabase.js";

function parseContentRangeTotal(headerValue) {
  if (!headerValue || !headerValue.includes("/")) return 0;
  const rawTotal = headerValue.split("/")[1];
  const parsed = parseInt(rawTotal, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function buildFilterParams({ search, device, from, to }, includeDeviceModel = true) {
  const params = [];
  if (device && ["Mobile", "Desktop", "Tablet"].includes(device)) {
    params.push(`device_type=eq.${encodeURIComponent(device)}`);
  }
  if (from) {
    params.push(`visited_at=gte.${encodeURIComponent(`${from}T00:00:00.000Z`)}`);
  }
  if (to) {
    params.push(`visited_at=lte.${encodeURIComponent(`${to}T23:59:59.999Z`)}`);
  }
  if (search) {
    const q = `*${search.replace(/[,()*]/g, "").trim()}*`;
    if (q !== "**") {
      const fields = [
        `country.ilike.${q}`,
        `city.ilike.${q}`,
        `browser.ilike.${q}`,
        `os.ilike.${q}`,
        `page_path.ilike.${q}`,
        `referrer.ilike.${q}`,
      ];
      if (includeDeviceModel) {
        fields.push(`device_model.ilike.${q}`);
      }
      params.push(`or=(${fields.join(",")})`);
    }
  }
  return params;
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
    const limit = Math.min(100, Math.max(1, parseInt(urlObj.searchParams.get("limit") || "20", 10) || 20));
    const search = (urlObj.searchParams.get("search") || "").trim();
    const device = (urlObj.searchParams.get("device") || "").trim();
    const from = (urlObj.searchParams.get("from") || "").trim();
    const to = (urlObj.searchParams.get("to") || "").trim();

    const offset = (page - 1) * limit;
    const filters = buildFilterParams({ search, device, from, to }, true);
    const filterQuery = filters.length ? `&${filters.join("&")}` : "";

    // 1. Paginated rows + exact filtered count
    let rowsRes = await supabaseFetch(
      `visitor_logs?select=id,visited_at,session_id,device_type,device_model,browser,os,country,city,page_path,referrer&order=visited_at.desc&limit=${limit}&offset=${offset}${filterQuery}`,
      { headers: { Prefer: "count=exact" } }
    );

    if (!rowsRes.ok) {
      const dbErr = await parseSupabaseError(rowsRes);
      const missingDeviceModel =
        (dbErr.code === "PGRST204" || dbErr.code === "42703") &&
        /device_model/i.test(dbErr.message || "");
      if (missingDeviceModel) {
        const legacyFilters = buildFilterParams({ search, device, from, to }, false);
        const legacyFilterQuery = legacyFilters.length ? `&${legacyFilters.join("&")}` : "";
        rowsRes = await supabaseFetch(
          `visitor_logs?select=id,visited_at,session_id,device_type,browser,os,country,city,page_path,referrer&order=visited_at.desc&limit=${limit}&offset=${offset}${legacyFilterQuery}`,
          { headers: { Prefer: "count=exact" } }
        );
      } else {
        console.error("[admin/visits] Supabase rows query failed:", dbErr);
        return res.status(502).json({
          error: "Failed to query visitor logs",
          upstreamStatus: dbErr.status,
          code: dbErr.code,
        });
      }
    }

    if (!rowsRes.ok) {
      const dbErr = await parseSupabaseError(rowsRes);
      console.error("[admin/visits] Supabase rows query failed:", dbErr);
      return res.status(502).json({
        error: "Failed to query visitor logs",
        upstreamStatus: dbErr.status,
        code: dbErr.code,
      });
    }

    const rawVisits = await rowsRes.json();
    const visits = (Array.isArray(rawVisits) ? rawVisits : []).map((row) => ({
      ...row,
      device_model: row.device_model || "Unknown Model",
    }));
    const filteredTotal = parseContentRangeTotal(rowsRes.headers.get("content-range")) || visits.length;

    // 2. Global summary stats (total, today in IST UTC+05:30, device breakdown, unique sessions)
    const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
    const nowIst = new Date(Date.now() + IST_OFFSET_MS);
    nowIst.setUTCHours(0, 0, 0, 0);
    const todayStart = new Date(nowIst.getTime() - IST_OFFSET_MS);

    const [allStatsRes, todayRes] = await Promise.all([
      supabaseFetch("visitor_logs?select=device_type,session_id", {
        headers: { Prefer: "count=exact" },
      }),
      supabaseFetch(
        `visitor_logs?select=id&visited_at=gte.${encodeURIComponent(todayStart.toISOString())}`,
        { headers: { Prefer: "count=exact" } }
      ),
    ]);

    if (!allStatsRes.ok) {
      const dbErr = await parseSupabaseError(allStatsRes);
      console.error("[admin/visits] Supabase summary query failed:", dbErr);
      return res.status(502).json({
        error: "Failed to load summary statistics",
        upstreamStatus: dbErr.status,
        code: dbErr.code,
      });
    }
    if (!todayRes.ok) {
      const dbErr = await parseSupabaseError(todayRes);
      console.error("[admin/visits] Supabase today-count query failed:", dbErr);
    }

    const rawAllRows = await allStatsRes.json();
    const allRows = Array.isArray(rawAllRows) ? rawAllRows : [];
    const totalVisitors =
      parseContentRangeTotal(allStatsRes.headers.get("content-range")) || allRows.length;
    const todayVisitors = todayRes.ok
      ? parseContentRangeTotal(todayRes.headers.get("content-range"))
      : 0;

    const deviceBreakdown = { Mobile: 0, Desktop: 0, Tablet: 0 };
    const uniqueSessionSet = new Set();
    for (const row of allRows) {
      if (row.device_type in deviceBreakdown) deviceBreakdown[row.device_type] += 1;
      if (row.session_id) uniqueSessionSet.add(row.session_id);
    }

    return res.status(200).json({
      summary: {
        totalVisitors,
        todayVisitors,
        uniqueSessions: uniqueSessionSet.size,
        deviceBreakdown,
      },
      visits,
      pagination: {
        page,
        limit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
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
