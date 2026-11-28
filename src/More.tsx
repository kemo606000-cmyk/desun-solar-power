import { useEffect, useMemo, useState } from "react";
import { Art } from "./art";
import { DesunLogo } from "./logo";
import { COMPANY, NOTIFICATIONS, SOLUTIONS, TIMELINE, type AppNotification } from "./data";
import {
  IconAlert, IconBell, IconBuilding, IconCheck, IconClock, IconConsult, IconDoc,
  IconDownload, IconGlobe, IconInfo, IconLayers, IconMail, IconMonitorChart,
  IconPhone, IconPin, IconRefresh, IconShield, IconUsers, IconChevronDown, IconPanel,
} from "./icons";
import { ConfirmDialog, EmptyState, RowItem, SectionHead, Sheet, SubScreen, useToast } from "./ui";
import { useNav } from "./nav";
import { useAuth } from "./auth";

const PARTNERS = [
  { name: "ACFS", image: "/partners-logos/ACFS.png" },
  { name: "HOEPWIND", image: "/partners-logos/HOEPWIND.png" },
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
  const toast = useToast();
  const [langOpen, setLangOpen] = useState(false);
  const [brochureOpen, setBrochureOpen] = useState(false);

  return (
    <div className="screen">
      <header className="appbar" style={{ display: "block", padding: "18px 16px 14px" }}>
        <div className="appbar-title" style={{ fontSize: 24, letterSpacing: "-0.02em" }}>More</div>
        <div className="t-body" style={{ marginTop: 3 }}>Company, services and support.</div>
      </header>

      {/* Customer account */}
      <div className="hpad mt-2">
        <div className="t-overline mb-3">YOUR ACCOUNT</div>
        <div className="card" style={{ overflow: "hidden" }}>
          <RowItem icon={<IconUsers size={18} />} title={session ? "My Account" : "Sign In / Create Account"}
            sub={loading ? "Checking session…" : session?.user.email || "Access your DESUN solar systems"}
            onClick={() => nav.navigate({ name: "account" })} />
        </div>
      </div>

      {/* Company identity card */}
      <div className="hpad mt-2">
        <div className="dark-panel" style={{ borderRadius: "var(--r-lg)" }}>
          <DesunLogo dark size={22} />
          <p className="t-small mt-4" style={{ color: "var(--on-dark-2)", lineHeight: 1.6 }}>
            Engineering discipline behind every kilowatt. Solar solutions for residential,
            commercial, industrial and governmental projects across Egypt.
          </p>
          <div className="flex items-center gap-2 mt-4" style={{ color: "var(--on-dark-2)", fontSize: 12 }}>
            <IconPin size={13} /> El Obour City, Qalyubia, Egypt
          </div>
          <div className="flex items-center gap-2 mt-2" style={{ color: "var(--on-dark-2)", fontSize: 12 }}>
            <IconClock size={13} /> Sat–Thu · 9:00–17:00 · Support 24/7
          </div>
        </div>
      </div>

      {/* Explore */}
      <div className="hpad mt-5">
        <div className="t-overline mb-3">EXPLORE</div>
        <div className="card" style={{ overflow: "hidden" }}>
          <RowItem icon={<IconInfo size={18} />} title="About DESUN" sub="Our story since 2009" onClick={() => nav.navigate({ name: "about" })} />
          <RowItem icon={<IconLayers size={18} />} title="Our Services" sub="All DESUN solutions & engineering services" onClick={() => nav.navigate({ name: "services" })} />
          <RowItem icon={<IconBuilding size={18} />} title="Projects" sub="Delivered reference projects" onClick={() => nav.switchTab("projects")} />
          <RowItem icon={<IconUsers size={18} />} title="Partners" sub=" Partners" onClick={() => nav.navigate({ name: "partners" })} />
        </div>
      </div>

      {/* Actions */}
      <div className="hpad mt-5">
        <div className="t-overline mb-3">GET STARTED</div>
        <div className="card" style={{ overflow: "hidden" }}>
          <RowItem icon={<IconConsult size={18} />} title="Request Consultation" sub="Free engineering assessment" onClick={() => nav.navigate({ name: "consultation" })} />
          <RowItem icon={<IconDownload size={18} />} title="Download Brochure" sub="Company & solutions overview" onClick={() => setBrochureOpen(true)} />
          <RowItem icon={<IconMail size={18} />} title="Contact Us" sub="Office, email, phone & directions" onClick={() => nav.navigate({ name: "contact" })} />
        </div>
      </div>

      {/* Settings & legal */} 
      <div className="hpad mt-5">
        <div className="t-overline mb-3">SETTINGS & LEGAL</div>
        <div className="card" style={{ overflow: "hidden" }}>
          <RowItem
            icon={<IconGlobe size={18} />}
            title="Language"
            sub="English"
            onClick={() => setLangOpen(true)}
          />
          <RowItem icon={<IconShield size={18} />} title="Privacy Policy" onClick={() => nav.navigate({ name: "privacy" })} />
          <RowItem icon={<IconDoc size={18} />} title="Terms" onClick={() => nav.navigate({ name: "terms" })} />
        </div>
        <p className="t-caption mt-5" style={{ textAlign: "center" }}>
          DESUN Solar Power Egypt · v1.0.0
        </p>
      </div>

      <Sheet open={langOpen} onClose={() => setLangOpen(false)} title="Language" sub="Choose the application language">
        <button className="opt selected" style={{ width: "100%", marginBottom: 10 }} onClick={() => { setLangOpen(false); toast("English is active"); }}>
          <span className="opt-title">English</span>
          {true && <span className="opt-check"><IconCheck size={12} /></span>}
        </button>
        <button className="opt" style={{ width: "100%" }} onClick={() => { setLangOpen(false); toast("Arabic support is coming soon"); }}>
          <span className="opt-title" dir="rtl">العربية — قريباً</span>
          <span className="opt-sub">The app architecture is RTL-ready.</span>
        </button>
      </Sheet>

      <BrochureSheet open={brochureOpen} onClose={() => setBrochureOpen(false)} />
    </div>
  );
}

function BrochureSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Company Brochure"
      sub="Receive the DESUN overview document by email"
    >
      <p className="t-small">
        Our brochure covers the company background, the full solutions portfolio and our
        engineering process. Request a copy and we will send it to your inbox.
      </p>
      <button
        className="btn btn-primary mt-4"
        onClick={() => {
          window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent("Brochure request — DESUN Solar Power Egypt")}&body=${encodeURIComponent("Hello DESUN team,%0D%0A%0D%0APlease send me the company brochure.%0D%0A%0D%0AName:%0D%0ACompany:")}`;
          toast("Opening your mail app…");
        }}
      >
        <IconMail size={17} /> Request by Email
      </button>
      <button className="btn btn-outline mt-2" onClick={onClose}>Close</button>
    </Sheet>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                              */
/* ------------------------------------------------------------------ */

export function AboutScreen() {
  const nav = useNav();
  return (
    <SubScreen title="About DESUN" sub="Engineering discipline behind every kilowatt">
      <div className="hpad mt-3">
        <Art variant="about" ratio="16:9" />
      </div>

      <div className="hpad mt-5">
        <h2 className="t-h2" style={{ fontSize: 19 }}>From Shenzhen to Egypt</h2>
        <p className="t-body mt-3">
          DESUN began in 2009 as a solar technology manufacturer in Shenzhen and grew into a global
          engineering and supply organization. In 2025, DESUN Solar Power Egypt was established to
          bring that manufacturing-grade discipline to projects across Egypt — for homes, businesses,
          industry and government.
        </p>
        <p className="t-body mt-3">
          We are an engineering company first. Feasibility studies, yield simulation, technical
          documentation, installation, monitoring and long-term O&M are all delivered by our own
          team.
        </p>
      </div>

      <div className="hpad mt-6">
        <div className="trust-row" style={{ borderRadius: "var(--r-lg)", border: "1px solid var(--line)" }}>
          <div className="trust-cell"><div className="tv">26k+</div><div className="tl">m² Factory</div></div>
          <div className="trust-cell"><div className="tv">700+</div><div className="tl">Staff</div></div>
          <div className="trust-cell"><div className="tv">700MW+</div><div className="tl">Annual Output</div></div>
        </div>
      </div>

      <div className="hpad mt-6">
        <div className="t-overline mb-4">TIMELINE</div>
        <div className="timeline">
          {TIMELINE.map((t, i) => (
            <div key={i} className={`tl-item${t.major ? " major" : ""}`}>
              <div className="tl-year">{t.year}</div>
              <div className="tl-title">{t.title}</div>
              <div className="tl-body">{t.body}</div>
              {t.facts.length > 0 && (
                <div className="tl-facts">
                  {t.facts.map((f) => <span key={f} className="tl-fact">{f}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="hpad mt-6">
        <button className="btn btn-primary" onClick={() => nav.navigate({ name: "consultation" })}>
          Work With Our Engineers
        </button>
      </div>
    </SubScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Services (Our Services)                                            */
/* ------------------------------------------------------------------ */

export function ServicesScreen() {
  const nav = useNav();
  return (
    <SubScreen title="Our Services" sub="The full DESUN portfolio">
      <div className="hpad mt-3" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {SOLUTIONS.map((s) => (
          <button
            key={s.id}
            className="card card-pad flex gap-3 items-center"
            style={{ cursor: "pointer", textAlign: "start", fontFamily: "var(--font)", width: "100%" }}
            onClick={() => nav.navigate({ name: "solution", id: s.id })}
          >
            <span className="row-icon" style={{ flex: "0 0 38px", width: 38, height: 38 }}>
              <IconPanel size={18} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="t-h3">{s.title}</div>
              <div className="t-caption mt-2" style={{ display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                {s.short}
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
  return (
    <SubScreen title="Partners" sub="Built with trusted partners.">
      <div className="hpad mt-4">
        <p className="t-body">
          DESUN systems are built on components from established international manufacturers.
          Official partner listings and certifications will be published as agreements are
          formalized for the Egyptian market.
        </p>
      </div>

      <div className="hpad mt-5">
        <div className="partner-grid">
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
          <div className="t-h3">Component categories we source</div>
          <div className="flex flex-wrap gap-2 mt-3">
            {["PV Modules", "Inverters", "Lithium Batteries", "Mounting Systems", "LED Optics", "Monitoring Hardware"].map((c) => (
              <span key={c} className="badge badge-outline" style={{ height: 30, padding: "0 12px", fontSize: 12.5 }}>
                {c}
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
  const toast = useToast();
  return (
    <SubScreen title="Contact Us" sub="DESUN Solar Power · Egypt">
      <div className="hpad mt-3">
        <Art variant="consult" ratio="21:9" />
      </div>

      <div className="hpad mt-4">
        <div className="card contact-card">
          <div className="contact-line">
            <span className="ci"><IconBuilding size={18} /></span>
            <div>
              <div className="ck">Office</div>
              <div className="cv">{COMPANY.office.map((l) => <div key={l}>{l}</div>)}</div>
            </div>
          </div>
          <div className="contact-line">
            <span className="ci"><IconMail size={18} /></span>
            <div>
              <div className="ck">Email</div>
              <div className="cv">{COMPANY.email}</div>
            </div>
          </div>
          <div className="contact-line">
            <span className="ci"><IconPhone size={18} /></span>
            <div>
              <div className="ck">Phone</div>
              <div className="cv">{COMPANY.phone}</div>
            </div>
          </div>
          <div className="contact-line">
            <span className="ci"><IconClock size={18} /></span>
            <div>
              <div className="ck">Working Hours</div>
              <div className="cv">Sat–Thu · 9:00–17:00</div>
              <div className="cv" style={{ color: "var(--green-700)", fontWeight: 600 }}>Support: 24/7</div>
            </div>
          </div>
        </div>

        <div className="contact-actions">
          <a className="btn btn-primary" href={`tel:${COMPANY.phoneHref}`} style={{ textDecoration: "none" }}>
            <IconPhone size={17} /> Call
          </a>
          <a className="btn btn-ghost" href={`mailto:${COMPANY.email}`} style={{ textDecoration: "none" }}>
            <IconMail size={17} /> Email
          </a>
          <a className="btn btn-ghost" href={COMPANY.mapsUrl} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
            <IconPin size={17} /> Get Directions
          </a>
          <ContactCtaButton />
        </div>
      </div>
    </SubScreen>
  );
}

function ContactCtaButton() {
  const nav = useNav();
  return (
    <button className="btn btn-dark" onClick={() => nav.navigate({ name: "consultation" })}>
      <IconConsult size={17} /> Consultation
    </button>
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
  const nav = useNav();
  const toast = useToast();
  const [items, setItems] = useState<AppNotification[]>(NOTIFICATIONS);
  const [confirmClear, setConfirmClear] = useState(false);

  const unread = items.filter((n) => n.unread).length;
  const groups = useMemo(() => ["Today", "Earlier"] as const, []);

  const markAllRead = () => {
    setItems((xs) => xs.map((n) => ({ ...n, unread: false })));
    toast("All notifications marked as read");
  };

  return (
    <SubScreen
      title="Notifications"
      sub={unread > 0 ? `${unread} unread` : "You're all caught up"}
      right={
        items.length > 0 && (
          <button className="btn btn-sm btn-quiet" onClick={markAllRead}>Mark read</button>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<IconBell size={22} />}
          title="No notifications"
          sub="System updates, maintenance reminders and consultation news will appear here."
          actionLabel="Back to Home"
          onAction={() => nav.switchTab("home")}
        />
      ) : (
        groups.map((g) => {
          const groupItems = items.filter((n) => n.group === g);
          if (groupItems.length === 0) return null;
          return (
            <div key={g}>
              <div className="hpad mt-4">
                <div className="t-overline">{g.toUpperCase()}</div>
              </div>
              <div className="hpad mt-3" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {groupItems.map((n) => {
                  const meta = KIND_META[n.kind];
                  return (
                    <button
                      key={n.id}
                      className="card card-pad flex gap-3"
                      style={{ cursor: "pointer", textAlign: "start", fontFamily: "var(--font)", width: "100%", borderColor: n.unread ? "var(--green-100)" : undefined, background: n.unread ? "#FCFDFB" : undefined }}
                      onClick={() => setItems((xs) => xs.map((x) => x.id === n.id ? { ...x, unread: false } : x))}
                    >
                      <span className="row-icon" style={{ flex: "0 0 38px", width: 38, height: 38 }}>
                        {meta.icon}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="flex items-center gap-2">
                          <span className="t-h3" style={{ fontSize: 14 }}>{n.title}</span>
                          {n.unread && <span className="status-dot" style={{ color: "var(--accent)", background: "currentColor", flex: "0 0 auto" }} />}
                        </div>
                        <div className="t-small mt-2" style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {n.body}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="badge badge-gray" style={{ height: 19, fontSize: 10 }}>{meta.label}</span>
                          <span className="t-caption" style={{ fontSize: 11 }}>{n.time}</span>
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
          <button className="btn btn-outline" onClick={() => setConfirmClear(true)}>Clear all notifications</button>
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="Clear all notifications?"
        body="This removes every notification from this device. System alerts will continue to arrive as normal."
        confirmLabel="Clear all"
        onConfirm={() => {
          setItems([]);
          setConfirmClear(false);
          toast("Notifications cleared");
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
  return (
    <LegalScreen
      title="Privacy Policy"
      sections={[
        ["What we collect", "When you request a consultation, DESUN collects the details you provide: project type, location, contact information and any additional site information you choose to share."],
        ["How it is used", "Your details are used by the DESUN engineering team to prepare and deliver your consultation. They are not sold or shared with third parties for marketing."],
        ["Monitoring data", "System performance data shown in the Monitor section is processed to operate and maintain your solar system. This build displays clearly labeled demonstration data only."],
        ["Your rights", "You may request access to, correction of, or deletion of your personal data by contacting our office."],
        ["Contact", `Questions about privacy can be sent to ${COMPANY.email}.`],
      ]}
    />
  );
}

export function TermsScreen() {
  return (
    <LegalScreen
      title="Terms"
      sections={[
        ["Scope", "This application provides information about DESUN Solar Power Egypt services and tools for requesting consultations and estimating solar potential."],
        ["Estimates", "All calculator outputs and monitor figures in this build are preliminary estimates or demonstration data. They do not constitute engineering deliverables, warranties or price quotations."],
        ["Consultations", "Submitting a consultation request does not create a contractual obligation. Engineering proposals are issued separately after site assessment."],
        ["Intellectual property", "Company names, project references and content in this application are the property of DESUN Solar Power Egypt."],
        ["Contact", `Questions about these terms can be sent to ${COMPANY.email}.`],
      ]}
    />
  );
}

function LegalScreen({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <SubScreen title={title} sub="Last updated: September 2026">
      <div className="hpad mt-3" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {sections.map(([h, b]) => (
          <div key={h}>
            <div className="t-h3">{h}</div>
            <p className="t-body mt-2">{b}</p>
          </div>
        ))}
      </div>
    </SubScreen>
  );
}
