import { useEffect, useRef, useState } from "react";
import { Art } from "./art";
import { PROJECTS, SOLUTIONS, SOLUTION_CATEGORIES } from "./data";
import { useI18n } from "./i18n";
import { IconArrowRight, IconCheck, IconChevronRight, IconPin, IconSearch, IconX, IconMail } from "./icons";
import { SubScreen, EmptyState, useToast, SectionHead } from "./ui";
import { useNav } from "./nav";
import "./home.css";

const solutionCards = [
  { category: "Solar Systems", image: "/photos/solutions-hero.webp", id: "on-grid", does: "Generate clean electricity", for: "Homes / Hotels / Factories", get: "Design / Installation / Monitoring / O&M" },
  { category: "Energy Storage", image: "/photos/solution-storage.webp", id: "energy-storage", does: "Store energy for independence", for: "Homes / Commercial / Industry", get: "Integration / Installation / Monitoring" },
  { category: "Solar Lighting", image: "/photos/solution-lighting.webp", id: "streetlight-integrated", does: "Light safer, greener communities", for: "Streets / Parks / Developments", get: "Design / Supply / Installation / Maintenance" },
  { category: "Engineering Services", image: "/photos/solution-engineering.webp", id: "consultation", does: "Turn concepts into reliable systems", for: "New builds / Existing facilities", get: "Feasibility / Design / Procurement / O&M" },
] as const;

const industries = [
  { title: "Residential", sub: "Solar for homes", image: "/photos/desun-solar-savings.webp", ids: ["on-grid", "energy-storage", "off-grid"] },
  { title: "Commercial", sub: "Hotels / Offices / Retail", image: "/photos/desun-plaza-al-salam.webp", ids: ["on-grid", "streetlight-split", "energy-storage"] },
  { title: "Industrial", sub: "Factories / Plants", image: "/photos/Desun-Factory-project.webp", ids: ["on-grid", "off-grid", "monitoring", "o-m"] },
  { title: "Government", sub: "Public infrastructure", image: "/photos/solution-lighting.webp", ids: ["streetlight-integrated", "streetlight-split", "consultation"] },
  { title: "Agriculture", sub: "Farms / Irrigation", image: "/photos/Minya-solar-farm-project.webp", ids: ["on-grid", "off-grid", "monitoring"] },
];

const approach = [
  ["Consult", "Understand your needs"], ["Design", "Create the best fit"],
  ["Implement", "Professional installation"], ["Support", "Ongoing maintenance"],
];

export function SolutionsScreen() {
  const nav = useNav();
  const { t, lang } = useI18n();
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");
  const [showAll, setShowAll] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const query = q.trim().toLocaleLowerCase(lang);
  const expanded = showAll || Boolean(query) || cat !== "All";
  const localizedMatch = (text: string) => [text, t(text)].some(value => value.toLocaleLowerCase(lang).includes(query));
  const shown = SOLUTIONS.filter(s => {
    if (cat !== "All" && s.category !== cat) return false;
    if (!query) return true;
    const card = solutionCards.find(c => c.category === s.category);
    const labels = [s.title, s.short, s.category, ...s.applications, ...(card ? [card.for, card.get, card.does] : [])];
    return labels.some(localizedMatch) || industries.some(i => i.ids.includes(s.id) && [i.title, i.sub].some(localizedMatch));
  });
  const reset = () => { setCat("All"); setQ(""); setShowAll(false); };
  const focusSearch = () => { input.current?.focus(); input.current?.scrollIntoView({block:"center"}); };
  useEffect(() => { document.title = t("Solar solutions") + " — " + t("DESUN Solar Power Egypt"); }, [t]);

  return (
    <div className="screen pf-screen">
      <header className="pf-head">
        <div className="pf-head-actions"><button className="pf-icon pf-back" type="button" aria-label={t("Back to home")} onClick={() => nav.switchTab("home")}><IconChevronRight size={20}/></button><strong className="pf-head-title">{t("Solar solutions")}</strong></div>
        <span className="pf-country"><IconPin size={14}/>{t("Egypt")}</span>
      </header>
      <section className="pf-hero pf-sol-hero">
        <img className="pf-hero-photo" src="/photos/solutions-hero.webp" alt={t("Solar panels in a DESUN installation")} fetchPriority="high"/>
        <div className="pf-hero-copy"><p className="pf-kicker">{t("Solar solutions")}</p><h1>{t("Built for a brighter Egypt")}</h1><p>{t("Complete solar and energy solutions for homes, businesses and industries across Egypt.")}</p><button className="pf-primary" onClick={focusSearch}>{t("Find your solution")} <IconArrowRight size={17}/></button></div>
      </section>

      <section className="pf-section pf-search-section">
        <label className="pf-search"><IconSearch size={19}/><input ref={input} placeholder={t("Search solutions or industries")} aria-label={t("Search solutions or industries")} value={q} onChange={e => setQ(e.target.value)}/>{q && <button type="button" onClick={() => {setQ(""); input.current?.focus();}} aria-label={t("Clear search")}><IconX size={15}/></button>}</label>
        <div className="pf-filters" role="group" aria-label={t("Solution categories")}>{SOLUTION_CATEGORIES.map(item => <button key={item} type="button" aria-pressed={cat === item} onClick={() => { setCat(item); setShowAll(false); }}>{t(item)}</button>)}</div>
      </section>

      <section className="pf-section pf-results">
        <div className="pf-section-head"><h2>{expanded ? t("Solutions ({count})", { count: shown.length }) : t("Our solutions")}</h2><button className="pf-link" onClick={() => { reset(); setShowAll(!expanded); }}>{t(expanded ? "Back" : "View all")} <IconArrowRight size={15}/></button></div>
        {expanded ? shown.length === 0 ? <EmptyState icon={<IconSearch size={22}/>} title={t("No solutions found")} sub={t("Try another keyword or category.")} actionLabel={t("Clear filters")} onAction={reset}/> :
          <div className="pf-solution-list">{shown.map(s => <button className="pf-result" key={s.id} onClick={() => nav.navigate({name:"solution",id:s.id})}><Art variant={s.art} ratio="4:3"/><div><small>{t(s.category)}</small><strong>{t(s.title)}</strong><p>{t(s.short)}</p></div><IconChevronRight size={18}/></button>)}</div> :
          <div className="pf-card-grid">{solutionCards.map(card => <button key={card.id} className="pf-sol-card" onClick={() => nav.navigate({name:"solution", id:card.id})}><img src={card.image} alt="" loading="lazy"/><div><h3>{t(card.category)}</h3><p>{t(card.does)}</p><dl><dt>{t("For")}</dt><dd>{t(card.for)}</dd><dt>{t("You get")}</dt><dd>{t(card.get)}</dd></dl></div><IconArrowRight size={17}/></button>)}</div>}
      </section>

      {!expanded && <>
        <section className="pf-section"><div className="pf-section-head"><div><h2>{t("Solutions for your business")}</h2><p>{t("Find the right solution for your industry.")}</p></div></div>
          <div className="pf-industries">{industries.map(industry => <button key={industry.title} onClick={() => {setQ(t(industry.title)); focusSearch();}}><img src={industry.image} alt="" loading="lazy"/><strong>{t(industry.title)}</strong><small>{t(industry.sub)}</small></button>)}</div>
        </section>

        <section className="pf-section"><div className="pf-section-head"><div><h2>{t("Our approach")}</h2><p>{t("From consultation to clean energy")}</p></div><button className="pf-link" onClick={() => nav.navigate({name:"services"})}>{t("Learn more")} <IconArrowRight size={15}/></button></div>
          <ol className="pf-process">{approach.map(([title, body]) => <li key={title}><strong>{t(title)}</strong><p>{t(body)}</p></li>)}</ol>
        </section>
        <section className="pf-callout"><div><h2>{t("Get a free consultation")}</h2><p>{t("Let our experts help you find the right solution.")}</p></div><button className="pf-primary" onClick={() => nav.navigate({name:"consultation"})}>{t("Request consultation")} <IconArrowRight size={17}/></button></section>
      </>}
    </div>
  );
}

