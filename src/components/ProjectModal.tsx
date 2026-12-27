import { useEffect, useRef, useState } from "react";
import type { Project, ProjectGrowth, ProjectLogo, ProjectSlide } from "@/data/projects";
import GrowthChart, { type GrowthPoint } from "@/components/GrowthChart";

type Props = {
  project: Project | null;
  onClose: () => void;
  onNext: () => void;
  nextTitle: string;
};

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();

/* Floating project window. Uses the native <dialog> element, which keeps keyboard
   focus inside the window, makes the page behind it inert and closes on Escape. */
export default function ProjectModal({ project, onClose, onNext, nextTitle }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef  = useRef<HTMLDivElement>(null);
  const isOpen = project !== null;

  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (isOpen && !d.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      d.showModal();
      d.scrollTop = 0; // browsers without overflow: clip scroll to the focused button mid-animation
    }
    if (!isOpen && d.open) {
      d.close();
      openerRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  /* Stop the page behind from scrolling while the window is open */
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  /* Start each project at the top */
  useEffect(() => { panelRef.current?.scrollTo({ top: 0 }); }, [project]);

  return (
    <dialog
      ref={dialogRef}
      className="project-modal"
      aria-labelledby="pm-title"
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      {project && (
        <div className="pm-shell" key={project.title}>
          <button type="button" className="pm-close" aria-label="Close project" onClick={onClose} autoFocus>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>

          <div className="pm-panel" ref={panelRef}>
            {/* ── Header ── */}
            <header className="pm-hero">
              {project.cover === "logo" && project.logo
                ? <div className="cover-logo cover-logo-hero" aria-hidden="true"><img src={project.logo} alt="" /></div>
                : <img src={project.img} alt="" className="pm-hero-img" />}
              <div className="pm-hero-shade" />
              <div className="pm-hero-text">
                <div className={project.logo ? "pm-logo pm-logo-img" : "pm-logo"}>
                  {project.logo
                    ? <img src={project.logo} alt={`${project.title} logo`} />
                    : <span aria-hidden="true">{initials(project.title)}</span>}
                </div>
                <div>
                  <p className="pm-eyebrow">{project.category}</p>
                  <h2 id="pm-title" className="pm-title">{project.title}</h2>
                  <p className="pm-tagline">{project.tagline}</p>
                </div>
              </div>
            </header>

            <div className="pm-body">
              {/* ── Stats / followers ── */}
              {project.stats && project.stats.length > 0 && (
                <dl className="pm-stats">
                  {project.stats.map(s => (
                    <div key={s.label} className="pm-stat">
                      <dt>{s.label}</dt>
                      <dd>{s.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {/* ── Growth charts ── */}
              {project.growth && project.growth.months.length > 0 && (
                <GrowthSection growth={project.growth} />
              )}

              {/* ── About ── */}
              <section className="pm-section pm-about">
                <div>
                  <h3 className="pm-h3">About the brand</h3>
                  <p className="pm-desc">{project.description}</p>
                </div>
                <dl className="pm-meta">
                  {project.industry && <div><dt>Industry</dt><dd>{project.industry}</dd></div>}
                  {project.location && <div><dt>Location</dt><dd>{project.location}</dd></div>}
                  {project.year     && <div><dt>Year</dt><dd>{project.year}</dd></div>}
                  <div>
                    <dt>What we did</dt>
                    <dd className="pm-tags">{project.services.map(s => <span key={s}>{s}</span>)}</dd>
                  </div>
                </dl>
              </section>

              {/* ── Strategy highlights ── */}
              {project.highlights && project.highlights.length > 0 && (
                <section className="pm-section">
                  <h3 className="pm-h3">The strategy</h3>
                  <div className="pm-highlights">
                    {project.highlights.map(h => (
                      <div key={h.title} className="pm-card">
                        <h4>{h.title}</h4>
                        <p>{h.text}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* ── Logo system ── */}
              {project.logos && project.logos.length > 0 && (
                <section className="pm-section">
                  <h3 className="pm-h3">Logo system</h3>
                  <div className="pm-logos">
                    {project.logos.map(l => <LogoTile key={l.label} logo={l} brand={project.title} />)}
                  </div>
                </section>
              )}

              {/* ── Carousel ── */}
              {project.gallery && project.gallery.length > 0 && (
                <Carousel slides={project.gallery} brand={project.title} />
              )}

              {/* ── Footer ── */}
              <footer className="pm-footer">
                {project.link
                  ? <a href={project.link.href} target="_blank" rel="noopener noreferrer" className="pm-visit">{project.link.label} ↗</a>
                  : <span />}
                <button type="button" className="pm-next" onClick={onNext}>
                  <span className="pm-next-label">Next project</span>
                  <span className="pm-next-title">{nextTitle} →</span>
                </button>
              </footer>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

const monthDate = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1);
};
const monthShort = (ym: string) => monthDate(ym).toLocaleString("en-US", { month: "short" });
const monthLong  = (ym: string) => monthDate(ym).toLocaleString("en-US", { month: "long", year: "numeric" });

/* Followers and views have very different scales, so each gets its own chart
   (never one chart with two y-axes). */
function GrowthSection({ growth }: { growth: ProjectGrowth }) {
  const { months, color, sample } = growth;
  const toPoints = (key: "followers" | "views"): GrowthPoint[] =>
    months.map(m => ({ label: monthShort(m.month), full: monthLong(m.month), value: m[key] }));
  const first = months[0].month;
  const last  = months[months.length - 1].month;
  const range = first === last ? monthLong(first) : `${monthShort(first)} – ${monthLong(last)}`;

  return (
    <section className="pm-section">
      <div className="pm-growth-head">
        <h3 className="pm-h3" style={{ margin: 0 }}>Growth · {range}</h3>
        {sample && <span className="pm-sample">Sample numbers</span>}
      </div>
      <div className="pm-growth">
        <GrowthChart title="Followers" points={toPoints("followers")} color={color} />
        <GrowthChart title="Views"     points={toPoints("views")}     color={color} />
      </div>
    </section>
  );
}

function LogoTile({ logo, brand }: { logo: ProjectLogo; brand: string }) {
  return (
    <figure className="pm-logo-tile">
      <div className={`pm-logo-art pm-logo-${logo.variant ?? "light"}`}>
        {logo.src
          ? <img src={logo.src} alt={`${brand} — ${logo.label}`} loading="lazy" />
          : <span aria-hidden="true">{/mark|icon/i.test(logo.label) ? initials(brand) : brand}</span>}
      </div>
      <figcaption>{logo.label}</figcaption>
    </figure>
  );
}

function Carousel({ slides, brand }: { slides: ProjectSlide[]; brand: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const step = () => {
    const t = trackRef.current;
    const first = t?.firstElementChild as HTMLElement | null;
    if (!t || !first) return 1;
    return first.offsetWidth + parseFloat(getComputedStyle(t).columnGap || "0");
  };
  const onScroll = () => {
    const t = trackRef.current;
    if (t) setIndex(Math.min(slides.length - 1, Math.round(t.scrollLeft / step())));
  };
  const go = (dir: 1 | -1) => trackRef.current?.scrollBy({ left: dir * step(), behavior: "smooth" });

  return (
    <section className="pm-section" aria-roledescription="carousel" aria-label={`${brand} work`}>
      <div className="pm-carousel-head">
        <h3 className="pm-h3" style={{ margin: 0 }}>Selected work</h3>
        <div className="pm-carousel-ctrl">
          <span className="pm-count" aria-live="polite">{index + 1} / {slides.length}</span>
          <button type="button" aria-label="Previous image" onClick={() => go(-1)} disabled={index === 0}>←</button>
          <button type="button" aria-label="Next image" onClick={() => go(1)} disabled={index >= slides.length - 1}>→</button>
        </div>
      </div>
      <div className="pm-track" ref={trackRef} onScroll={onScroll} tabIndex={0} aria-label="Swipe or use arrow keys to browse">
        {slides.map((s, i) => (
          <figure key={i} className="pm-slide" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
            <img src={s.src} alt={s.caption ? `${brand} — ${s.caption}` : `${brand} work ${i + 1}`} loading="lazy" />
            {s.caption && <figcaption>{s.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}
