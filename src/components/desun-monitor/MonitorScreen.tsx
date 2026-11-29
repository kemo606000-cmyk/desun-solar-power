import { IconArrowRight } from "../../icons";
import { useState } from "react";
import { MonitorExperience, CustomerMonitorExperience } from "./MonitorExperience";
import { useAuth } from "../../auth";
import { useI18n } from "../../i18n";
import { supabase } from "../../supabaseClient";
import { useNav } from "../../nav";
import { IconChevronRight } from "../../icons";
import "./customer-monitor.css";

export function MonitorScreen() {
  const { session, loading, configured } = useAuth();
  const { t, resolvedTheme } = useI18n();
  const nav = useNav();

  return (
    <div className="screen desun-monitor-embedded">
      {loading ? (
        <div className="dm" data-theme={resolvedTheme}><div className="dm-main" role="status">{t("Checking your account…")}</div></div>
      ) : (
        <MonitorMode key={session?.user.id ?? "guest"} owner={session?.user.id} configured={configured}
          openAccount={() => nav.navigate({ name: "account" })} />
      )}
    </div>
  );
}

function MonitorMode({ owner, configured, openAccount }: { owner?: string; configured: boolean; openAccount: () => void }) {
  const [demo, setDemo] = useState(!owner);
  const { t } = useI18n();

  if (owner && supabase && !demo) {
    return <CustomerMonitorExperience client={supabase} owner={owner} onDemo={() => setDemo(true)} onAccount={openAccount} />;
  }

  return <MonitorExperience initialPage="Overview" showDock={false} accountAction={
    <div className="cm-demo-banner">
      <span>{t(configured ? "Public demo · simulated data" : "Public demo · account unavailable")}</span>
      <button className="text-btn" onClick={owner && supabase ? () => setDemo(false) : openAccount}>
        {t(owner ? "My solar systems" : "Sign in to your systems")} <IconArrowRight size={14}/>
      </button>
    </div>
  }/>;
}
