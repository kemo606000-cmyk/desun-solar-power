import { useEffect } from "react";
import { DesunLogo } from "./logo";
import { useNav } from "./nav";
import { NOTIFICATIONS } from "./data";
import { IconBell, IconChevronRight, IconPin } from "./icons";
import { PullToRefresh, useToast } from "./ui";

type GlyphName = "panel" | "battery" | "monitor" | "calculator" | "whatsapp" | "calendar";

function HomeGlyph({ name, size = 18 }: { name: GlyphName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "panel") return <svg {...common}><path d="M3 14h18l-2-9H5l-2 9Z" /><path d="m7 14 1-9m8 9-1-9M3 10h18M12 14v5m-4 0h8" /></svg>;
  if (name === "battery") return <svg {...common}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h6M9 11h6M12 15v2" /></svg>;
  if (name === "monitor") return <svg {...common}><path d="M4 5h16v12H4zM8 21h8m-4-4v4" /><path d="m7 13 3-3 2 2 4-5" /></svg>;
  if (name === "calculator") return <svg {...common}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 11h1m3 0h1m3 0h1M8 15h1m3 0h1m3 0h1" /></svg>;
  if (name === "whatsapp") return <svg {...common}><path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.6Z" /><path d="M8.8 8.5c.3-.6.6-.6.9-.6h.5c.2 0 .4.2.5.4l.8 1.8c.1.2.1.4 0 .6l-.5.7c.6 1.2 1.5 2.1 2.7 2.7l.7-.5c.2-.1.4-.1.6 0l1.8.8c.2.1.4.3.4.5v.5c0 .3 0 .6-.6.9-.5.2-1.3.3-2.3 0-2.4-.7-4.5-2.8-5.2-5.2-.3-1-.2-1.8 0-2.3Z" /></svg>;
  return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18m-11 4 2 2 4-4" /></svg>;
}

const quickActions = [
  { key: "solar", icon: "panel", title: <>Solar<br />Systems</> },
  { key: "storage", icon: "battery", title: <>Energy<br />Storage</> },
  { key: "monitor", icon: "monitor", title: <>Monitor<br />Your System</> },
  { key: "calculator", icon: "calculator", title: <>Solar Savings<br />Calculator</> },
] as const;

const reasons = ["Local Engineering", "End-to-End Delivery", "24/7 Support", "Proven Projects", "Integrated Solutions"];

