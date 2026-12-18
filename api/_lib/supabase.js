import https from "node:https";
import http from "node:http";
import dns from "node:dns/promises";

/**
 * Server-only Supabase REST helper using SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 * Supports both modern `sb_secret_...` keys and legacy JWT `service_role` keys.
 * Includes controlled retries, request timeouts, node:https fresh-socket fallback
 * (avoiding undici stale keep-alive / IPv6 issues in serverless runtimes), and
 * sanitized error diagnostics.
 *
 * Never import this file in frontend code.
 */

const REQUEST_TIMEOUT_MS = 8000;
const RETRY_DELAYS_MS = [150, 300];

function cleanEnvValue(raw) {
  let val = String(raw || "").trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val.replace(/[\r\n\x00-\x1f\x7f]/g, "");
}

function normalizeSupabaseUrl(raw) {
  let url = cleanEnvValue(raw);
  if (!url) return "";
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    return parsed.origin;
  } catch {
    return "";
  }
}

function isJwtKey(key) {
  return key.split(".").length === 3 && key.startsWith("eyJ");
}

export function getSupabaseConfig() {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL);
  let key = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (/^Bearer\s+/i.test(key)) {
    key = key.replace(/^Bearer\s+/i, "").trim();
  }
  if (!url || !key) {
    throw new Error("Supabase server credentials are not configured");
  }
  return { url, key };
}

export function buildSupabaseHeaders(key, extraHeaders = {}) {
  const headers = {
    apikey: key,
    "Content-Type": "application/json",
    ...extraHeaders,
  };
  // Legacy service_role keys are JWTs and require Authorization: Bearer <jwt>.
  // Modern sb_secret_... keys are opaque API keys verified via `apikey` header;
  // sending them as Bearer tokens can fail PostgREST JWT validation.
  if (isJwtKey(key)) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

/**
 * Extract sanitized diagnostic details from a network/fetch error without
 * exposing API keys, tokens, cookies, or full query strings.
 */
export function formatFetchError(err) {
  const cause = err?.cause;
  return {
    name: err?.name || "Error",
    message: String(err?.message || "Unknown fetch error").slice(0, 200),
    causeName: cause?.name || null,
    causeCode: cause?.code || err?.code || null,
    errno: cause?.errno ?? err?.errno ?? null,
    syscall: cause?.syscall || err?.syscall || null,
    causeMessage: cause?.message ? String(cause.message).slice(0, 200) : null,
    port: cause?.port ?? null,
  };
}

function isTransientNetworkError(err) {
  const code = err?.cause?.code || err?.code || "";
  const name = err?.name || "";
  const msg = String(err?.message || "").toLowerCase();
  if (name === "AbortError" || name === "TimeoutError") return true;
  if (
    [
      "UND_ERR_CONNECT_TIMEOUT",
      "UND_ERR_HEADERS_TIMEOUT",
      "UND_ERR_BODY_TIMEOUT",
      "UND_ERR_SOCKET",
      "ECONNRESET",
      "ECONNREFUSED",
      "ETIMEDOUT",
      "EAI_AGAIN",
      "ENETUNREACH",
      "EHOSTUNREACH",
      "EPIPE",
    ].includes(code)
  ) {
    return true;
  }
  return msg.includes("fetch failed") || msg.includes("socket") || msg.includes("timeout");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nodeHttpRequest(targetUrl, { method = "GET", headers = {}, body = undefined, family = undefined }) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(targetUrl);
    const transport = parsed.protocol === "http:" ? http : https;
    const req = transport.request(
      parsed,
      {
        method,
        headers,
        agent: false, // Fresh TCP/TLS socket; avoids stale keep-alive pools in serverless Lambdas
        timeout: REQUEST_TIMEOUT_MS,
        ...(family ? { family } : {}),
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const textBody = Buffer.concat(chunks).toString("utf8");
          const headerMap = new Map();
          for (const [k, v] of Object.entries(res.headers || {})) {
            headerMap.set(k.toLowerCase(), Array.isArray(v) ? v.join(", ") : String(v));
          }
          const status = res.statusCode || 500;
          resolve({
            ok: status >= 200 && status < 300,
            status,
            statusText: res.statusMessage || "",
            headers: {
              get(name) {
                return headerMap.get(String(name).toLowerCase()) ?? null;
              },
            },
            async text() {
              return textBody;
            },
            async json() {
              return textBody ? JSON.parse(textBody) : null;
            },
          });
        });
      }
    );

    req.on("timeout", () => {
      const timeoutErr = new Error(`Request timed out after ${REQUEST_TIMEOUT_MS}ms`);
      timeoutErr.code = "ETIMEDOUT";
      req.destroy(timeoutErr);
    });
    req.on("error", reject);
    if (body !== undefined && body !== null) {
      req.write(body);
    }
    req.end();
  });
}

