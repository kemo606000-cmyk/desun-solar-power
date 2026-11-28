import { useEffect, useState } from "react";
import { NavProvider, useNav, type TabName } from "./nav";
import { ToastProvider } from "./ui";
import { HomeScreen } from "./Home";
import { SolutionsScreen, SolutionDetailScreen } from "./Solutions";
import { ProjectsScreen, ProjectDetailScreen } from "./Projects";
import { MonitorScreen, EnergyFlowScreen } from "./Monitor";
import { ConsultationScreen } from "./Consultation";
import { SolarCalculatorScreen } from "./SolarCalculator";
import AIAssistant from "./AIAssistant";
import { AuthProvider } from "./auth";
import { AccountScreen } from "./Account";
import {
  AboutScreen,
  ContactScreen,
  MoreScreen,
  NotificationsScreen,
  PartnersScreen,
  PrivacyScreen,
  ServicesScreen,
  TermsScreen,
} from "./More";
import {
  IconGrid,
  IconHome,
  IconLayers,
  IconMonitorChart,
} from "./icons";

const TABS: { id: TabName; label: string; icon: React.ReactNode }[] = [
  { id: "home", label: "Home", icon: <IconHome size={22} /> },
  { id: "solutions", label: "Solutions", icon: <IconLayers size={22} /> },
  { id: "projects", label: "Projects", icon: <IconGrid size={22} /> },
  { id: "monitor", label: "Monitor", icon: <IconMonitorChart size={22} /> },
  {
    id: "more",
    label: "More",
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="5" cy="12" r="1.4" />
        <circle cx="12" cy="12" r="1.4" />
        <circle cx="19" cy="12" r="1.4" />
      </svg>
    ),
  },
];

export function App() {
  return (
    <div className="app" dir="ltr">
      <ToastProvider>
        <AuthProvider>
          <NavProvider>
            <Shell />
          </NavProvider>
        </AuthProvider>
      </ToastProvider>
    </div>
  );
}

function Shell() {
  const nav = useNav();
  const [offline, setOffline] = useState(!navigator.onLine);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 900);
    return () => clearTimeout(timer);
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

  const showTabbar =
    (isTabRoute || isCalculatorRoute) && !offline;

  return (
    <>
      {offline && (
        <div className="offline-banner">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M5 10.5a10 10 0 0 1 4-2.3M12 6.5c2.9 0 5.5 1 7.5 2.7M8.5 13.8a6 6 0 0 1 2-1.2M15 13a6 6 0 0 1 1.7 1" />
            <path d="M4 4l16 16" />
          </svg>
          You're offline — some features are unavailable
        </div>
      )}

      <main style={{ paddingTop: offline ? 34 : 0 }}>
        <Router booting={booting} />
      </main>

      <AIAssistant />

      {showTabbar && (
        <nav className="tabbar" aria-label="Main navigation">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`tab${nav.tab === t.id ? " active" : ""}`}
              onClick={() => nav.switchTab(t.id)}
              aria-label={t.label}
            >
              <span className="tab-ic">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      )}
    </>
  );
}

function Router({ booting }: { booting: boolean }) {
  const nav = useNav();
  const r = nav.route;

  switch (r.name) {
    case "home":
      return <HomeScreen loading={booting} />;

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