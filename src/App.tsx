import { SiteFooter } from "./SiteFooter";
import { assistantEnabled } from "./featureFlags";
import { PROJECTS, SOLUTIONS } from "./data";
import { RouteBoundary } from "./RouteBoundary";
import { BrandIntro, PaperFold } from "./components/desun-polish/Polish";
import NavigationGlass from "./components/desun-liquid-glass/NavigationGlass";
import { RadialOrbit } from "./components/desun-liquid-glass/RadialOrbit";
import { useEffect, useLayoutEffect, useState } from "react";
import { NavProvider, useNav } from "./nav";
import { EmptyState, SubScreen, ToastProvider } from "./ui";
import { HomeScreen } from "./Home";
import { AuthProvider, useAuth } from "./auth";
import { PreferencesProvider, useI18n } from "./i18n";
import { PreferencesSheet } from "./Preferences";
import { IconHome, IconLayers, IconProjects, IconMonitorChart, IconMore, IconGlobe, IconOffline, IconBell, IconDoc, IconAlert } from "./icons";
import { DesunLogo } from "./logo";
import { NotificationProvider, useNotifications } from "./notifications";
import { AIFloatingButton } from "./AIFloatingButton";
import { lazy, Suspense } from "react";
const AIAssistant = lazy(() => import("./AIAssistant"));
const SolutionsScreen = lazy(() => import("./Solutions").then(m => ({ default: m.SolutionsScreen })));
const SolutionDetailScreen = lazy(() => import("./Solutions").then(m => ({ default: m.SolutionDetailScreen })));
const ProjectsScreen = lazy(() => import("./Projects").then(m => ({ default: m.ProjectsScreen })));
const ProjectDetailScreen = lazy(() => import("./Projects").then(m => ({ default: m.ProjectDetailScreen })));
const MonitorScreen = lazy(() => import("./Monitor").then(m => ({ default: m.MonitorScreen })));
const EnergyFlowScreen = lazy(() => import("./Monitor").then(m => ({ default: m.EnergyFlowScreen })));
const ConsultationScreen = lazy(() => import("./Consultation").then(m => ({ default: m.ConsultationScreen })));
const SolarCalculatorScreen = lazy(() => import("./SolarCalculator").then(m => ({ default: m.SolarCalculatorScreen })));
const AccountScreen = lazy(() => import("./Account").then(m => ({ default: m.AccountScreen })));
const MoreScreen = lazy(() => import("./More").then(m => ({ default: m.MoreScreen })));
const NotificationsScreen = lazy(() => import("./More").then(m => ({ default: m.NotificationsScreen })));
const AboutScreen = lazy(() => import("./More").then(m => ({ default: m.AboutScreen })));
const ContactScreen = lazy(() => import("./More").then(m => ({ default: m.ContactScreen })));
const PartnersScreen = lazy(() => import("./More").then(m => ({ default: m.PartnersScreen })));
const PrivacyScreen = lazy(() => import("./More").then(m => ({ default: m.PrivacyScreen })));
const ServicesScreen = lazy(() => import("./More").then(m => ({ default: m.ServicesScreen })));
const TermsScreen = lazy(() => import("./More").then(m => ({ default: m.TermsScreen })));
const DESKTOP_TABS = [
  { id: "home", label: "Home", icon: IconHome },
  { id: "solutions", label: "Solutions", icon: IconLayers },
  { id: "projects", label: "Projects", icon: IconProjects },
  { id: "monitor", label: "Monitor", icon: IconMonitorChart },
  { id: "calculator", label: "Calculator", icon: IconDoc },
  { id: "more", label: "More", icon: IconMore },
] as const;

const MOBILE_TABS = [
  { id: "home", label: "Home", icon: IconHome },
  { id: "analytics", label: "Analytics", icon: IconAnalytics },
  { id: "monitor", label: "Monitor", icon: IconActivity },
  { id: "devices", label: "Devices", icon: IconDevice },
  { id: "more", label: "More", icon: IconMenu },
] as const;

