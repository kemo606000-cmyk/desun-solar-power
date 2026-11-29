import { useState } from "react";
import { useI18n } from "./i18n";
import { PreferenceOptions } from "./Preferences";
import "./more.css";
import { DesunLogo } from "./logo";
import { COMPANY, NOTIFICATIONS, SOLUTIONS, TIMELINE, type AppNotification } from "./data";
import {
  IconAlert, IconBell, IconBuilding, IconClock, IconConsult, IconDoc,
  IconDownload, IconInfo, IconLayers, IconMail, IconMonitorChart,
  IconPhone, IconPin, IconRefresh, IconShield, IconUsers, IconPanel,
} from "./icons";
import { ConfirmDialog, EmptyState, RowItem, Sheet, SubScreen, useToast } from "./ui";
import { useNav } from "./nav";
import { useAuth } from "./auth";

const PARTNERS = [
  { name: "ACFS", image: "/partners-logos/ACFS.png" },
  { name: "HOPEWIND", image: "/partners-logos/HOEPWIND.png" },
  { name: "PROTON", image: "/partners-logos/PROTON.png" },
  { name: "SEGA.M", image: "/partners-logos/SEGA.M.png" },
  { name: "SHINEGIANT", image: "/partners-logos/SHINEGIANT.png" },
  { name: "SINOPONT", image: "/partners-logos/SINOPONT.png" },
  { name: "TANMIA", image: "/partners-logos/TANMIA.png" },
] as const;

/* ------------------------------------------------------------------ */
/* More                                                               */
/* ------------------------------------------------------------------ */

export function MoreScreen() {
  const nav = useNav();
  const { session, loading } = useAuth();
  const { t } = useI18n();
  const [brochureOpen, setBrochureOpen] = useState(false);

  return (
    <div className="screen more-screen">
      <header className="more-header">
        <h1>{t("More")}</h1>
        <p>{t("Account, preferences and support.")}</p>
      </header>

      <div className="more-grid">
        <div className="more-column">
          <section className="more-section">
            <h2>{t("Your account")}</h2>
            <div className="more-card">
              <RowItem icon={<IconUsers size={19} />} title={session ? t("My Account") : t("Sign in / Create account")}
                sub={loading ? t("Checking session…") : session?.user.email || t("Access your DESUN solar systems")}
                onClick={() => nav.navigate({ name: "account" })} />
            </div>
          </section>
          <section className="more-section">
            <h2>{t("Settings")}</h2>
            <div className="more-card more-preferences">
              <div className="more-pref">
                <PreferenceOptions section="language" />
              </div>
              <div className="more-pref">
                <PreferenceOptions section="theme" />
              </div>
            </div>
          </section>
          <section className="more-section">
            <h2>{t("Support")}</h2>
            <div className="more-card">
              <RowItem icon={<IconConsult size={18} />} title={t("Request Consultation")} sub={t("Free engineering assessment")} onClick={() => nav.navigate({ name: "consultation" })} />
              <RowItem icon={<IconDownload size={18} />} title={t("Company Brochure")} sub={t("Request a copy by email")} onClick={() => setBrochureOpen(true)} />
              <RowItem icon={<IconMail size={18} />} title={t("Contact Us")} sub={t("Office, email, phone and directions")} onClick={() => nav.navigate({ name: "contact" })} />
            </div>
          </section>
        </div>

        <div className="more-column">
          <section className="more-company">
            <div className="more-identity"><DesunLogo size={28} /></div>
            <h2>{t("Solar power in Egypt")}</h2>
            <p>{t("Solar solutions for homes, businesses, industry and government across Egypt.")}</p>
            <div className="more-company-meta"><span><IconPin size={15} /> {t("El Obour City, Qalyubia, Egypt")}</span>
              <span><IconClock size={15} /> {t("Sat–Thu · 9:00–17:00 · Support 24/7")}</span></div>
          </section>
          <section className="more-section">
            <h2>{t("Explore")}</h2>
            <div className="more-card">
              <RowItem icon={<IconInfo size={18} />} title={t("About DESUN")} sub={t("Our story since 2009")} onClick={() => nav.navigate({ name: "about" })} />
              <RowItem icon={<IconLayers size={18} />} title={t("Our Services")} sub={t("Solar solutions and engineering services")} onClick={() => nav.navigate({ name: "services" })} />
              <RowItem icon={<IconBuilding size={18} />} title={t("Projects")} sub={t("Explore completed installations")} onClick={() => nav.switchTab("projects")} />
              <RowItem icon={<IconUsers size={18} />} title={t("Partners")} onClick={() => nav.navigate({ name: "partners" })} />
            </div>
          </section>
          <section className="more-section">
            <h2>{t("Legal")}</h2>
            <div className="more-card">
              <RowItem icon={<IconShield size={18} />} title={t("Privacy Policy")} onClick={() => nav.navigate({ name: "privacy" })} />
              <RowItem icon={<IconDoc size={18} />} title={t("Terms")} onClick={() => nav.navigate({ name: "terms" })} />
            </div>
          </section>
        </div>
      </div>
      <p className="more-version">{t("DESUN Solar Power Egypt · v1.0.0")}</p>
      <BrochureSheet open={brochureOpen} onClose={() => setBrochureOpen(false)} />
    </div>
  );
}

function BrochureSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const toast = useToast();
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t("Company Brochure")}
      sub={t("Receive the DESUN overview document by email")}
    >
      <p className="t-small">{t("Our brochure covers the company background, the full solutions portfolio and our engineering process. Request a copy and we will send it to your inbox.")}</p>
      <button
        className="btn btn-primary mt-4"
        onClick={() => {
          window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(t("Brochure request — DESUN Solar Power Egypt"))}&body=${encodeURIComponent(t("Hello DESUN team,\n\nPlease send me the company brochure.\n\nName:\nCompany:"))}`;
          toast(t("Opening your mail app…"));
        }}
      >
        <IconMail size={17} />{t("Request by Email")}</button>
      <button className="btn btn-outline mt-2" onClick={onClose}>{t("Close")}</button>
    </Sheet>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                              */
/* ------------------------------------------------------------------ */

export function AboutScreen() {
  const { t } = useI18n();
  const nav = useNav();
  return (
    <SubScreen title={t("About DESUN")} sub={t("Engineering discipline behind every kilowatt")}>
      <div className="hpad mt-3">
        <img className="more-sub-photo" src="/Desun-Factory-project.jpg" alt={t("DESUN factory solar installation")} />
      </div>

      <div className="hpad mt-5">
        <h2 className="t-h2" style={{ fontSize: 19 }}>{t("From Shenzhen to Egypt")}</h2>
        <p className="t-body mt-3">{t("DESUN began in 2009 as a solar technology manufacturer in Shenzhen and grew into a global engineering and supply organization. In 2025, DESUN Solar Power Egypt was established to bring that manufacturing-grade discipline to projects across Egypt — for homes, businesses, industry and government.")}</p>
        <p className="t-body mt-3">{t("We are an engineering company first. Feasibility studies, yield simulation, technical documentation, installation, monitoring and long-term O&M are all delivered by our own team.")}</p>
      </div>

      <div className="hpad mt-6">
        <div className="trust-row more-trust" style={{ borderRadius: "var(--r-lg)", border: "1px solid var(--line)" }}>
          <div className="trust-cell"><div className="tv">{t("26k+")}</div><div className="tl">{t("m² Factory")}</div></div>
          <div className="trust-cell"><div className="tv">{t("700+")}</div><div className="tl">{t("Staff")}</div></div>
          <div className="trust-cell"><div className="tv">{t("700MW+")}</div><div className="tl">{t("Annual Output")}</div></div>
        </div>
      </div>

      <div className="hpad mt-6">
        <div className="t-overline mb-4">{t("TIMELINE")}</div>
        <div className="timeline">
          {TIMELINE.map((entry) => (
            <div key={entry.year} className={`tl-item${entry.major ? " major" : ""}`}>
              <div className="tl-year">{t(entry.year)}</div>
              <div className="tl-title">{t(entry.title)}</div>
              <div className="tl-body">{t(entry.body)}</div>
              {entry.facts.length > 0 && (
                <div className="tl-facts more-facts">
                  {entry.facts.map((f) => <span key={f} className="tl-fact">{t(f)}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="hpad mt-6">
        <button className="btn btn-primary" onClick={() => nav.navigate({ name: "consultation" })}>{t("Work With Our Engineers")}</button>
      </div>
    </SubScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Services (Our Services)                                            */
/* ------------------------------------------------------------------ */

export function ServicesScreen() {
  const { t } = useI18n();
  const nav = useNav();
  return (
    <SubScreen title={t("Our Services")} sub={t("The full DESUN portfolio")}>
      <div className="hpad mt-3 more-service-grid">
        {SOLUTIONS.map((s) => (
          <button
            key={s.id}
            className="card card-pad flex gap-3 items-center more-service"
            style={{ cursor: "pointer", textAlign: "start", fontFamily: "var(--font)", width: "100%" }}
            onClick={() => nav.navigate({ name: "solution", id: s.id })}
          >
            <span className="row-icon" style={{ flex: "0 0 38px", width: 38, height: 38 }}>
              <IconPanel size={18} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="t-h3">{t(s.title)}</div>
              <div className="t-caption mt-2" >
                {t(s.short)}
              </div>
            </div>
          </button>
        ))}
      </div>
    </SubScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Partners                                                           */
/* ------------------------------------------------------------------ */

export function PartnersScreen() {
  const { t } = useI18n();
  return (
    <SubScreen title={t("Partners")} sub={t("Built with trusted partners.")}>
      <div className="hpad mt-4">
        <p className="t-body">{t("DESUN systems are built on components from established international manufacturers. Official partner listings and certifications will be published as agreements are formalized for the Egyptian market.")}</p>
      </div>

      <div className="hpad mt-5">
        <div className="partner-grid more-partners">
          {PARTNERS.map((partner) => (
            <div
              key={partner.name}
              className="partner-cell"
              style={{ padding: 10 }}
            >
              <img
                src={partner.image}
                alt={partner.name}
                style={{
                  width: "100%",
                  height: "100%",
                  maxWidth: 120,
                  maxHeight: 54,
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="hpad mt-6">
        <div className="card card-pad">
          <div className="t-h3">{t("Component categories we source")}</div>
          <div className="flex gap-2 mt-3" style={{ flexWrap: "wrap" }}>
            {["PV Modules", "Inverters", "Lithium Batteries", "Mounting Systems", "LED Optics", "Monitoring Hardware"].map((c) => (
            <span key={c} className="badge badge-outline" style={{ height: 30, padding: "0 12px", fontSize: 12.5 }}>
                {t(c)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </SubScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Contact                                                            */
/* ------------------------------------------------------------------ */

export function ContactScreen() {
  const { t } = useI18n();
  return (
    <SubScreen title={t("Contact Us")} sub={t("DESUN Solar Power · Egypt")}>
      <div className="hpad mt-3">
        <img className="more-sub-photo" src="/Plaza-obour-project.jpg" alt={t("Solar installation in Obour City")} />
      </div>

      <div className="hpad mt-4">
        <div className="card contact-card">
          <div className="contact-line">
            <span className="ci"><IconBuilding size={18} /></span>
            <div>
              <div className="ck">{t("Office")}</div>
              <div className="cv">{COMPANY.office.map((l) => <div key={l}>{t(l)}</div>)}</div>
            </div>
          </div>
          <div className="contact-line">
            <span className="ci"><IconMail size={18} /></span>
            <div>
              <div className="ck">{t("Email")}</div>
              <div className="cv"><bdi>{COMPANY.email}</bdi></div>
            </div>
          </div>
          <div className="contact-line">
            <span className="ci"><IconPhone size={18} /></span>
            <div>
              <div className="ck">{t("Phone")}</div>
              <div className="cv"><bdi dir="ltr">{COMPANY.phone}</bdi></div>
            </div>
          </div>
          <div className="contact-line">
            <span className="ci"><IconClock size={18} /></span>
            <div>
              <div className="ck">{t("Working Hours")}</div>
              <div className="cv">{t("Sat–Thu · 9:00–17:00")}</div>
              <div className="cv" style={{ color: "var(--accent)", fontWeight: 600 }}>{t("Support: 24/7")}</div>
            </div>
          </div>
        </div>

        <div className="contact-actions">
          <a className="btn btn-primary" href={`tel:${COMPANY.phoneHref}`} style={{ textDecoration: "none" }}>
            <IconPhone size={17} />{t("Call")}</a>
          <a className="btn btn-ghost" href={`mailto:${COMPANY.email}`} style={{ textDecoration: "none" }}>
            <IconMail size={17} />{t("Email")}</a>
          <a className="btn btn-ghost" href={COMPANY.mapsUrl} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
            <IconPin size={17} />{t("Get Directions")}</a>
          <ContactCtaButton />
        </div>
      </div>
    </SubScreen>
  );
}

function ContactCtaButton() {
  const { t } = useI18n();
  const nav = useNav();
  return (
    <button className="btn btn-dark" onClick={() => nav.navigate({ name: "consultation" })}>
      <IconConsult size={17} />{t("Consultation")}</button>
  );
}

/* ------------------------------------------------------------------ */
/* Notifications                                                      */
/* ------------------------------------------------------------------ */

const KIND_META: Record<AppNotification["kind"], { icon: React.ReactNode; label: string }> = {
  performance: { icon: <IconMonitorChart size={17} />, label: "Performance" },
  maintenance: { icon: <IconRefresh size={17} />, label: "Maintenance" },
  consultation: { icon: <IconConsult size={17} />, label: "Consultation" },
  project: { icon: <IconBuilding size={17} />, label: "Project" },
  service: { icon: <IconAlert size={17} />, label: "Service" },
};

export function NotificationsScreen() {
  const { t, lang } = useI18n();
  const nav = useNav();
  const toast = useToast();
  const [items, setItems] = useState<AppNotification[]>(NOTIFICATIONS);
  const [confirmClear, setConfirmClear] = useState(false);

  const unread = items.filter((n) => n.unread).length;
  const groups = ["Today", "Earlier"] as const;

  const markAllRead = () => {
    setItems((xs) => xs.map((n) => ({ ...n, unread: false })));
    toast(t("All notifications marked as read"));
  };

  return (
    <SubScreen
      title={t("Notifications")}
      sub={unread ? t("Sample notifications · Unread: {count}", { count: unread.toLocaleString(lang) }) : t("Sample notifications · All caught up")}
      right={
        items.length > 0 && (
          <button className="btn btn-sm btn-quiet" onClick={markAllRead}>{t("Mark read")}</button>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<IconBell size={22} />}
          title={t("No notifications")}
          sub={t("System updates, maintenance reminders and consultation news will appear here.")}
          actionLabel={t("Back to Home")}
          onAction={() => nav.switchTab("home")}
        />
      ) : (
        groups.map((g) => {
          const groupItems = items.filter((n) => n.group === g);
          if (!groupItems.length) return null;
          return (
            <div key={g}>
              <div className="hpad mt-4">
                <div className="t-overline">{t(g)}</div>
              </div>
              <div className="hpad mt-3" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {groupItems.map((n) => {
                  const meta = KIND_META[n.kind];
                  return (
                    <button
                      key={n.id}
                      className="card card-pad flex gap-3"
                      style={{ cursor: "pointer", textAlign: "start", fontFamily: "var(--font)", width: "100%", borderColor: n.unread ? "color-mix(in srgb, var(--accent) 35%, var(--line))" : undefined, background: n.unread ? "color-mix(in srgb, var(--accent) 5%, var(--surface))" : undefined }}
                      aria-label={n.unread ? t("Unread: {title}", { title: t(n.title) }) : t(n.title)}
                      onClick={() => setItems((xs) => xs.map((x) => x.id === n.id ? { ...x, unread: false } : x))}
                    >
                      <span className="row-icon" style={{ flex: "0 0 38px", width: 38, height: 38 }}>
                        {meta.icon}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="flex items-center gap-2">
                          <span className="t-h3" style={{ fontSize: 14 }}>{t(n.title)}</span>
                          {n.unread && <span className="status-dot" style={{ color: "var(--accent)", background: "currentColor", flex: "0 0 auto" }} />}
                        </div>
                        <div className="t-small mt-2" >
                          {t(n.body)}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="badge badge-gray" style={{ height: 19, fontSize: 10 }}>{t(meta.label)}</span>
                          <span className="t-caption" style={{ fontSize: 11 }}>{/^\d{2}:\d{2}$/.test(n.time) ? new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC" }).format(new Date(`2000-01-01T${n.time}:00Z`)) : t(n.time)}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })
      )}

      {items.length > 0 && (
        <div className="hpad mt-6">
          <button className="btn btn-outline" onClick={() => setConfirmClear(true)}>{t("Clear all notifications")}</button>
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        title={t("Clear all notifications?")}
        body={t("This clears the sample notifications from this view.")}
        confirmLabel={t("Clear all")}
        onConfirm={() => {
          setItems([]);
          setConfirmClear(false);
          toast(t("Notifications cleared"));
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </SubScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Legal                                                              */
/* ------------------------------------------------------------------ */

export function PrivacyScreen() {
  const { t } = useI18n();
  return (
    <LegalScreen
      title={t("Privacy Policy")}
      sections={[
        ["What we collect", "When you request a consultation, DESUN collects the details you provide: project type, location, contact information and any additional site information you choose to share."],
        ["How it is used", "Your details are used by the DESUN engineering team to prepare and deliver your consultation. They are not sold or shared with third parties for marketing."],
        ["Monitoring data", "System performance data in Monitor is used to operate and maintain your solar system. Demonstration data is labeled separately."],
        ["Your rights", "You may request access to, correction of, or deletion of your personal data by contacting our office."],
        ["Contact", "Questions about privacy can be sent to {email}."],
      ]}
    />
  );
}

export function TermsScreen() {
  const { t } = useI18n();
  return (
    <LegalScreen
      title={t("Terms")}
      sections={[
        ["Scope", "This application provides information about DESUN Solar Power Egypt services and tools for requesting consultations and estimating solar potential."],
        ["Estimates", "Calculator outputs are preliminary estimates. The public demo shows simulated monitoring data. They do not constitute engineering deliverables, warranties or price quotations."],
        ["Consultations", "Submitting a consultation request does not create a contractual obligation. Engineering proposals are issued separately after site assessment."],
        ["Intellectual property", "Company names, project references and content in this application are the property of DESUN Solar Power Egypt."],
        ["Contact", "Questions about these terms can be sent to {email}."],
      ]}
    />
  );
}

function LegalScreen({ title, sections }: { title: string; sections: [string, string][] }) {
  const { t } = useI18n();
  return (
    <SubScreen title={title} sub={t("Last updated: September 2026")}>
      <div className="hpad mt-3" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {sections.map(([h, b]) => (
          <section className="more-legal-section" key={h}>
            <h2 className="t-h3">{t(h)}</h2>
            <p className="t-body mt-2">{t(b, { email: COMPANY.email })}</p>
          </section>
        ))}
      </div>
    </SubScreen>
  );
}
