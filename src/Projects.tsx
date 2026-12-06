import { useEffect, useRef, useState } from "react";
import { Art } from "./art";
import { NOTIFICATIONS, PROJECTS, PROJECT_FILTERS } from "./data";
import { useI18n } from "./i18n";
import { IconPin, IconSearch, IconX, IconArrowRight, IconAlert, IconBell, IconCheck, IconChevronRight } from "./icons";
import { EmptyState, SectionHead, Sheet, SubScreen } from "./ui";
import { DesunLogo } from "./logo";
import { useNav } from "./nav";
import "./home.css";

export function ProjectsScreen() {
  const nav = useNav();
  const { t, lang } = useI18n();
  const [filter, setFilter] = useState<string>("All");
  const [q, setQ] = useState("");
  const listRef = useRef<HTMLElement>(null);
  const query = q.trim().toLocaleLowerCase(lang);
  const filtered = PROJECTS.filter(p => {
    if (filter !== "All" && !p.filterTags.some(f => f === filter)) return false;
    return [p.name, p.solution, p.location, ...p.filterTags].some(label =>
      [label, t(label)].some(value => value.toLocaleLowerCase(lang).includes(query)));
  });
  const reset = () => {setFilter("All"); setQ("");};
  const unfiltered = !query && filter === "All";
  useEffect(() => { document.title = t("Projects") + " — " + t("DESUN Solar Power Egypt"); }, [t]);
  return <div className="screen pf-screen">
    <header className="pf-head"><DesunLogo size={28}/><div className="pf-head-actions"><span className="pf-country"><IconPin size={14}/>{t("Egypt")}</span><button className="pf-icon" onClick={() => nav.navigate({name:"notifications"})} aria-label={t("Notifications")}><IconBell size={19}/>{NOTIFICATIONS.some(n=>n.unread) && <i/>}</button></div></header>
    <section className="pf-hero pf-project-hero"><img className="pf-hero-photo" src="/photos/desun-recent-project.webp" alt={t("DESUN solar project installation")} fetchPriority="high"/><div className="pf-hero-copy"><p className="pf-kicker">{t("Our projects")}</p><h1>{t("Real impact in Egypt")}</h1><p>{t("Delivered, commissioned, and still producing clean energy across Egypt.")}</p><div className="pf-metrics">{[["25+", "Projects"], ["20+", "Clients"], ["24/7", "Support"]].map(([n,s]) => <div key={s}><strong><bdi>{n}</bdi></strong><span>{t(s)}</span></div>)}</div></div></section>
    <section className="pf-section pf-search-section"><label className="pf-search"><IconSearch size={19}/><input placeholder={t("Search projects by name, location or type")} aria-label={t("Search projects")} value={q} onChange={e=>setQ(e.target.value)}/>{q && <button aria-label={t("Clear search")} onClick={()=>setQ("")}><IconX size={15}/></button>}</label><div className="pf-filters" role="group" aria-label={t("Project filters")}>{PROJECT_FILTERS.map(f=><button key={f} aria-pressed={filter === f} onClick={()=>setFilter(f)}>{t(f)}</button>)}</div></section>

    {unfiltered && <section className="pf-section pf-across"><div><p className="pf-kicker">{t("Across Egypt")}</p><h2>{t("Projects that power communities")}</h2><p>{t("From hotels and factories to farms and solar lighting, our projects span multiple sectors.")}</p><button className="pf-link" onClick={()=>listRef.current?.scrollIntoView({block:"start"})}>{t("View projects")} <IconArrowRight size={15}/></button></div><div className="pf-metrics"><div><strong>{PROJECTS.length}</strong><span>{t("Project references")}</span></div><div><strong>{new Set(PROJECTS.map(p=>p.sector)).size}</strong><span>{t("Sectors")}</span></div></div></section>}

    <section ref={listRef} className="pf-section pf-results"><div className="pf-section-head"><h2>{unfiltered ? t("Delivered work") : t("Projects ({count})",{count:filtered.length})}</h2>{!unfiltered && <button className="pf-link" onClick={reset}>{t("Clear filters")}</button>}</div>
      {filtered.length === 0 ? <EmptyState icon={<IconSearch size={22}/>} title={t("No projects match")} sub={t("Try another filter or search term.")} actionLabel={t("Show all projects")} onAction={reset}/> :
        <div className="pf-project-grid">{filtered.map(p=><button key={p.id} className="pf-project-card" onClick={()=>nav.navigate({name:"project",id:p.id})}>{p.image ? <img src={p.image} alt="" loading="lazy"/> : <Art variant={p.art}/>}<div><small>{t(p.solutionShort)} · {t(p.sector)}</small><h3>{t(p.name)}</h3><p><IconPin size={13}/>{t(p.location)}</p></div><IconArrowRight size={16}/></button>)}</div>}
    </section>

    {unfiltered && <>
      <section className="pf-section pf-factory"><img src="/photos/Desun-Factory-project.webp" alt={t("Solar installation at the DESUN factory")} loading="lazy"/><div><p className="pf-kicker">{t("Featured case study")}</p><h2>{t("Desun Factory")}</h2><p>{t("A project reference from DESUN's delivered work, engineered around reliable operation.")}</p><button className="pf-link" onClick={()=>nav.navigate({name:"project",id:"desun-factory"})}>{t("Read case study")} <IconArrowRight size={15}/></button></div></section>
      <section className="pf-section"><div className="pf-section-head"><h2>{t("Trusted organizations")}</h2></div><div className="pf-reference-list">{PROJECTS.map(p=><button key={p.id} onClick={()=>nav.navigate({name:"project",id:p.id})}>{t(p.name)} <IconChevronRight size={13}/></button>)}</div></section>
    </>}
    {filtered.length > 0 && <section className="pf-callout"><div><h2>{t("Let’s build it together")}</h2><p>{t("Tell us about your project and our team will help you explore the right solar solution.")}</p></div><button className="pf-primary" onClick={()=>nav.navigate({name:"consultation"})}>{t("Discuss your project")} <IconArrowRight size={16}/></button></section>}
  </div>;
}

