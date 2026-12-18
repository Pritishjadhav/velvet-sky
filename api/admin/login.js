import { buildSessionCookie, createSessionToken, safeEqual } from "../_lib/auth.js";

// In-memory rate limiter per client IP (max 5 failed attempts per 15 minutes)
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attemptsByIp = new Map();

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) {
    return fwd.split(",")[0].trim();
  }
  return req.headers["x-real-ip"] || req.socket?.remoteAddress || "unknown";
}

function getRateLimitState(ip) {
  const now = Date.now();
  const entry = attemptsByIp.get(ip);
  if (!entry || now > entry.resetAt) {
    return { count: 0, resetAt: now + WINDOW_MS, blocked: false };
  }
  return {
    count: entry.count,
    resetAt: entry.resetAt,
    blocked: entry.count >= MAX_ATTEMPTS,
  };
}

function recordFailure(ip) {
  const now = Date.now();
  const entry = attemptsByIp.get(ip);
  if (!entry || now > entry.resetAt) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function resetRateLimitForTest() {
  attemptsByIp.clear();
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) {
    return res.status(500).json({ error: "ADMIN_PASSWORD is not configured on server" });
  }

  const ip = getClientIp(req);
  const rl = getRateLimitState(ip);
  if (rl.blocked) {
    const retrySec = Math.max(1, Math.ceil((rl.resetAt - Date.now()) / 1000));
    res.setHeader("Retry-After", String(retrySec));
    return res.status(429).json({
      error: "Too many failed login attempts. Please wait a few minutes and try again.",
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const password = String(body.password || "");

    if (!password) {
      return res.status(400).json({ error: "Please enter the admin password." });
    }

    if (!safeEqual(password, expected)) {
      recordFailure(ip);
      return res.status(401).json({ error: "Incorrect admin password." });
    }

    attemptsByIp.delete(ip);
    const token = createSessionToken();
    res.setHeader("Set-Cookie", buildSessionCookie(token));
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(400).json({ error: "Invalid login request." });
  }
}
