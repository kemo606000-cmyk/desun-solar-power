import { useEffect, useMemo, useState } from "react";
import { Art } from "./art";
import { PROJECTS, SOLUTIONS, SOLUTION_CATEGORIES } from "./data";
import { IconChevronRight, IconPin, IconSearch, IconX, IconMail } from "./icons";
import { SubScreen, EmptyState, useToast, SectionHead } from "./ui";
import { useNav } from "./nav";

function ActionIcon({ type }: { type: "whatsapp" | "calendar" }) {
  if (type === "whatsapp") return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.6Z" /><path d="M8.8 8.5c.3-.6.6-.6.9-.6h.5c.2 0 .4.2.5.4l.8 1.8c.1.2.1.4 0 .6l-.5.7c.6 1.2 1.5 2.1 2.7 2.7l.7-.5c.2-.1.4-.1.6 0l1.8.8c.2.1.4.3.4.5v.5c0 .3 0 .6-.6.9-.5.2-1.3.3-2.3 0-2.4-.7-4.5-2.8-5.2-5.2-.3-1-.2-1.8 0-2.3Z" /></svg>;
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18m-11 4 2 2 4-4" /></svg>;
}

const solutionCards = [
  { category: "Solar Systems", title: "Solar Systems", image: "./assets/solutions-hero.png", id: "on-grid", does: "Generate clean electricity", for: "Homes / Hotels / Factories", get: "Design / Installation / Monitoring / O&M" },
  { category: "Energy Storage", title: "Energy Storage", image: "./assets/solution-storage.png", id: "energy-storage", does: "Store energy for independence", for: "Homes / Commercial / Industry", get: "Integration / Installation / Monitoring" },
  { category: "Solar Lighting", title: "Solar Lighting", image: "./assets/solution-lighting.png", id: "streetlight-integrated", does: "Light safer, greener communities", for: "Streets / Parks / Developments", get: "Design / Supply / Installation / Maintenance" },
  { category: "Engineering Services", title: "Engineering Services", image: "./assets/solution-engineering.png", id: "engineering-consultation", does: "Turn concepts into reliable systems", for: "New builds / Existing facilities", get: "Feasibility / Design / Procurement / O&M" },
] as const;

const industries = [
  { title: "Residential", sub: "Solar for Homes", image: "./assets/desun-solar-savings.png" },
  { title: "Commercial", sub: "Hotels / Offices / Retail", image: "./assets/desun-plaza-al-salam.png" },
  { title: "Industrial", sub: "Factories / Plants", image: "./assets/solution-storage.png" },
  { title: "Government", sub: "Public Infrastructure", image: "./assets/solutions-hero.png" },
  { title: "Agriculture", sub: "Farms / Irrigation", image: "./assets/desun-home-hero.png" },
] as const;