export function ProjectDetailScreen({ id }: { id: string }) {
  const nav = useNav();
  const { t } = useI18n();
  const p = PROJECTS.find(x => x.id === id);
  const [galleryOpen, setGalleryOpen] = useState<string | null>(null);
  useEffect(() => { if(p) document.title = t(p.name) + " — " + t("DESUN Solar Power Egypt"); }, [p,t]);
  if (!p) return <SubScreen title={t("Project")}><EmptyState icon={<IconAlert size={22}/>} title={t("Project not found")} sub={t("This project reference is not available.")} actionLabel={t("Back to projects")} onAction={() => nav.switchTab("projects")}/></SubScreen>;
  const gallery: { label: string; variant: Parameters<typeof Art>[0]["variant"] }[] = [
    {label:"Site view", variant:p.art}, {label:"System detail", variant:p.filterTags.includes("Solar Lighting") ? "streetlight" : "ongrid"}, {label:"Installation context",variant:"monitoring"},
  ];
  return <div className="screen screen--sub pf-screen pf-detail">
    <header className="pf-head"><div className="pf-head-actions"><button className="pf-icon pf-back" onClick={nav.back} aria-label={t("Back")}><IconChevronRight size={20}/></button><strong>{t("Project")}</strong></div></header>
    <div className="pf-detail-intro">{p.image ? <img src={p.image} alt={t(p.name)}/> : <Art variant={p.art} ratio="16:9"/>}<div><span className="pf-kicker">{t(p.solutionShort)} · {t(p.sector)}</span><h1>{t(p.name)}</h1><p><IconPin size={15}/> {t(p.location)}</p></div></div>
    <div className="pf-reading">
      {([["Project overview", p.overview],["Challenge",p.challenge],["DESUN solution",p.desunSolution]]).map(([title,body])=><Block key={title} title={t(title)}><p>{t(body)}</p></Block>)}
      <Block title={t("System details")}><dl className="pf-specs">{p.details.map(r=><div key={r.k}><dt>{t(r.k)}</dt><dd>{t(r.v)}</dd></div>)}</dl><p className="pf-footnote">{t("Detailed engineering figures are shared under NDA during the consultation process.")}</p></Block>
      <Block title={t("Results and benefits")}><ul className="pf-benefits">{p.results.map(r=><li key={r}><IconCheck size={17}/>{t(r)}</li>)}</ul></Block>
      <Block title={t("Project gallery")}><div className="pf-related pf-gallery">{gallery.map(g=><button key={g.label} onClick={()=>setGalleryOpen(g.label)}>{g.label === "Site view" && p.image ? <img src={p.image} alt="" loading="lazy"/> : <Art variant={g.variant}/>}<strong>{t(g.label)}</strong></button>)}</div></Block>
      <button className="pf-primary" onClick={()=>nav.navigate({name:"consultation"})}>{t("Discuss your project")} <IconArrowRight size={16}/></button>
    </div>
    <Sheet open={galleryOpen !== null} onClose={()=>setGalleryOpen(null)} title={t(galleryOpen ?? "Gallery")} sub={t("Project imagery — representative system views")}>
      {galleryOpen === "Site view" && p.image ? <img className="pf-gallery-image" src={p.image} alt={t(p.name)}/> : <Art variant={gallery.find(g=>g.label===galleryOpen)?.variant ?? p.art} ratio="4:3"/>}
      <p className="t-caption mt-3">{t("Photography and detailed site records are available to prospective clients on request.")}</p><button className="btn btn-outline mt-4" onClick={()=>setGalleryOpen(null)}>{t("Close")}</button>
    </Sheet>
  </div>;
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="pf-block"><SectionHead title={title}/>{children}</section>;
}