export function HomeScreen({ loading }: { loading: boolean }) {
  const nav = useNav();
  const toast = useToast();

  useEffect(() => { document.title = "DESUN Solar Power Egypt"; }, []);
  const refresh = async () => { await new Promise((resolve) => setTimeout(resolve, 650)); toast("Home updated"); };

  const actionClick = (key: (typeof quickActions)[number]["key"]) => {
    if (key === "solar") nav.navigate({ name: "solution", id: "solar-systems" });
    if (key === "storage") nav.navigate({ name: "solution", id: "energy-storage" });
    if (key === "monitor") nav.switchTab("monitor");
    if (key === "calculator") nav.navigate({ name: "calculator" });
  };

  if (loading) return <div className="desun-home desun-home--loading"><div className="sk desun-skeleton-logo" /><div className="sk desun-skeleton-hero" /><div className="sk desun-skeleton-actions" /><div className="sk desun-skeleton-project" /><div className="sk desun-skeleton-savings" /></div>;

  return (
    <PullToRefresh onRefresh={refresh}>
      <div className="screen desun-home">
        <header className="desun-home__header">
          <DesunLogo size={29} />
          <div className="desun-home__header-spacer" />
          <button className="desun-home__language" type="button" onClick={() => toast("Language")} aria-label="Change language">EN <span>⌄</span></button>
          <span className="desun-home__header-divider" aria-hidden="true" />
          <button className="desun-home__notification" type="button" aria-label="Notifications" onClick={() => nav.navigate({ name: "notifications" })}>
            <IconBell size={19} />
            {NOTIFICATIONS.some((notification) => notification.unread) && <span className="desun-home__notification-dot" />}
          </button>
        </header>

        <section className="desun-home__hero">
          <div className="desun-home__hero-image" />
          <div className="desun-home__hero-overlay" />
          <div className="desun-home__hero-copy">
            <p className="desun-home__eyebrow">CLEAN ENERGY<br />STRONGER EGYPT</p>
            <h1>Solar Power<br />for a <strong>Brighter<br />Egypt</strong></h1>
            <p className="desun-home__hero-description">Reliable solar solutions for homes,<br />businesses and industries across Egypt.</p>
            <button className="desun-home__primary" type="button" onClick={() => nav.navigate({ name: "consultation" })}>Get a Consultation <IconChevronRight size={17} /></button>
            <button className="desun-home__hero-link" type="button" onClick={() => nav.switchTab("solutions")}>Explore Solutions <IconChevronRight size={15} /></button>
            <div className="desun-home__hero-mark" aria-label="Hero slide 1 of 3"><strong>01</strong><i /><span>02</span><i /><span>03</span></div>
            <div className="desun-home__hero-signature">A Cleaner<br /><em>Brighter Egypt</em></div>
          </div>
        </section>

        <section className="desun-home__section desun-home__section--needs">
          <div className="desun-home__section-heading"><h2>WHAT DO YOU NEED?</h2><button className="desun-home__link" type="button" onClick={() => nav.switchTab("solutions")}>View all <IconChevronRight size={14} /></button></div>
          <div className="desun-home__quick-row">
            {quickActions.map((item) => <button key={item.key} className="desun-home__quick" type="button" onClick={() => actionClick(item.key)}><span className="desun-home__quick-icon"><HomeGlyph name={item.icon} /></span><span className="desun-home__quick-title">{item.title}</span></button>)}
          </div>
        </section>

        <section className="desun-home__impact">
          <div className="desun-home__impact-image" /><div className="desun-home__impact-overlay" />
          <div className="desun-home__impact-content"><h2>IMPACT IN NUMBERS</h2><div className="desun-home__impact-stats"><div><strong>25+</strong><span>Projects Completed</span></div><div><strong>20+</strong><span>Happy Clients</span></div><div><strong>24/7</strong><span>Support</span></div></div></div>
        </section>

        <section className="desun-home__section desun-home__section--featured">
          <div className="desun-home__section-heading"><h2>FEATURED PROJECT</h2><button className="desun-home__link" type="button" onClick={() => nav.switchTab("projects")}>View all <IconChevronRight size={14} /></button></div>
          <button className="desun-home__featured-project" type="button" onClick={() => nav.navigate({ name: "project", id: "plaza-al-salam" })}>
            <div className="desun-home__featured-image" /><div className="desun-home__featured-overlay" />
            <div className="desun-home__featured-content"><h3>Plaza Al-Salam Hotel</h3><span className="desun-home__project-location"><IconPin size={13} /> Cairo, Egypt</span><p>200 kWp <i /> On-Grid</p><span className="desun-home__case-study">View Case Study <IconChevronRight size={15} /></span></div>
          </button>
        </section>

        <section className="desun-home__savings">
          <div className="desun-home__savings-image" /><div className="desun-home__savings-copy"><span className="desun-home__saving-eyebrow">CALCULATE YOUR SAVINGS</span><h2>See Your Solar Impact</h2><p>Find out how much you can save with solar in just a few steps.</p><button className="desun-home__saving-link" type="button" onClick={() => nav.navigate({ name: "calculator" })}>Calculate Savings <IconChevronRight size={15} /></button></div>
          <p className="desun-home__savings-benefits">Lower Bills<br />A Greener Future</p>
        </section>

        <section className="desun-home__why"><div className="desun-home__why-heading"><span>WHY DESUN?</span><p>A long-term partner for a brighter Egypt.</p></div><div className="desun-home__why-row">{reasons.map((reason) => <button key={reason} className="desun-home__why-item" type="button" onClick={() => toast(reason)}>{reason.split(" ").map((word, index) => <span key={`${word}-${index}`}>{word}{index < reason.split(" ").length - 1 && <br />}</span>)}</button>)}</div></section>

        <div className="desun-home__sticky-actions">
          <button className="desun-home__whatsapp" type="button" onClick={() => toast("WhatsApp")}><HomeGlyph name="whatsapp" size={22} /> WhatsApp</button>
          <button className="desun-home__consultation" type="button" onClick={() => nav.navigate({ name: "consultation" })}><HomeGlyph name="calendar" size={20} /> Request Consultation</button>
        </div>
      </div>
    </PullToRefresh>
  );
}
