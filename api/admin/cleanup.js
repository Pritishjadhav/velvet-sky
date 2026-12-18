import { isAuthenticated } from "../_lib/auth.js";
import { parseSupabaseError, supabaseFetch } from "../_lib/supabase.js";

/**
 * Authenticated retention cleanup endpoint.
 * Deletes visitor_sessions and visitor_logs older than ANALYTICS_RETENTION_DAYS (default 90, min 7).
 */
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!isAuthenticated(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const envDays = parseInt(process.env.ANALYTICS_RETENTION_DAYS || "90", 10);
    const reqDays = parseInt(body.retentionDays ?? envDays, 10);
    const retentionDays = Math.max(7, Math.min(3650, Number.isFinite(reqDays) ? reqDays : 90));
    const cutoffIso = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000).toISOString();

    const [sessDel, logDel] = await Promise.all([
      supabaseFetch(`visitor_sessions?last_active_at=lt.${encodeURIComponent(cutoffIso)}`, {
        method: "DELETE",
        headers: { Prefer: "return=minimal" },
      }),
      supabaseFetch(`visitor_logs?visited_at=lt.${encodeURIComponent(cutoffIso)}`, {
        method: "DELETE",
        headers: { Prefer: "return=minimal" },
      }),
    ]);

    if (!logDel.ok) {
      const err = await parseSupabaseError(logDel);
      return res.status(502).json({ error: "Cleanup failed", code: err.code });
    }
    if (!sessDel.ok) {
      const err = await parseSupabaseError(sessDel);
      if (err.code !== "PGRST205" && err.code !== "42P01") {
        return res.status(502).json({ error: "Session cleanup failed", code: err.code });
      }
    }

    return res.status(200).json({ ok: true, retentionDays, cutoffIso });
  } catch {
    return res.status(500).json({ error: "Retention cleanup error" });
  }
}
