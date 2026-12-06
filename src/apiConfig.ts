import { Capacitor } from "@capacitor/core";

export function resolveApiBase(config: string | undefined, development: boolean, native: boolean): string | null {
  if (!config?.trim()) return development && !native ? "http://localhost:3001" : null;
  try {
    const url = new URL(config.trim());
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol !== "https:" && !(development && !native && local && url.protocol === "http:"))
      || url.username || url.password || url.hash || url.search) return null;
    return url.href.replace(/\/+$/, "").replace(/\/api\/ai$/, "");
  } catch { return null; }
}

export const apiBase = resolveApiBase(import.meta.env?.VITE_AI_API_URL, !!import.meta.env?.DEV, Capacitor.isNativePlatform());
export function apiUrl(path: `/api/${string}`) {
  if (!apiBase) throw new Error("Connection configuration unavailable");
  return apiBase + path;
}