function IconAnalytics({ size = 21 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path d="M3 20h18M6 16v-5m6 5V4m6 12V8"/>
  </svg>;
}

function IconDevice({ size = 21 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <rect x="5.5" y="3" width="13" height="18" rx="2" />
    <path d="M9 7h6m-4 11h2" />
  </svg>;
}

function IconMenu({ size = 21 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path d="M5 7h14M5 12h14M5 17h14" />
  </svg>;
}

function IconActivity({ size = 21 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12h5l3-7 4 14 3-9 2 2h3" />
  </svg>;
}

export function App() {
  return <PreferencesProvider><ToastProvider><AuthProvider><NavProvider>
    <NotificationProvider><Shell /></NotificationProvider>
  </NavProvider></AuthProvider></ToastProvider></PreferencesProvider>;
}

function Shell() {
  const nav = useNav();
  const { t, lang } = useI18n();
  const { recovery } = useAuth();
  useEffect(() => {
    if (recovery && nav.route.name === "not-found") nav.navigate({ name: "account" });
  }, [recovery, nav]);
  const [offline, setOffline] = useState(!navigator.onLine);
  const [preferences, setPreferences] = useState(false);
  const [assistantMounted, setAssistantMounted] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const openAssistant = () => { if (assistantEnabled) { setAssistantMounted(true); setAssistantOpen(true); } };
  useEffect(() => {
    window.addEventListener("desun:assistant", openAssistant);
    return () => window.removeEventListener("desun:assistant", openAssistant);
  }, []);
  useEffect(() => {
    const open = () => setPreferences(true);
    window.addEventListener("desun:preferences", open);
    return () => window.removeEventListener("desun:preferences", open);
  }, []);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);

    window.addEventListener("online", on);
    window.addEventListener("offline", off);

    const goHome = () => nav.switchTab("home");
    const goConsult = () => nav.navigate({ name: "consultation" });

    window.addEventListener("desun:go-home", goHome);
    window.addEventListener("desun:go-consult", goConsult);

    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      window.removeEventListener("desun:go-home", goHome);
      window.removeEventListener("desun:go-consult", goConsult);
    };
  }, [nav]);

  const { items, accountInbox } = useNotifications();
  const hasUnread = accountInbox && items.some(item => item.unread);
  const active = nav.route.name === "monitor-section" ? nav.route.section : nav.route.name;
  const monitorActive = active === "monitor" || active === "analytics" || active === "devices" || active === "alerts";
  const showTabbar = true;
  useLayoutEffect(() => {
    const route = nav.route;
    const labels = { home: "", solutions: "Solar solutions", projects: "Projects", monitor: "Monitor", more: "More", account: "Customer account", "energy-flow": "Energy flow", consultation: "Consultation", calculator: "Solar savings calculator", notifications: "Notifications", about: "About DESUN", partners: "Partners", contact: "Contact Us", services: "Our Services", privacy: "Privacy Policy", terms: "Terms", "not-found": "Page not found" };
    const label = route.name === "monitor-section" ? ({ analytics: "Analytics", devices: "Devices", alerts: "Alerts" }[route.section])
      : route.name === "solution" ? SOLUTIONS.find(s => s.id === route.id)?.title ?? "Solution"
      : route.name === "project" ? PROJECTS.find(p => p.id === route.id)?.name ?? "Project"
      : labels[route.name];
    document.title = label ? `${t(label)} — ${t("DESUN Solar Power Egypt")}` : t("DESUN Solar Power Egypt");
  }, [nav.route, t]);
  const monitorRoute = monitorActive ? "monitor" : nav.route.name;
  const openTab = (id: (typeof MOBILE_TABS | typeof DESKTOP_TABS)[number]["id"]) => {
    if (id === "analytics" || id === "devices") nav.navigate({ name: "monitor-section", section: id });
    else if (id === "calculator") nav.navigate({ name: "calculator" });
    else nav.switchTab(id);
  };
  const controls = <>
    <button className="glass-circle" onClick={() => setPreferences(true)} aria-label={t("Language and appearance")} title={t("Language and appearance")}><IconGlobe size={18}/></button>
    <button className="glass-circle" onClick={() => nav.navigate({ name: "notifications" })} aria-label={t("Notifications")}>
      <IconBell size={19}/>{hasUnread && <i className="glass-unread" aria-hidden="true"/>}
    </button>
  </>;
  return <div className={`app desun-redesign${showTabbar ? " has-dock" : ""}`} data-route={monitorRoute}>
    <button className="skip-link" onClick={() => document.getElementById("app-content")?.focus()}>{t("Skip to content")}</button>
    {offline && <div className="offline-banner" role="status"><IconOffline size={17}/>{t("You're offline — some features are unavailable")}</div>}
    <header className="glass-mast">
      <button className="glass-wordmark" onClick={() => nav.switchTab("home")} aria-label={t("Back to Home")}><DesunLogo size={23}/></button>
      {showTabbar && <nav className="tabbar desun-liquid-nav glass-desktop-nav" aria-label={t("Main navigation")}>
        <NavigationGlass />
        {DESKTOP_TABS.map(({ id, label }) => {
          const current = id === active || (id === "monitor" && monitorActive);
          return <button key={id} className={`tab${current ? " active" : ""}`}
            aria-current={current ? "page" : undefined} onClick={() => openTab(id)}>{t(label)}</button>;
        })}
      </nav>}
      <div className="glass-mast-actions">{controls}</div>
    </header>
    {showTabbar && <nav className="glass-dock" dir={lang === "ar" ? "rtl" : "ltr"} aria-label={t("Main navigation")}>
      {MOBILE_TABS.map(({ id, label, icon: Icon }) => {
        const current = id === active ? "page" : id === "monitor" && active === "alerts" ? "location" : id === "more" && active === "calculator" ? "location" : undefined;
        return <button key={id} className="glass-dock-tab" aria-current={current} onClick={() => openTab(id)}>
          <span className="glass-circle"><Icon size={21}/></span><span>{t(label)}</span>
        </button>;
      })}
      <RadialOrbit active={active} locale={lang}/>
    </nav>}
    <div id="app-content" tabIndex={-1} role="main">
      <Suspense fallback={nav.route.name === "projects" || nav.route.name === "project" ? <PaperFold label={t("Loading projects…")} /> : <div className="route-loading" role="status">{t("Loading…")}</div>}>
        <RouteBoundary key={monitorRoute} message={t("This screen could not load.")} retry={t("Retry")}>
          <div className="desun-route-enter"><Router/></div>
        </RouteBoundary>
      </Suspense>
      <SiteFooter/>
    </div>
    {assistantEnabled && <AIFloatingButton onClick={openAssistant} expanded={assistantOpen}/>}
    {assistantEnabled && assistantMounted && <RouteBoundary message={t("The assistant could not load.")} retry={t("Retry")}>
      <Suspense fallback={assistantOpen ? <span className="sr-only" role="status">{t("Loading…")}</span> : null}>
        <AIAssistant open={assistantOpen} onClose={() => setAssistantOpen(false)}/>
      </Suspense>
    </RouteBoundary>}
    <BrandIntro/>
    <PreferencesSheet open={preferences} onClose={() => setPreferences(false)}/>
  </div>;
}

