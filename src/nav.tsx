import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type TabName = "home" | "solutions" | "projects" | "monitor" | "more";

export type Route =
  | { name: "home" | "solutions" | "projects" | "monitor" | "more" }
  | { name: "solution"; id: string }
  | { name: "project"; id: string }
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
  if (r.name === "solution") return `#/solution/${r.id}`;
  if (r.name === "project") return `#/project/${r.id}`;
  return `#/${r.name}`;
}

function hashToRoute(hash: string): Route | null {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts.length === 0) return { name: "home" };
  const [a, b] = parts;
  if (isTabName(a)) return { name: a };
  if (a === "solution" && b) return { name: "solution", id: b };
  if (a === "project" && b) return { name: "project", id: b };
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
  const initial = hashToRoute(window.location.hash) ?? { name: "home" as const };
  const [route, setRoute] = useState<Route>(initial);
  const [tab, setTab] = useState<TabName>(isTabName(initial.name) ? initial.name : "home");
  const apply = useCallback((r: Route) => {
    const hash = routeToHash(r);
    if (window.location.hash !== hash) {
      // Mark only entries created by this app. A deep link may have external history.
      window.history.pushState({ ...window.history.state, desunNavigation: true }, "", hash);
    }
    setRoute(r);
    if (isTabName(r.name)) setTab(r.name);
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
      const r = hashToRoute(window.location.hash);
      if (r) {
        setRoute(r);
        if (isTabName(r.name)) setTab(r.name);
        window.scrollTo(0, 0);
      }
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
