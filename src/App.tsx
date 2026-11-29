import { BrandIntro, PaperFold } from "./components/desun-polish/Polish";
import NavigationGlass from "./components/desun-liquid-glass/NavigationGlass";
import { useEffect, useState } from "react";
import { NavProvider, useNav } from "./nav";
import { ToastProvider } from "./ui";
import { HomeScreen } from "./Home";
import { AuthProvider } from "./auth";
import { PreferencesProvider, useI18n } from "./i18n";
import { PreferencesSheet } from "./Preferences";
import { IconHome, IconLayers, IconProjects, IconMonitorChart, IconMore, IconGlobe, IconOffline } from "./icons";
import AIAssistant from "./AIAssistant";
import { lazy, Suspense } from "react";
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
const TABS = [
  { id: "home", label: "Home", icon: IconHome },
  { id: "solutions", label: "Solutions", icon: IconLayers },
  { id: "projects", label: "Projects", icon: IconProjects },
  { id: "monitor", label: "Monitor", icon: IconMonitorChart },
  { id: "more", label: "More", icon: IconMore },
] as const;

export function App() {
  return <PreferencesProvider><ToastProvider><AuthProvider><NavProvider>
    <Shell />
  </NavProvider></AuthProvider></ToastProvider></PreferencesProvider>;
}

function Shell() {
  const nav = useNav();
  const { t } = useI18n();
  const [offline, setOffline] = useState(!navigator.onLine);
  const [preferences, setPreferences] = useState(false);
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

  const isTabRoute = [
    "home",
    "solutions",
    "projects",
    "monitor",
    "more",
  ].includes(nav.route.name);

  const isCalculatorRoute = nav.route.name === "calculator";

  const showTabbar = isTabRoute || isCalculatorRoute;
  return <div className={`app${showTabbar ? " has-dock" : ""}`} data-route={nav.route.name}>
    <button className="skip-link" onClick={() => document.getElementById("app-content")?.focus()}>{t("Skip to content")}</button>
    {offline && <div className="offline-banner" role="status"><IconOffline size={17}/>{t("You're offline — some features are unavailable")}</div>}
    {showTabbar && <nav className="tabbar desun-liquid-nav" aria-label={t("Main navigation")}>
      <NavigationGlass />
      {TABS.map(({ id, label, icon: Icon }) =>
        <button key={id} type="button" className={`tab${nav.tab === id ? " active" : ""}`}
          aria-current={nav.tab === id ? "page" : undefined} aria-label={t(label)} onClick={() => nav.switchTab(id)}>
          <span className="tab-ic"><Icon size={21}/></span><span>{t(label)}</span>
        </button>
      )}
      <button className="desktop-preferences" onClick={() => setPreferences(true)} aria-label={t("Display settings")}><IconGlobe size={19}/></button>
    </nav>}
    <div id="app-content" tabIndex={-1} role="main">
      <Suspense fallback={nav.route.name === "projects" || nav.route.name === "project" ? <PaperFold label={t("Loading projects…")} /> : <div className="route-loading" role="status">{t("Loading…")}</div>}>
        <div className="desun-route-enter" key={nav.route.name}><Router/></div>
      </Suspense>
    </div>
    <AIAssistant/>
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
      return <MonitorScreen />;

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
      return <ConsultationScreen />;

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

    default:
      return <HomeScreen loading={false} />;
  }
}