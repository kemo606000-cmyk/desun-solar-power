export type TabName = "home" | "solutions" | "projects" | "monitor" | "more";

export type Route =
  | { name: "home" | "solutions" | "projects" | "monitor" | "more" }
  | { name: "solution"; id: string }
  | { name: "project"; id: string }
  | { name: "monitor-section"; section: "analytics" | "devices" }
  | { name: "monitor-section"; section: "alerts"; inverterId?: string }
  | { name: "not-found" }
  | { name: "energy-flow" }
  | { name: "consultation"; step?: number }
  | { name: "calculator" }
  | { name: "notifications" }
  | { name: "about" }
  | { name: "partners" }
  | { name: "contact" }
  | { name: "services" }
  | { name: "privacy" }
  | { name: "terms" }
  | { name: "account" };

const TAB_NAMES: TabName[] = ["home", "solutions", "projects", "monitor", "more"];

const SIMPLE_ROUTES = [
  "home", "solutions", "projects", "monitor", "more", "energy-flow", "consultation",
  "calculator", "notifications", "about", "partners", "contact", "services", "privacy", "terms", "account",
];

export function isTabName(n: string): n is TabName {
  return (TAB_NAMES as string[]).includes(n);
}

export function routeToHash(r: Route): string {
  if (r.name === "monitor-section") return `#/monitor/${r.section}${r.section === "alerts" && r.inverterId ? "/" + r.inverterId : ""}`;
  if (r.name === "solution") return `#/solution/${r.id}`;
  if (r.name === "project") return `#/project/${r.id}`;
  return `#/${r.name}`;
}

function hashToRoute(hash: string): Route | null {
  const parts = hash.replace(/^#\/?/, "").split("?")[0].split("/").filter(Boolean);
  if (parts.length === 0) return { name: "home" };
  const [a, b, c] = parts;
  if (a === "monitor" && b === "alerts" && (parts.length === 2 || (parts.length === 3 && /^[a-f0-9-]{36}$/i.test(c)))) return { name: "monitor-section", section: "alerts", inverterId: c };
  if (a === "login" && parts.length === 1) return { name: "account" };
  if (a === "monitor" && parts.length === 2 && (b === "analytics" || b === "devices")) return { name: "monitor-section", section: b };
  if (isTabName(a) && parts.length === 1) return { name: a };
  if (a === "solution" && b && parts.length === 2) return { name: "solution", id: b === "hybrid" ? "energy-storage" : b };
  if (a === "project" && b && parts.length === 2) return { name: "project", id: b };
  if (parts.length === 1 && (SIMPLE_ROUTES as string[]).includes(a)) {
    return { name: a } as Route;
  }
  return null;
}

export function resolveLocationRoute(pathname: string, hash: string): Route {
  return hashToRoute(hash || (pathname === "/" || pathname === "/index.html" ? "" : `#${pathname}`)) ?? { name: "not-found" };
}
