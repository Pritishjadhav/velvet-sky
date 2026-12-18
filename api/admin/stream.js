import { isAuthenticated } from "../_lib/auth.js";
import { supabaseFetch } from "../_lib/supabase.js";

/**
 * Authenticated Server-Sent Events (SSE) stream for real-time admin updates.
 * Never exposes Supabase service-role keys to the frontend.
 * Emits a lightweight pulse/snapshot when visitor_sessions changes and closes
 * cleanly within Vercel's serverless execution window so EventSource auto-reconnects.
 */
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!isAuthenticated(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  res.setHeader("Connection", "keep-alive");

  res.write("retry: 4000\n\n");

  let closed = false;
  req.on("close", () => {
    closed = true;
  });

  const getSignature = async () => {
    try {
      const r = await supabaseFetch(
        "visitor_sessions?select=session_id,last_active_at,duration_sec,completion_pct,music_status&order=last_active_at.desc&limit=50"
      );
      if (!r.ok) return null;
      const rows = await r.json();
      if (!Array.isArray(rows)) return null;
      return JSON.stringify(rows.map((x) => `${x.session_id}:${x.last_active_at}:${x.duration_sec}:${x.completion_pct}:${x.music_status}`));
    } catch {
      return null;
    }
  };

  let lastSig = await getSignature();
  if (!closed && lastSig !== null) {
    res.write(`event: sync\ndata: ${JSON.stringify({ ts: Date.now() })}\n\n`);
  }

  // Wait 4 seconds and check once more before closing cleanly (within Vercel 10s limit)
  await new Promise((resolve) => setTimeout(resolve, 4000));
  if (!closed) {
    const nextSig = await getSignature();
    if (nextSig !== null && nextSig !== lastSig) {
      res.write(`event: sync\ndata: ${JSON.stringify({ ts: Date.now(), changed: true })}\n\n`);
    } else {
      res.write(`event: ping\ndata: ${JSON.stringify({ ts: Date.now() })}\n\n`);
    }
    res.end();
  }
}
