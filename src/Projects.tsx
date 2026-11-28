import { useEffect, useMemo, useState } from "react";
import { Art } from "./art";
import { PROJECTS, PROJECT_FILTERS } from "./data";
import { IconPin, IconSearch, IconX, IconArrowRight, IconAlert } from "./icons";
import { EmptyState, SectionHead, Sheet, SubScreen, useToast } from "./ui";
import { DesunLogo } from "./logo";
import { useNav } from "./nav";

/* ---------------------------------------------------------------- */
/* Projects list                                                     */
/* ---------------------------------------------------------------- */

export function ProjectsScreen() {
  const nav = useNav();
  const [filter, setFilter] = useState<string>("All");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    return PROJECTS.filter((p) => {
      const inF = filter === "All" || p.filterTags.includes(filter as never);
      const inQ =
        q.trim() === "" ||
        (p.name + " " + p.solution + " " + p.location)
          .toLowerCase()
          .includes(q.trim().toLowerCase());

      return inF && inQ;
    });
  }, [filter, q]);

  const featuredProjects = filtered;
  const featured = featuredProjects[0] ?? PROJECTS[0];
  const gridProjects = featuredProjects.slice(2);

  const clearFilters = () => {
    setFilter("All");
    setQ("");
  };

  return (
    <div className="screen desun-projects">

      {/* HEADER */}
      <header className="desun-projects__header">
        <DesunLogo size={29} />

        <div className="desun-projects__header-right">
          <span className="desun-projects__country">
            <IconPin size={12} />
            Egypt
          </span>
          <button
            className="desun-projects__notify"
            onClick={() => nav.navigate({ name: "notifications" })}
            aria-label="Notifications"
          >
            <span className="desun-projects__notify-icon">◯</span>
            <span className="desun-projects__notify-dot" />
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="desun-projects__hero">
        <div className="desun-projects__hero-image" />
        <div className="desun-projects__hero-overlay" />

        <div className="desun-projects__hero-content">
          <span className="desun-projects__eyebrow">OUR PROJECTS</span>
          <h1>
            REAL IMPACT
            <br />
            IN EGYPT
          </h1>
          <p>
            Delivered, commissioned, and still producing
            clean energy across Egypt.
          </p>

          <div className="desun-projects__hero-rule" />

          <div className="desun-projects__hero-stats">
            <div>
              <strong>25+</strong>
              <span>Projects</span>
            </div>
            <div>
              <strong>20+</strong>
              <span>Clients</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>Support</span>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH + FILTERS */}
      <section className="desun-projects__controls">
        <div className="desun-projects__search-row">
          <div className="desun-projects__search">
            <IconSearch size={18} />
            <input
              placeholder="Search projects by name, location or type..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search projects"
            />
            {q ? (
              <button
                className="desun-projects__clear"
                onClick={() => setQ("")}
                aria-label="Clear search"
              >
                <IconX size={15} />
              </button>
            ) : null}
          </div>

          <button
            className="desun-projects__filter-button"
            aria-label="Project filters"
            onClick={() => setFilter("All")}
          >
            ≡
          </button>
        </div>

        <div className="desun-projects__filters">
          {PROJECT_FILTERS.map((f) => (
            <button
              key={f}
              className={`desun-projects__filter${filter === f ? " active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </section>

      {/* EMPTY STATE */}
      {filtered.length === 0 ? (
        <section className="desun-projects__empty">
          <EmptyState
            icon={<IconSearch size={22} />}
            title="No projects match"
            sub="Try another filter or search term."
            actionLabel="Show all projects"
            onAction={clearFilters}
          />
        </section>
      ) : (
        <>
          {/* ACROSS EGYPT */}
          {!q && filter === "All" ? (
            <section className="desun-projects__impact">
              <div className="desun-projects__impact-copy">
                <span>ACROSS EGYPT</span>
                <h2>
                  Projects
                  <br />
                  That Power
                  <br />
                  Communities
                </h2>
                <p>
                  From hotels and factories to farms and solar
                  lighting, our projects span multiple sectors.
                </p>

                <div className="desun-projects__impact-metrics">
                  <div>
                    <strong>{PROJECTS.length}+</strong>
                    <span>References</span>
                  </div>
                  <div>
                    <strong>{new Set(PROJECTS.map((p) => p.sector)).size}</strong>
                    <span>Sectors</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const first = PROJECTS[0];
                    if (first) nav.navigate({ name: "project", id: first.id });
                  }}
                >
                  View Projects
                  <IconArrowRight size={14} />
                </button>
              </div>

              <div className="desun-projects__map-ref">
                <div className="desun-projects__map-ref-bg" />

                <div className="desun-projects__map-ref-art" aria-hidden="true">
                  <svg viewBox="0 0 320 280" role="presentation">
                    <path
                      className="map-ref-land"
                      d="M78 17
                         C99 14 122 17 144 24
                         C165 31 181 42 190 58
                         C199 74 201 89 195 101
                         C190 111 181 117 181 132
                         C181 149 191 162 189 177
                         C187 193 174 204 164 215
                         C152 229 143 247 132 264
                         C121 257 109 243 101 228
                         C94 214 93 199 95 185
                         C97 170 105 157 105 143
                         C105 128 97 117 88 106
                         C77 93 68 79 67 64
                         C66 47 69 33 78 17 Z"
                    />

                    <path
                      className="map-ref-nile"
                      d="M111 28
                         C106 48 109 67 114 84
                         C120 101 119 115 116 130
                         C112 146 111 160 114 177
                         C117 197 120 220 127 247"
                    />

                    <path
                      className="map-ref-delta"
                      d="M113 86 C96 75 82 65 69 52
                         M114 87 C133 76 151 65 170 50"
                    />

                    <path
                      className="map-ref-road"
                      d="M85 96 C111 108 137 117 164 134
                         M93 152 C112 158 141 171 171 189
                         M93 205 C113 211 132 222 151 236"
                    />

                    <path
                      className="map-ref-road"
                      d="M137 31 C143 58 148 82 146 105
                         M151 117 C150 142 145 168 140 194"
                    />

                    <g className="map-ref-pins">
                      <circle cx="119" cy="48" r="7" />
                      <circle cx="124" cy="75" r="7" />
                      <circle cx="117" cy="105" r="7" />
                      <circle cx="123" cy="133" r="7" />
                      <circle cx="118" cy="164" r="7" />
                      <circle cx="126" cy="195" r="7" />
                    </g>
                  </svg>
                  <span className="map-ref-label">Egypt</span>
                </div>

                <div className="desun-projects__map-ref-stats">
                  <div className="map-ref-stat">
                    <span className="map-ref-stat-icon">⌖</span>
                    <div>
                      <strong>{new Set(PROJECTS.map((p) => p.location)).size}</strong>
                      <span>Locations</span>
                    </div>
                  </div>

                  <div className="map-ref-stat">
                    <span className="map-ref-stat-icon">▥</span>
                    <div>
                      <strong>{PROJECTS.length}+</strong>
                      <span>Projects</span>
                    </div>
                  </div>

                  <div className="map-ref-stat">
                    <span className="map-ref-stat-icon">◉</span>
                    <div>
                      <strong>{new Set(PROJECTS.map((p) => p.sector)).size}</strong>
                      <span>Sectors</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* FEATURED PROJECT GRID */}
          <section className="desun-projects__section">
            <div className="desun-projects__section-head">
              <div>
                <span>FEATURED PROJECTS</span>
                <h2>Delivered work</h2>
              </div>

              <button onClick={clearFilters}>
                View all <IconArrowRight size={14} />
              </button>
            </div>

            <div className="desun-projects__featured-grid">
              {featuredProjects.slice(0, 2).map((p) => (
                <button
                  key={p.id}
                  className="desun-projects__project-tile desun-projects__project-tile--large"
                  onClick={() => nav.navigate({ name: "project", id: p.id })}
                >
                  <div className="desun-projects__tile-image">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        loading="lazy"
                      />
                    ) : (
                      <Art variant={p.art} ratio="4:3" />
                    )}
                  </div>
                  <div className="desun-projects__tile-overlay" />
                  <div className="desun-projects__tile-content">
                    <div className="desun-projects__tile-tags">
                      <span>{p.solutionShort}</span>
                      <span>{p.sector}</span>
                    </div>
                    <h3>{p.name}</h3>
                    <div className="desun-projects__tile-location">
                      <IconPin size={11} />
                      {p.location}
                    </div>
                  </div>
                  <span className="desun-projects__tile-arrow">
                    <IconArrowRight size={15} />
                  </span>
                </button>
              ))}
            </div>

            {gridProjects.length > 0 ? (
              <div className="desun-projects__small-grid">
                {gridProjects.map((p) => (
                  <button
                    key={p.id}
                    className="desun-projects__project-tile"
                    onClick={() => nav.navigate({ name: "project", id: p.id })}
                  >
                    <div className="desun-projects__tile-image">
                      {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        loading="lazy"
                      />
                    ) : (
                      <Art variant={p.art} ratio="4:3" />
                    )}
                    </div>
                    <div className="desun-projects__tile-overlay" />
                    <div className="desun-projects__tile-content">
                      <div className="desun-projects__tile-tags">
                        <span>{p.solutionShort}</span>
                      </div>
                      <h3>{p.name}</h3>
                      <div className="desun-projects__tile-location">
                        <IconPin size={10} />
                        {p.location}
                      </div>
                    </div>
                    <span className="desun-projects__tile-arrow">
                      <IconArrowRight size={14} />
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          {/* FEATURED CASE STUDY */}
          {!q && filter === "All" ? (
            <section className="desun-projects__case">
              <div className="desun-projects__case-image" />

              <div className="desun-projects__case-content">
                <span>FEATURED CASE STUDY</span>
                <h2>DESUN Factory</h2>
                <p>
                  A project reference from DESUN's delivered work,
                  engineered around reliable operation.
                </p>

                <button
                  onClick={() => {
                    const factory = PROJECTS.find((p) =>
                      p.name.toLowerCase().includes("desun factory")
                    );
                    if (factory) {
                      nav.navigate({ name: "project", id: factory.id });
                    }
                  }}
                >
                  Read Case Study
                  <IconArrowRight size={14} />
                </button>
              </div>
            </section>
          ) : null}

          {/* TRUSTED REFERENCES */}
          {!q && filter === "All" ? (
            <section className="desun-projects__trusted">
              <div className="desun-projects__section-head">
                <div>
                  <span>PROJECT REFERENCES</span>
                  <h2>Trusted organizations</h2>
                </div>
                <button onClick={clearFilters}>
                  View all <IconArrowRight size={14} />
                </button>
              </div>

              <div className="desun-projects__trusted-row">
                {PROJECTS.slice(0, 5).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => nav.navigate({ name: "project", id: p.id })}
                    className="desun-projects__trusted-item"
                  >
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {/* CTA */}
          <section className="desun-projects__cta">
            <div className="desun-projects__cta-icon">⌘</div>
            <div>
              <span>HAVE A SIMILAR PROJECT IN MIND?</span>
              <h2>Let's build it together</h2>
              <p>
                Tell us about your project and our team will help
                you explore the right solar solution.
              </p>
            </div>
            <button
              onClick={() => nav.navigate({ name: "consultation" })}
            >
              Discuss Your Project
              <IconArrowRight size={16} />
            </button>
          </section>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Project detail                                                    */
/* ---------------------------------------------------------------- */

export function ProjectDetailScreen({ id }: { id: string }) {
  const nav = useNav();
  const p = PROJECTS.find((x) => x.id === id);
  const [galleryOpen, setGalleryOpen] = useState<string | null>(null);

  useEffect(() => {
    if (p) document.title = `${p.name} — DESUN Solar Power Egypt`;
  }, [p]);

  if (!p) {
    return (
      <SubScreen title="Project">
        <EmptyState
          icon={<IconAlert size={22} />}
          title="Project not found"
          sub="This project reference is not available."
          actionLabel="Back to Projects"
          onAction={() => nav.switchTab("projects")}
        />
      </SubScreen>
    );
  }

  const gallery: { label: string; variant: Parameters<typeof Art>[0]["variant"] }[] = [
    { label: "Site view", variant: p.art },
    { label: "System detail", variant: p.filterTags.includes("Solar Lighting") ? "split" : "ongrid" },
    { label: "Installation context", variant: "monitoring" },
  ];

  return (
    <div className="screen screen--sub screen-enter">
      <div className="detail-hero">
        <div style={{ display: "flex", alignItems: "center", padding: "10px 10px 6px" }}>
          <button className="backbtn" onClick={nav.back} aria-label="Back">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="m14.5 5.5-6.5 6.5 6.5 6.5" /></svg>
          </button>
          <div className="t-caption" style={{ fontWeight: 600 }}>Project</div>
        </div>
        {p.image ? (
          <img
            src={p.image}
            alt={p.name}
            style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }}
          />
        ) : (
          <Art variant={p.art} ratio="16:9" radius="0" />
        )}
      </div>

      <div className="hpad" style={{ paddingTop: 18 }}>
        <div className="flex gap-2 items-center">
          <span className="badge badge-dark">{p.solutionShort}</span>
          <span className="badge badge-gray">{p.sector}</span>
        </div>
        <h1 className="t-title mt-3">{p.name}</h1>
        <div className="flex items-center gap-1 mt-2 t-body" style={{ color: "var(--ink-2)" }}>
          <IconPin size={15} /> {p.location}
        </div>
      </div>

      <Block title="Project Overview">
        <p className="t-body">{p.overview}</p>
      </Block>

      <Block title="Challenge">
        <p className="t-body">{p.challenge}</p>
      </Block>

      <Block title="DESUN Solution">
        <p className="t-body">{p.desunSolution}</p>
      </Block>

      <Block title="System Details">
        <div className="spec-table">
          {p.details.map((r) => (
            <div key={r.k} className="spec-row">
              <span className="k">{r.k}</span>
              <span className="v">{r.v}</span>
            </div>
          ))}
        </div>
        <p className="t-caption mt-2">
          Detailed engineering figures are shared under NDA during the consultation process.
        </p>
      </Block>

      <Block title="Results / Benefits">
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {p.results.map((r, i) => (
            <div key={i} className="flex gap-2 items-start">
              <span style={{ color: "var(--accent)", marginTop: 3, flex: "0 0 auto" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              </span>
              <span className="t-small" style={{ color: "var(--ink)" }}>{r}</span>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Project Gallery">
        <div style={{ display: "flex", gap: 10, overflowX: "auto", padding: "2px 2px 8px", margin: "0 -2px", scrollbarWidth: "none" }}>
          {gallery.map((g) => (
            <button
              key={g.label}
              onClick={() => setGalleryOpen(g.label)}
              style={{ flex: "0 0 180px", border: "none", padding: 0, cursor: "pointer", background: "none", textAlign: "start", fontFamily: "var(--font)" }}
            >
              {g.label === "Site view" && p.image ? (
                <img
                  src={p.image}
                  alt={p.name}
                  style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block", borderRadius: 12 }}
                />
              ) : (
                <Art variant={g.variant} ratio="4:3" />
              )}
              <div className="t-caption mt-2" style={{ paddingLeft: 2 }}>{g.label}</div>
            </button>
          ))}
        </div>
      </Block>

      <div className="hpad mt-7">
        <button className="btn btn-primary" onClick={() => nav.navigate({ name: "consultation" })}>
          Discuss Your Project
        </button>
      </div>

      <Sheet open={galleryOpen !== null} onClose={() => setGalleryOpen(null)} title={galleryOpen ?? "Gallery"} sub="Project imagery — representative system views">
        {galleryOpen === "Site view" && p.image ? (
          <img
            src={p.image}
            alt={p.name}
            style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block", borderRadius: 12 }}
          />
        ) : (
          <Art variant={gallery.find((g) => g.label === galleryOpen)?.variant ?? p.art} ratio="4:3" />
        )}
        <p className="t-caption mt-3">
          Photography and detailed site records are available to prospective clients on request.
        </p>
        <button className="btn btn-outline mt-4" onClick={() => setGalleryOpen(null)}>Close</button>
      </Sheet>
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
