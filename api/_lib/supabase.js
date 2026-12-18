/**
 * Server-only Supabase REST helper using SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 * Supports both modern `sb_secret_...` keys and legacy JWT `service_role` keys.
 * Never import this file in frontend code.
 */
function cleanEnvValue(raw) {
  let val = String(raw || "").trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

function normalizeSupabaseUrl(raw) {
  let url = cleanEnvValue(raw);
  if (!url) return "";
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }
  return url.replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
}

function isJwtKey(key) {
  return key.split(".").length === 3 && key.startsWith("eyJ");
}

export function getSupabaseConfig() {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL);
  const key = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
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

export async function supabaseFetch(path, options = {}) {
  const { url, key } = getSupabaseConfig();
  const cleanPath = String(path || "").replace(/^\/+/, "");
  const res = await fetch(`${url}/rest/v1/${cleanPath}`, {
    ...options,
    headers: buildSupabaseHeaders(key, options.headers || {}),
  });
  return res;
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
