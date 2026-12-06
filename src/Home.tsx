import { useEffect } from "react";
import { useI18n } from "./i18n";
import { IconArrowRight, IconBattery, IconCheck, IconChevronRight, IconMonitorChart, IconPanel, IconPin } from "./icons";
import { useNav, type Route } from "./nav";
import { COMPANY } from "./data";
import { PullToRefresh, useToast } from "./ui";
import homeHero from "./assets/figma/home-hero.webp";
import compactHomeHero from "./assets/figma/home-hero-480.webp";
import "./home.css";

const actions = [
  { title: "Solar Systems", icon: IconPanel, route: { name: "solution", id: "on-grid" } },
  { title: "Energy Storage", icon: IconBattery, route: { name: "solution", id: "energy-storage" } },
] satisfies { title: string; icon: typeof IconPanel; route: Route }[];

const reasons = ["Local engineering", "End-to-end delivery", "24/7 support", "Proven projects", "Integrated solutions"];

export function HomeScreen({ loading }: { loading: boolean }) {
  const nav = useNav();
  const toast = useToast();
  const { t } = useI18n();
  useEffect(() => { document.title = t("DESUN Solar Power Egypt"); }, [t]);
  const refresh = async () => {
    await new Promise(resolve => setTimeout(resolve, 600));
    toast(t("Home updated"));
  };

  if (loading) return <div className="pf-screen pf-loading" aria-busy="true" aria-label={t("Loading")}><div className="sk"/><div className="sk"/><div className="sk"/></div>;

  return (
    <PullToRefresh onRefresh={refresh}>
      <div className="screen pf-screen">
        <section className="pf-hero pf-home-hero">
          <img className="pf-hero-photo" src={homeHero} srcSet={`${compactHomeHero} 480w, ${homeHero} 804w`} sizes="(max-width: 799px) 100vw, 804px" width={804} height={924} alt={t("Egyptian skyline, pyramids and rooftop solar panels")} fetchPriority="high" decoding="async"/>
          <h1>{t("Solar power for a")} {t("brighter Egypt")}.</h1>
          <button className="home-explore" onClick={() => nav.switchTab("solutions")}>
            {t("Explore solar solutions")} <IconArrowRight className="home-explore-arrow" size={20}/>
          </button>
        </section>

        <section className="home-destinations">
          <div className="home-monitor">
            <div>
              <p className="glass-kicker">DESUN {t("Monitor")}</p>
              <h2>{t("Your solar system")}</h2>
              <p>{t("Production, storage and grid flow")}</p>
            </div>
            <button onClick={() => nav.switchTab("monitor")}><IconMonitorChart size={21}/>{t("Open")}</button>
          </div>
          <div className="home-quick-links">
            <button onClick={() => nav.navigate({ name: "calculator" })}>
              <span><strong>{t("Solar savings calculator")}</strong><small>{t("Estimate the value of your roof.")}</small></span><IconChevronRight size={18}/>
            </button>
            <button onClick={() => nav.navigate({ name: "consultation" })}>
              <span><strong>{t("Get a consultation")}</strong><small>{t("Speak with a DESUN engineer.")}</small></span><IconChevronRight size={18}/>
            </button>
          </div>
          <button className="pf-link" onClick={() => nav.switchTab("projects")}>{t("Explore our projects")}</button>
        </section>

        <section className="pf-section">
          <div className="pf-section-head"><h2>{t("What do you need?")}</h2><button className="pf-link" onClick={() => nav.switchTab("solutions")}>{t("View all")} <IconArrowRight size={15}/></button></div>
          <div className="pf-shortcuts">{actions.map(({ title, icon: Glyph, route }) =>
            <button key={title} className="pf-shortcut" onClick={() => nav.navigate(route)}><span className="pf-action-icon"><Glyph size={22}/></span><strong>{t(title)}</strong><IconArrowRight size={15} className="pf-shortcut-arrow"/></button>
          )}</div>
        </section>

        <div className="pf-home-pair">
          <section className="pf-section">
            <div className="pf-section-head"><h2>{t("Featured project")}</h2><button className="pf-link" onClick={() => nav.switchTab("projects")}>{t("View all")} <IconArrowRight size={15}/></button></div>
            <button className="pf-feature" onClick={() => nav.navigate({ name: "project", id: "plaza-alsalam" })}>
              <img src="/photos/desun-plaza-al-salam.webp" alt={t("Rooftop solar installation at Plaza Al-Salam Hotel")} loading="lazy"/><div><span className="pf-photo-label"><IconPin size={13}/>{t("Cairo, Egypt")}</span><h3>{t("Plaza Al-Salam Hotel")}</h3><p><bdi>200 kWp</bdi> · {t("On-Grid")}</p><span className="pf-light-link">{t("View case study")} <IconArrowRight size={15}/></span></div>
            </button>
          </section>
          <section className="pf-section pf-savings-section">
            <div className="pf-section-head"><h2>{t("Solar savings")}</h2></div>
            <div className="pf-savings"><img src="/photos/desun-solar-savings.webp" alt="" loading="lazy"/><div><h3>{t("See your solar impact")}</h3><p>{t("Find out how much you can save with solar in just a few steps.")}</p><button className="pf-light-link" onClick={() => nav.navigate({ name: "calculator" })}>{t("Calculate savings")} <IconArrowRight size={15}/></button></div></div>
          </section>
        </div>

        <section className="pf-section pf-why"><div><h2>{t("Why DESUN?")}</h2><p>{t("A long-term partner for a brighter Egypt.")}</p></div><ul>{reasons.map(reason => <li key={reason}><IconCheck size={16}/>{t(reason)}</li>)}</ul></section>
        <footer className="home-contact">
          <div>
            <h2>{t(COMPANY.name)}</h2>
            <address>{t(COMPANY.office[0])}</address>
          </div>
          <div className="home-contact-links">
            <a href={`tel:${COMPANY.phoneHref}`}><bdi>{COMPANY.phone}</bdi></a>
            <a href={`mailto:${COMPANY.email}`}><bdi>{COMPANY.email}</bdi></a>
            <a href="#/contact">{t("Contact")}</a>
            <a href="#/privacy">{t("Privacy Policy")}</a>
            <a href="#/terms">{t("Terms & Conditions")}</a>
          </div>
        </footer>
      </div>
    </PullToRefresh>
  );
}
