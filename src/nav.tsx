import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { isTabName, routeToHash, resolveLocationRoute, type Route, type TabName } from "./routes";
export type { Route, TabName } from "./routes";

function locationRoute(): Route {
  return resolveLocationRoute(window.location.pathname, window.location.hash);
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
  const initial = locationRoute();
  const [route, setRoute] = useState<Route>(initial);
  const [tab, setTab] = useState<TabName>(initial.name === "monitor-section" ? "monitor" : isTabName(initial.name) ? initial.name : "home");
  const apply = useCallback((r: Route) => {
    const hash = routeToHash(r);
    if (window.location.hash !== hash) {
      // Mark only entries created by this app. A deep link may have external history.
      window.history.pushState({ ...window.history.state, desunNavigation: true }, "", "/" + window.location.search + hash);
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
      const r = locationRoute();
      setRoute(r);
      if (r.name === "monitor-section") setTab("monitor");
      else if (isTabName(r.name)) setTab(r.name);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => { window.removeEventListener("hashchange", onHash); window.removeEventListener("popstate", onHash); };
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
