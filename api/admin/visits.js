import { isAuthenticated } from "../_lib/auth.js";
import { supabaseFetch } from "../_lib/supabase.js";

function buildFilterParams({ search, device, from, to }) {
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
      const orClause = [
        `country.ilike.${q}`,
        `city.ilike.${q}`,
        `browser.ilike.${q}`,
        `os.ilike.${q}`,
        `page_path.ilike.${q}`,
        `referrer.ilike.${q}`,
      ].join(",");
      params.push(`or=(${orClause})`);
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
    const filters = buildFilterParams({ search, device, from, to });
    const filterQuery = filters.length ? `&${filters.join("&")}` : "";

    // 1. Paginated rows + exact filtered count
    const rowsRes = await supabaseFetch(
      `visitor_logs?select=id,visited_at,session_id,device_type,browser,os,country,city,page_path,referrer&order=visited_at.desc&limit=${limit}&offset=${offset}${filterQuery}`,
      { headers: { Prefer: "count=exact" } }
    );

    if (!rowsRes.ok) {
      return res.status(502).json({ error: "Failed to query visitor logs" });
    }

    const visits = await rowsRes.json();
    const contentRange = rowsRes.headers.get("content-range") || "0-0/0";
    const filteredTotal = parseInt(contentRange.split("/")[1] || "0", 10) || 0;

    // 2. Global summary stats (total, today, device breakdown, unique sessions)
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const [allStatsRes, todayRes] = await Promise.all([
      supabaseFetch("visitor_logs?select=device_type,session_id", {
        headers: { Prefer: "count=exact" },
      }),
      supabaseFetch(
        `visitor_logs?select=id&visited_at=gte.${encodeURIComponent(todayStart.toISOString())}`,
        { headers: { Prefer: "count=exact" } }
      ),
    ]);

    const allRows = allStatsRes.ok ? await allStatsRes.json() : [];
    const totalVisitors =
      parseInt((allStatsRes.headers.get("content-range") || "0/0").split("/")[1] || "0", 10) ||
      allRows.length;
    const todayVisitors =
      parseInt((todayRes.headers.get("content-range") || "0/0").split("/")[1] || "0", 10) || 0;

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
  } catch {
    return res.status(500).json({ error: "Failed to load analytics" });
  }
}