async function logDnsDiagnostic(targetUrl) {
  try {
    const hostname = new URL(targetUrl).hostname;
    const result = await dns.lookup(hostname);
    return { hostname, family: result.family, resolved: true };
  } catch (dnsErr) {
    return {
      hostname: new URL(targetUrl).hostname,
      resolved: false,
      dnsCode: dnsErr?.code || null,
    };
  }
}

export async function supabaseFetch(path, options = {}) {
  const { url, key } = getSupabaseConfig();
  const cleanPath = String(path || "").replace(/^\/+/, "");
  const targetUrl = `${url}/rest/v1/${cleanPath}`;
  const headers = buildSupabaseHeaders(key, options.headers || {});
  const method = options.method || "GET";
  const body = options.body;

  // Attempt 1: Native fetch with explicit timeout
  try {
    return await fetch(targetUrl, {
      ...options,
      method,
      headers,
      signal: options.signal || AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (firstErr) {
    const firstDiag = formatFetchError(firstErr);
    console.error("[supabaseFetch] Attempt 1 (fetch) failed:", firstDiag);
    if (!isTransientNetworkError(firstErr)) {
      throw firstErr;
    }

    // Attempt 2: node:https fresh socket (bypasses undici pool / stale sockets)
    await sleep(RETRY_DELAYS_MS[0]);
    try {
      return await nodeHttpRequest(targetUrl, { method, headers, body });
    } catch (secondErr) {
      const secondDiag = formatFetchError(secondErr);
      console.error("[supabaseFetch] Attempt 2 (node:https) failed:", secondDiag);

      // Attempt 3: node:https forced IPv4 (handles broken IPv6 routes in serverless VPCs)
      await sleep(RETRY_DELAYS_MS[1]);
      try {
        return await nodeHttpRequest(targetUrl, { method, headers, body, family: 4 });
      } catch (thirdErr) {
        const dnsDiag = await logDnsDiagnostic(targetUrl);
        const thirdDiag = formatFetchError(thirdErr);
        console.error("[supabaseFetch] Attempt 3 (node:https IPv4) failed:", {
          ...thirdDiag,
          dns: dnsDiag,
        });
        const wrapped = new Error(`Supabase connectivity failed (${thirdDiag.causeCode || thirdDiag.name})`);
        wrapped.cause = thirdErr;
        wrapped.diagnostic = { ...thirdDiag, dns: dnsDiag };
        throw wrapped;
      }
    }
  }
}

/**
 * Extract sanitized error details from a failed Supabase REST response.
 * Never returns API keys, tokens, or request headers.
 */
export async function parseSupabaseError(res) {
  const status = res?.status || 0;
  try {
    const text = await res.text();
    if (!text) return { status, code: null, message: res?.statusText || "Empty error response" };
    try {
      const json = JSON.parse(text);
      return {
        status,
        code: json.code || null,
        message: String(json.message || json.error || json.msg || res?.statusText || "Unknown error").slice(0, 200),
        hint: json.hint ? String(json.hint).slice(0, 160) : null,
      };
    } catch {
      return { status, code: null, message: text.slice(0, 200) };
    }
  } catch {
    return { status, code: null, message: "Unable to read error response" };
  }
}
