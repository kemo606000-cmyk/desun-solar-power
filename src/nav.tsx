import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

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

function isTabName(n: string): n is TabName {
  return (TAB_NAMES as string[]).includes(n);
}

function routeToHash(r: Route): string {
  if (r.name === "monitor-section") return `#/monitor/${r.section}${r.section === "alerts" && r.inverterId ? "/" + r.inverterId : ""}`;
  if (r.name === "solution") return `#/solution/${r.id}`;
  if (r.name === "project") return `#/project/${r.id}`;
  return `#/${r.name}`;
}

function hashToRoute(hash: string): Route | null {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts.length === 0) return { name: "home" };
  const [a, b, c] = parts;
  if (a === "monitor" && b === "alerts" && (parts.length === 2 || (parts.length === 3 && /^[a-f0-9-]{36}$/i.test(c)))) return { name: "monitor-section", section: "alerts", inverterId: c };
  if (a === "login" && parts.length === 1) return { name: "account" };
  if (a === "monitor" && parts.length === 2 && (b === "analytics" || b === "devices")) return { name: "monitor-section", section: b };
  if (isTabName(a) && parts.length === 1) return { name: a };
  if (a === "solution" && b && parts.length === 2) return { name: "solution", id: b };
  if (a === "project" && b && parts.length === 2) return { name: "project", id: b };
  if (parts.length === 1 && (SIMPLE_ROUTES as string[]).includes(a)) {
    return { name: a } as Route;
  }
  return null;
}

type NavCtx = {
  route: Route;
  tab: TabName;
  navigate: (r: Route) => void;
  back: () => void;
  switchTab: (t: TabName) => void;
};

const Ctx = createContext<NavCtx | null>(null);

export function NavProvider({ children }: { children: React.ReactNode }) {
  const initial = hashToRoute(window.location.hash) ?? { name: "not-found" as const };
  const [route, setRoute] = useState<Route>(initial);
  const [tab, setTab] = useState<TabName>(initial.name === "monitor-section" ? "monitor" : isTabName(initial.name) ? initial.name : "home");
  const apply = useCallback((r: Route) => {
    const hash = routeToHash(r);
    if (window.location.hash !== hash) {
      // Mark only entries created by this app. A deep link may have external history.
      window.history.pushState({ ...window.history.state, desunNavigation: true }, "", hash);
    }
    setRoute(r);
    if (r.name === "monitor-section") setTab("monitor");
    else if (isTabName(r.name)) setTab(r.name);
    window.scrollTo(0, 0);
  }, []);

  const navigate = useCallback(apply, [apply]);

  const switchTab = useCallback((t: TabName) => apply({ name: t }), [apply]);

  const back = useCallback(() => {
    if (window.history.state?.desunNavigation) window.history.back();
    else apply({ name: tab });
  }, [apply, tab]);

  useEffect(() => {
    const onHash = () => {
      const r = hashToRoute(window.location.hash) ?? { name: "not-found" as const };
      setRoute(r);
      if (r.name === "monitor-section") setTab("monitor");
      else if (isTabName(r.name)) setTab(r.name);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const value = useMemo<NavCtx>(
    () => ({ route, tab, navigate, back, switchTab }),
    [route, tab, navigate, back, switchTab]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNav(): NavCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useNav outside NavProvider");
  return ctx;
}
