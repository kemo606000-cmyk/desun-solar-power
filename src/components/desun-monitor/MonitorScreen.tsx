import { IconArrowRight } from "../../icons";
import { useState } from "react";
import { MonitorExperience, CustomerMonitorExperience, type MonitorPage } from "./MonitorExperience";
import { useAuth } from "../../auth";
import { useI18n } from "../../i18n";
import { useNav } from "../../nav";
import "./customer-monitor.css";
import "./monitor-redesign.css";

export function MonitorScreen({ section, inverterId }: { section?: "analytics" | "devices" | "alerts"; inverterId?: string }) {
  const { session, loading, configured } = useAuth();
  const { t, resolvedTheme } = useI18n();
  const nav = useNav();

  const page = section === "analytics" ? "Analytics" : section === "devices" ? "Devices" : section === "alerts" && session ? "Alerts" : "Overview";
  const onPageChange = (page: MonitorPage) => {
    if (page === "Analytics" || page === "Devices") {
      nav.navigate({ name: "monitor-section", section: page === "Analytics" ? "analytics" : "devices" });
    } else if (page === "Alerts") {
      nav.navigate({ name: "monitor-section", section: "alerts" });
    } else if (page === "Overview" && section) {
      nav.navigate({ name: "monitor" });
    }
  };

  return (
    <div className="screen desun-monitor-embedded">
      {loading ? (
        <div className="dm" data-theme={resolvedTheme}><div className="dm-main" role="status">{t("Checking your account…")}</div></div>
      ) : (
        <MonitorMode key={session?.user.id ?? "guest"} owner={session?.user.id} configured={configured} page={page} inverterId={inverterId} onPageChange={onPageChange}
          openAccount={() => nav.navigate({ name: "account" })} />
      )}
    </div>
  );
}

function MonitorMode({ owner, configured, openAccount, page, inverterId, onPageChange }: { owner?: string; configured: boolean; openAccount: () => void; page: MonitorPage; inverterId?: string; onPageChange: (page: MonitorPage) => void }) {
  const [demo, setDemo] = useState(!owner);
  const { client: supabase } = useAuth();
  const { t } = useI18n();

  if (owner && supabase && !demo) {
    return <CustomerMonitorExperience client={supabase} owner={owner} initialPage={page} initialDeviceId={inverterId} onPageChange={onPageChange} onDemo={() => setDemo(true)} onAccount={openAccount} />;
  }

  return <MonitorExperience initialPage={page === "Alerts" ? "Overview" : page} onPageChange={onPageChange} showDock={false} accountAction={
    <div className="cm-demo-banner">
      <span>{t(configured ? "Public demo · simulated data" : "Public demo · account unavailable")}</span>
      <button className="text-btn" onClick={owner && supabase ? () => setDemo(false) : openAccount}>
        {t(owner ? "My solar systems" : "Sign in to your systems")} <IconArrowRight size={14}/>
      </button>
    </div>
  }/>;
}
