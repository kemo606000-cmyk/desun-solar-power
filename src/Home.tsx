import { useEffect } from "react";
import { NOTIFICATIONS } from "./data";
import { useI18n } from "./i18n";
import { IconArrowRight, IconBattery, IconBell, IconCheck, IconChevronDown, IconGlobe, IconMonitorChart, IconPanel, IconPin } from "./icons";
import { DesunLogo } from "./logo";
import { useNav, type Route } from "./nav";
import { PullToRefresh, useToast } from "./ui";
import "./home.css";

const actions = [
  { title: "Solar Systems", icon: IconPanel, route: { name: "solution", id: "on-grid" } },
  { title: "Energy Storage", icon: IconBattery, route: { name: "solution", id: "energy-storage" } },
  { title: "Monitor your system", icon: IconMonitorChart, route: { name: "monitor" } },
  { title: "Solar savings calculator", icon: CalculatorIcon, route: { name: "calculator" } },
] satisfies { title: string; icon: typeof IconPanel; route: Route }[];

const reasons = ["Local engineering", "End-to-end delivery", "24/7 support", "Proven projects", "Integrated solutions"];

function CalculatorIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7m-7 4h1m5 0h1m-7 4.5h1m5 0h1"/></svg>;
}

export function HomeScreen({ loading }: { loading: boolean }) {
  const nav = useNav();
  const toast = useToast();
  const { lang, t } = useI18n();
  useEffect(() => { document.title = t("DESUN Solar Power Egypt"); }, [t]);
  const refresh = async () => {
    await new Promise(resolve => setTimeout(resolve, 600));
    toast(t("Home updated"));
  };

  if (loading) return <div className="pf-screen pf-loading" aria-busy="true" aria-label={t("Loading")}><div className="sk"/><div className="sk"/><div className="sk"/></div>;

  return (
    <PullToRefresh onRefresh={refresh}>
      <div className="screen pf-screen">
        <header className="pf-head">
          <DesunLogo size={28} />
          <div className="pf-head-actions">
            <button className="pf-language" onClick={() => window.dispatchEvent(new Event("desun:preferences"))} aria-label={t("Change language")}><IconGlobe size={16}/><span>{({ en: "EN", ar: "عربي", zh: "中文" })[lang]}</span><IconChevronDown size={13}/></button>
            <button className="pf-icon" aria-label={t("Notifications")} onClick={() => nav.navigate({ name: "notifications" })}><IconBell size={19}/>{NOTIFICATIONS.some(n => n.unread) && <i/>}</button>
          </div>
        </header>

        <section className="pf-hero pf-home-hero">
          <img className="pf-hero-photo" src="/photos/desun-home-hero-jpg.webp" alt="" fetchPriority="high"/>
          <div className="pf-hero-copy">
            <p className="pf-kicker">{t("Clean energy · Stronger Egypt")}</p>
            <h1>{t("Solar power for a")} <em>{t("brighter Egypt")}</em></h1>
            <p>{t("Reliable solar solutions for homes, businesses and industries across Egypt.")}</p>
            <div className="pf-actions">
              <button className="pf-primary" onClick={() => nav.navigate({ name: "consultation" })}>{t("Get a consultation")} <IconArrowRight size={17}/></button>
              <button className="pf-link" onClick={() => nav.switchTab("solutions")}>{t("Explore solutions")} <IconArrowRight size={15}/></button>
            </div>
          </div>
        </section>

        <section className="pf-section">
          <div className="pf-section-head"><h2>{t("What do you need?")}</h2><button className="pf-link" onClick={() => nav.switchTab("solutions")}>{t("View all")} <IconArrowRight size={15}/></button></div>
          <div className="pf-shortcuts">{actions.map(({ title, icon: Glyph, route }) =>
            <button key={title} className="pf-shortcut" onClick={() => nav.navigate(route)}><span className="pf-action-icon"><Glyph size={22}/></span><strong>{t(title)}</strong><IconArrowRight size={15} className="pf-shortcut-arrow"/></button>
          )}</div>
        </section>

        <section className="pf-impact">
          <h2 className="pf-kicker">{t("Impact in numbers")}</h2>
          <div className="pf-metrics">
            {([["25+", "Projects completed"], ["20+", "Happy clients"], ["24/7", "Support"]]).map(([value, label]) => <div key={label}><strong><bdi>{value}</bdi></strong><span>{t(label)}</span></div>)}
          </div>
        </section>

        <div className="pf-home-pair">
          <section className="pf-section">
            <div className="pf-section-head"><h2>{t("Featured project")}</h2><button className="pf-link" onClick={() => nav.switchTab("projects")}>{t("View all")} <IconArrowRight size={15}/></button></div>
            <button className="pf-feature" onClick={() => nav.navigate({ name: "project", id: "plaza-alsalam" })}>
              <img src="/photos/desun-plaza-al-salam.webp" alt="" loading="lazy"/><div><span className="pf-photo-label"><IconPin size={13}/>{t("Cairo, Egypt")}</span><h3>{t("Plaza Al-Salam Hotel")}</h3><p><bdi>200 kWp</bdi> · {t("On-Grid")}</p><span className="pf-light-link">{t("View case study")} <IconArrowRight size={15}/></span></div>
            </button>
          </section>
          <section className="pf-section pf-savings-section">
            <div className="pf-section-head"><h2>{t("Solar savings")}</h2></div>
            <div className="pf-savings"><img src="/photos/desun-solar-savings.webp" alt="" loading="lazy"/><div><h3>{t("See your solar impact")}</h3><p>{t("Find out how much you can save with solar in just a few steps.")}</p><button className="pf-light-link" onClick={() => nav.navigate({ name: "calculator" })}>{t("Calculate savings")} <IconArrowRight size={15}/></button></div></div>
          </section>
        </div>

        <section className="pf-section pf-why"><div><h2>{t("Why DESUN?")}</h2><p>{t("A long-term partner for a brighter Egypt.")}</p></div><ul>{reasons.map(reason => <li key={reason}><IconCheck size={16}/>{t(reason)}</li>)}</ul></section>
      </div>
    </PullToRefresh>
  );
}