export function SolutionDetailScreen({ id }: { id: string }) {
  const nav = useNav();
  const toast = useToast();
  const { t } = useI18n();
  const s = SOLUTIONS.find(s => s.id === id);
  useEffect(() => { if(s) document.title = t(s.title) + " — " + t("DESUN Solar Power Egypt"); }, [s,t]);
  if (!s) return <SubScreen title={t("Solution")}><EmptyState icon={<IconSearch size={22}/>} title={t("Solution not found")} sub={t("This solution is no longer available.")} actionLabel={t("Back to solutions")} onAction={() => nav.switchTab("solutions")}/></SubScreen>;

  const related = PROJECTS.filter(p => s.projectIds.includes(p.id));
  return <div className="screen screen--sub pf-screen pf-detail">
    <header className="pf-head"><div className="pf-head-actions"><button className="pf-icon pf-back" onClick={nav.back} aria-label={t("Back")}><IconChevronRight size={20}/></button><strong>{t("Solution")}</strong></div></header>
    <div className="pf-detail-intro"><Art variant={s.art} ratio="16:9"/><div><span className="pf-kicker">{t(s.category)}</span><h1>{t(s.title)}</h1><p>{t(s.tagline)}</p></div></div>
    <div className="pf-reading">
      <Block title={t("Overview")}><p>{t(s.overview)}</p></Block>
      <Block title={t("Key benefits")}><ul className="pf-benefits">{s.benefits.map(b => <li key={b}><IconCheck size={17}/>{t(b)}</li>)}</ul></Block>
      <Block title={t("How it works")}><ol className="pf-steps">{s.howItWorks.map(h => <li key={h}>{t(h)}</li>)}</ol></Block>
      <Block title={t("Technical highlights")}><dl className="pf-specs">{s.highlights.map(r => <div key={r.k}><dt>{t(r.k)}</dt><dd>{t(r.v)}</dd></div>)}</dl></Block>
      <Block title={t("Applications")}><div className="pf-badges">{s.applications.map(a => <span key={a}>{t(a)}</span>)}</div></Block>
      <Block title={t("Why DESUN?")}><p>{t("Every DESUN system is engineered, documented and monitored by our own team — from the first site survey through commissioning and long-term operation & maintenance.")}</p></Block>
      {related.length > 0 && <Block title={t("Related projects")}><div className="pf-related">{related.map(p => <button key={p.id} onClick={() => nav.navigate({name:"project",id:p.id})}>{p.image ? <img src={p.image} alt="" loading="lazy"/> : <Art variant={p.art}/>}<strong>{t(p.name)}</strong><small><IconPin size={13}/>{t(p.location)}</small></button>)}</div></Block>}
      <div className="pf-actions"><button className="pf-primary" onClick={() => nav.navigate({name:"consultation"})}>{t("Request consultation")}</button><button className="pf-secondary" onClick={() => {window.location.href = "mailto:desun.solar.eg@gmail.com?subject=" + encodeURIComponent(t("Inquiry about {solution}", {solution:t(s.title)})); toast(t("Opening your mail app…"));}}><IconMail size={16}/>{t("Contact DESUN")}</button></div>
    </div>
  </div>;
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="pf-block"><SectionHead title={title}/>{children}</section>;
}