export function SolutionsScreen() {
  const nav = useNav();
  const toast = useToast();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => { document.title = "Solar Solutions — DESUN Solar Power Egypt"; }, []);

  const shown = useMemo(() => solutionCards.filter((card) => {
    const matchesCat = cat === "All" || card.category === cat;
    return matchesCat && `${card.title} ${card.does} ${card.for}`.toLowerCase().includes(q.trim().toLowerCase());
  }), [cat, q]);

  const clear = () => { setCat("All"); setQ(""); setShowAll(false); };

  return (
    <div className="screen desun-solutions">
      <header className="desun-solutions__header">
        <button className="desun-solutions__back" type="button" onClick={() => nav.switchTab("home")} aria-label="Back to Home"><IconChevronRight size={20} style={{ transform: "rotate(180deg)" }} /></button>
        <div className="desun-solutions__heading"><h1>Solar Solutions</h1><p>Reliable Solutions for a Brighter Egypt</p></div>
        <span className="desun-solutions__country"><IconPin size={13} /> Egypt</span>
      </header>

      <section className="desun-solutions__hero">
        <img className="desun-solutions__hero-image" src="./assets/solutions-hero.png" alt="Solar engineer at a commercial solar installation" />
        <div className="desun-solutions__hero-overlay" />
        <div className="desun-solutions__hero-content"><span>SOLAR SOLUTIONS</span><h2>Built for a<br />Brighter Egypt</h2><p>Complete solar and energy solutions for homes, businesses and industries across Egypt.</p><button type="button" onClick={() => document.querySelector<HTMLInputElement>(".desun-solutions__search input")?.focus()}>Find Your Solution <IconChevronRight size={17} /></button></div>
      </section>

      <section className="desun-solutions__controls">
        <div className="desun-solutions__search"><IconSearch size={19} /><input placeholder="Search solutions or industries..." value={q} onChange={(event) => { setQ(event.target.value); setShowAll(false); }} aria-label="Search solutions or industries" />{q && <button className="desun-solutions__clear" type="button" onClick={clear} aria-label="Clear search"><IconX size={15} /></button>}</div>
        <div className="desun-solutions__chips" aria-label="Solution categories">{SOLUTION_CATEGORIES.map((item) => <button key={item} type="button" className={`desun-solutions__chip${cat === item ? " active" : ""}`} onClick={() => { setCat(item); setShowAll(false); }}>{item}</button>)}</div>
      </section>

      <section className="desun-solutions__section desun-solutions__solutions-list">
        <div className="desun-solutions__section-head"><h2>{q || cat !== "All" ? `${shown.length} Solution${shown.length === 1 ? "" : "s"}` : "Our Solutions"}</h2><button type="button" onClick={() => { clear(); setShowAll(!showAll); }}>{showAll ? "Back" : "View all"} <IconChevronRight size={15} /></button></div>
        {!showAll && shown.length === 0 ? <EmptyState icon={<IconSearch size={22} />} title="No solutions found" sub="Try another keyword or category." actionLabel="Clear filters" onAction={clear} /> : <div className="desun-solutions__solution-stack">{showAll ? SOLUTIONS.map((solution) => <button key={solution.id} className="desun-solutions__result-row" type="button" onClick={() => nav.navigate({ name: "solution", id: solution.id })}><span className="desun-solutions__result-image"><Art variant={solution.art} ratio="4:3" /></span><span className="desun-solutions__result-copy"><b>{solution.category}</b><strong>{solution.title}</strong><small>{solution.short}</small></span><IconChevronRight size={18} /></button>) : shown.map((card) => <button key={card.title} className="desun-solutions__solution-card" type="button" onClick={() => nav.navigate({ name: "solution", id: card.id })}><img src={card.image} alt="" /><div className="desun-solutions__solution-copy"><h3>{card.title}</h3><p>{card.does}</p><span><b>For</b>{card.for}</span><small><b>You get</b>{card.get}</small></div><span className="desun-solutions__solution-arrow"><IconChevronRight size={20} /></span></button>)}</div>}
      </section>

      {!q && cat === "All" && <>
        <section className="desun-solutions__business"><div className="desun-solutions__section-head"><div><h2>Solutions for Your Business</h2><p>Find the right solution for your industry.</p></div><button type="button" onClick={() => toast("Industries")}>View all <IconChevronRight size={15} /></button></div><div className="desun-solutions__industry-row">{industries.map((industry) => <button key={industry.title} type="button" className="desun-solutions__industry" onClick={() => toast(industry.title)}><img src={industry.image} alt="" /><strong>{industry.title}</strong><span>{industry.sub}</span></button>)}</div></section>

        <section className="desun-solutions__approach"><div className="desun-solutions__section-head"><div><h2>Our Approach</h2><p>From Consultation to Clean Energy</p></div><button type="button" onClick={() => nav.navigate({ name: "services" })}>Learn more <IconChevronRight size={15} /></button></div><div className="desun-solutions__process">{[["1", "Consult", "Understand your needs"], ["2", "Design", "Create the best fit"], ["3", "Implement", "Professional installation"], ["4", "Support", "Ongoing maintenance"]].map(([number, title, body], index) => <div className="desun-solutions__process-step" key={title}><strong>{number}</strong><div><b>{title}</b><span>{body}</span></div>{index < 3 && <IconChevronRight size={15} />}</div>)}</div></section>

        <section className="desun-solutions__consultation"><img src="./assets/solution-engineering.png" alt="" /><div><span>READY TO START?</span><h2>Get a Free Consultation</h2><p>Let our experts help you find the right solution.</p></div><button type="button" onClick={() => nav.navigate({ name: "consultation" })}>Request Consultation <IconChevronRight size={17} /></button></section>
      </>}

      <div className="desun-solutions__sticky-actions"><button type="button" className="desun-solutions__whatsapp" onClick={() => toast("WhatsApp")}><ActionIcon type="whatsapp" /> WhatsApp</button><button type="button" className="desun-solutions__request" onClick={() => nav.navigate({ name: "consultation" })}><ActionIcon type="calendar" /> Request Consultation</button></div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Solution detail                                                   */
/* ---------------------------------------------------------------- */

export function SolutionDetailScreen({ id }: { id: string }) {
  const nav = useNav();
  const toast = useToast();
  const [loaded, setLoaded] = useState(false);
  const s = SOLUTIONS.find((x) => x.id === id);

  useEffect(() => {
    setLoaded(false);
    const t = setTimeout(() => setLoaded(true), 260);
    return () => clearTimeout(t);
  }, [id]);

  useEffect(() => {
    if (s) document.title = `${s.title} — DESUN Solar Power Egypt`;
  }, [s]);

  if (!s) {
    return (
      <SubScreen title="Solution">
        <EmptyState
          icon={<IconSearch size={22} />}
          title="Solution not found"
          sub="This solution is no longer available."
          actionLabel="Back to Solutions"
          onAction={() => nav.switchTab("solutions")}
        />
      </SubScreen>
    );
  }

  const related = PROJECTS.filter((p) => s.projectIds.includes(p.id));

  return (
    <div className="screen screen--sub screen-enter">
      {/* Hero */}
      <div className="detail-hero">
        <div style={{ display: "flex", alignItems: "center", padding: "10px 10px 6px" }}>
          <button className="backbtn" onClick={nav.back} aria-label="Back">
            <IconChevronRight size={22} style={{ transform: "rotate(180deg)" }} />
          </button>
          <div className="t-caption" style={{ fontWeight: 600 }}>Solution</div>
        </div>
        <Art variant={s.art} ratio="21:9" radius="0" />
      </div>

      {!loaded ? (
        <div style={{ padding: "20px 16px 0" }}>
          <div style={{ height: 20, width: 100 }} className="sk" />
          <div style={{ height: 12 }} />
          <div style={{ height: 26, width: "75%" }} className="sk" />
          <div style={{ height: 14 }} />
          <div style={{ height: 16, width: "92%" }} className="sk" />
          <div style={{ height: 8 }} />
          <div style={{ height: 16, width: "70%" }} className="sk" />
        </div>
      ) : (
        <>
          <div className="hpad" style={{ paddingTop: 18 }}>
            <span className="badge badge-dark">{s.category}</span>
            <h1 className="t-title mt-3">{s.title}</h1>
            <p className="t-body mt-2" style={{ fontWeight: 500, color: "var(--ink)" }}>{s.tagline}</p>
          </div>

          <Block title="Overview">
            <p className="t-body">{s.overview}</p>
          </Block>

          <Block title="Key Benefits">
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {s.benefits.map((b, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <span style={{ color: "var(--accent)", marginTop: 3, flex: "0 0 auto" }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                  </span>
                  <span className="t-small" style={{ color: "var(--ink)" }}>{b}</span>
                </div>
              ))}
            </div>
          </Block>

          <Block title="How It Works">
            <div className="timeline">
              {s.howItWorks.map((h, i) => (
                <div key={i} className="tl-item">
                  <div className="tl-year">Step {i + 1}</div>
                  <div className="tl-body" style={{ marginTop: 2 }}>{h}</div>
                </div>
              ))}
            </div>
          </Block>

          <Block title="Technical Highlights">
            <div className="spec-table">
              {s.highlights.map((r) => (
                <div key={r.k} className="spec-row">
                  <span className="k">{r.k}</span>
                  <span className="v">{r.v}</span>
                </div>
              ))}
            </div>
          </Block>

          <Block title="Applications">
            <div className="flex flex-wrap gap-2">
              {s.applications.map((a) => (
                <span key={a} className="badge badge-outline" style={{ height: 30, padding: "0 12px", fontSize: 12.5 }}>
                  {a}
                </span>
              ))}
            </div>
          </Block>

          <Block title="Why DESUN">
            <p className="t-body">
              Every DESUN system is engineered, documented and monitored by our own team — from the first
              site survey through commissioning and long-term operation & maintenance.
            </p>
          </Block>

          {related.length > 0 && (
            <Block title="Related Projects">
              <div style={{ display: "flex", gap: 12, overflowX: "auto", padding: "2px 2px 8px", margin: "0 -2px", scrollbarWidth: "none" }}>
                {related.map((p) => (
                  <button
                    key={p.id}
                    className="card"
                    onClick={() => nav.navigate({ name: "project", id: p.id })}
                    style={{ flex: "0 0 220px", overflow: "hidden", padding: 0, cursor: "pointer", textAlign: "start", background: "var(--surface)", fontFamily: "var(--font)" }}
                  >
                    <Art variant={p.art} ratio="16:9" />
                    <div style={{ padding: "11px 13px 12px" }}>
                      <div className="t-h3" style={{ fontSize: 13.5 }}>{p.name}</div>
                      <div className="t-caption mt-2 flex items-center gap-1">
                        <IconPin size={12} /> {p.location}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </Block>
          )}

          {/* CTA */}
          <div className="hpad mt-7">
            <button className="btn btn-primary" onClick={() => nav.navigate({ name: "consultation" })}>
              Request Consultation
            </button>
            <button
              className="btn btn-outline mt-2"
              onClick={() => {
                window.location.href = `mailto:desun.solar.eg@gmail.com?subject=${encodeURIComponent("Inquiry: " + s.title)}`;
                toast("Opening your mail app…");
              }}
            >
              <IconMail size={17} /> Contact DESUN
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="section">
      <SectionHead title={title} />
      {children}
    </section>
  );
}