function Router() {
  const nav = useNav();
  const r = nav.route;

  switch (r.name) {
    case "home":
      return <HomeScreen loading={false} />;

    case "solutions":
      return <SolutionsScreen />;

    case "projects":
      return <ProjectsScreen />;

    case "monitor":
    case "monitor-section":
      return <MonitorScreen section={r.name === "monitor-section" ? r.section : undefined}
        inverterId={r.name === "monitor-section" && r.section === "alerts" ? r.inverterId : undefined} />;

    case "more":
      return <MoreScreen />;

    case "account":
      return <AccountScreen />;

    case "solution":
      return <SolutionDetailScreen id={r.id} />;

    case "project":
      return <ProjectDetailScreen id={r.id} />;

    case "energy-flow":
      return <EnergyFlowScreen />;

    case "consultation":
      return <ConsultationScreen initialStep={r.step} />;

    case "calculator":
      return <SolarCalculatorScreen />;

    case "notifications":
      return <NotificationsScreen />;

    case "about":
      return <AboutScreen />;

    case "partners":
      return <PartnersScreen />;

    case "contact":
      return <ContactScreen />;

    case "services":
      return <ServicesScreen />;

    case "privacy":
      return <PrivacyScreen />;

    case "terms":
      return <TermsScreen />;

    case "not-found":
      return <NotFound />;
  }
}

function NotFound() {
  const nav = useNav();
  const { t } = useI18n();
  return <SubScreen title={t("Page not found")}>
    <EmptyState icon={<IconAlert size={24}/>} title={t("Page not found")} sub={t("Check the address or return to Home.")}
      actionLabel={t("Back to Home")} onAction={() => nav.switchTab("home")} />
  </SubScreen>;
}
