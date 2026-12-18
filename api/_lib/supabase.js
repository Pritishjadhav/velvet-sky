/**
 * Server-only Supabase REST helper using SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 * Never import this file in frontend code.
 */
export function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) {
    throw new Error("Supabase server credentials are not configured");
  }
  return { url, key };
}

export async function supabaseFetch(path, options = {}) {
  const { url, key } = getSupabaseConfig();
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  return res;
}
