import type { SupabaseClient } from "@supabase/supabase-js";

const url = String(import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const key = String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "").trim();

function isPublicKey(value: string) {
  if (value.startsWith("sb_publishable_")) return true;
  // Legacy anon JWTs are supported, but never service_role JWTs.
  try {
    const parts = value.split(".");
    if (parts.length !== 3) return false;
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).role === "anon";
  } catch { return false; }
}

function isProjectUrl(value: string) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && u.pathname === "/" && !u.search && !u.hash && !u.username && !u.password;
  } catch { return false; }
}
export const supabaseConfigured = isProjectUrl(url) && isPublicKey(key);
let clientPromise: Promise<SupabaseClient> | undefined;

export function loadSupabase() {
  if (!supabaseConfigured) return null;
  if (!clientPromise) {
    clientPromise = import("@supabase/supabase-js").then(({ createClient }) => createClient(url, key, {
      auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    }));
  }
  return clientPromise;
}
