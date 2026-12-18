import { buildSessionCookie, createSessionToken, safeEqual } from "../_lib/auth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) {
    return res.status(500).json({ error: "ADMIN_PASSWORD is not configured on server" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const password = String(body.password || "");

    if (!safeEqual(password, expected)) {
      return res.status(401).json({ error: "Invalid password" });
    }

    const token = createSessionToken();
    res.setHeader("Set-Cookie", buildSessionCookie(token));
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(400).json({ error: "Invalid request" });
  }
}
