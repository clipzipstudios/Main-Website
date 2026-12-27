import { useState, useEffect, useRef } from "react";
import logoPlaceholder from "@/imports/clipzip-placeholder.svg";
import trippleOneLogo from "@/imports/tripple-one-logo.webp";
import { media } from "@/media";
import { PROJECTS } from "@/data/projects";
import ProjectModal from "@/components/ProjectModal";

/* ── Media (see src/media.ts for the file names to drop into src/imports) ── */
const logoImg       = media("clipzip-logo.png") ?? logoPlaceholder;
const koshmetLogo   = media("koshmet-logo.png");
const corexkartLogo = media("corexkart-logo.png");
const heroBg        = media("hero-bg.mp4");
const heroPoster    = media("hero-poster.jpg");
const starsBg       = media("stars-bg.mp4");
const starsPoster   = media("stars-poster.jpg");

/* ── Brand tokens ── */
const C = {
  ember:    "#CE0602",
  black:    "#000000",
  grey:     "#797979",
  graphite: "#343535",
  alabaster:"#EBEAEA",
} as const;

/* ── Contact details (single source of truth) ──
   TODO: the phone number is a placeholder. Set `whatsapp` to the real
   wa.me link (e.g. "https://wa.me/91XXXXXXXXXX") to activate the chat button. */
const CONTACT = {
  phoneDisplay: "+91 98100 00000",
  phoneHref:    "tel:+919810000000",
  email:        "hello@clipzip.in",
  address:      "G, 330, G Block, Sector 63,\nNoida, Uttar Pradesh 201301",
  hours:        "Mon–Fri 9am–6pm",
  whatsapp:     "",
};

/* ── Data ── */
const NAV_LINKS = [
  { label: "Services", href: "#services" },
  { label: "Our Work", href: "#work" },
  { label: "About",    href: "#about" },
  { label: "Blog",     href: "#blog" },
  { label: "Contact",  href: "#contact" },
];

const SERVICES = [
  { icon: "◈", title: "Brand Identity",  desc: "Strategy, logo systems, visual language, and brand guidelines that make you unmistakable.", tags: ["Strategy","Logo","Visual System","Guidelines"] },
  { icon: "◉", title: "Graphic Design",  desc: "Collateral, social media, print, packaging, and presentations that perform in every medium.", tags: ["Collateral","Social","Print","Packaging"] },
  { icon: "◧", title: "UX / UI Design",  desc: "Research-led interfaces with rigorous wireframing, UI systems, and responsive execution.",   tags: ["Research","Wireframing","UI Systems","Responsive"] },
  { icon: "◫", title: "Website Design",  desc: "Custom, conversion-focused web experiences — responsive, fast, and built to rank.",           tags: ["Custom","Responsive","Landing Pages","SEO"] },
];

const TESTIMONIALS = [
  { quote: "From simple edits to high-end motion graphics, they consistently delivered beyond expectations. Their creativity, attention to detail, and ability to bring our ideas to life made them an invaluable part of our projects.", name: "Manthan Jain", title: "Founder, Koshmet Branding · Ahmedabad", initials: "MJ", logo: koshmetLogo },
  { quote: "They transformed our social media presence with sharp creatives, engaging edits, and a strategy that truly understands our brand. Professional, creative, and always on point.", name: "Vikas Gautam", title: "Founder, CoreXkart · Kanpur", initials: "VG", logo: corexkartLogo, wideLogo: true },
  { quote: "They've been an incredible creative partner for us. From The Big Why's videos to our social media graphics and editing, they've helped us build reach, generate quality leads, and maintain a strong digital presence.", name: "Anirudh Kumar", title: "Founder, Tripple One Solutions · Noida", initials: "AK", logo: trippleOneLogo, wideLogo: true },
  { quote: "From moodboards through to final delivery, the process was transparent and exhilarating. A genuinely world-class creative team.", name: "David Osei",   title: "Marketing Director, Fintech Labs", initials: "DO", logo: undefined },
];

const BLOGS = [
  { date: "Aug 2026", title: "The Brand Archetype Framework: How Narrative Shapes Perception", tag: "Brand Strategy" },
  { date: "Jul 2026", title: "Why Packaging Is Your Most Underrated Marketing Channel",        tag: "Packaging" },
  { date: "Jun 2026", title: "Designing for Trust: UX Patterns That Convert Skeptics",         tag: "UX Design" },
];

const SOCIALS = [
  { icon: "𝕏",  label: "ClipZip on X" },
  { icon: "in", label: "ClipZip on LinkedIn" },
  { icon: "Be", label: "ClipZip on Behance" },
  { icon: "Dr", label: "ClipZip on Dribbble" },
];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;

function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export default function App() {
  const reducedMotion = useReducedMotion();
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [testimonialsPaused, setTestimonialsPaused] = useState(false);
  const [menuOpen, setMenuOpen]     = useState(false);
  const [openProject, setOpenProject] = useState<number | null>(null);
  const [loaderVisible, setLoaderVisible] = useState(() => !prefersReducedMotion());
  const [loaderFading,  setLoaderFading]  = useState(false);
  const menuRef       = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const cursorRef     = useRef<HTMLDivElement>(null);

  /* Cursor dot: moved directly on the DOM node so the page doesn't re-render on every mouse move.
     Only enabled for precise pointers (mouse / trackpad). */
  useEffect(() => {
    const el = cursorRef.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const move = (e: MouseEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      el.style.opacity = "1";
    };
    const hide = () => { el.style.opacity = "0"; };
    window.addEventListener("mousemove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", hide);
    return () => {
      window.removeEventListener("mousemove", move);
      document.documentElement.removeEventListener("mouseleave", hide);
    };
  }, []);

  /* Loading sequence: breathe for ~900ms, then fade out over 500ms (skipped for reduced motion) */
  useEffect(() => {
    if (!loaderVisible) return;
    const fadeTimer = setTimeout(() => setLoaderFading(true), 900);
    const hideTimer = setTimeout(() => setLoaderVisible(false), 1400);
    return () => { clearTimeout(fadeTimer); clearTimeout(hideTimer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Menu: close on outside click or Escape */
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenuOpen(false); menuButtonRef.current?.focus(); }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  /* Testimonials auto-advance every 5s; pauses on hover/focus and for reduced motion.
     Keyed on the active slide, so a manual change restarts the timer. */
  useEffect(() => {
    if (testimonialsPaused || reducedMotion) return;
    const id = setTimeout(() => setActiveTestimonial(p => (p + 1) % TESTIMONIALS.length), 5000);
    return () => clearTimeout(id);
  }, [activeTestimonial, testimonialsPaused, reducedMotion]);

  const whatsappHref = CONTACT.whatsapp || "#contact";

  /* Shared micro-styles */
  const eyebrow: React.CSSProperties = {
    fontSize: 11, letterSpacing: "0.2em", color: C.grey,
    textTransform: "uppercase", fontWeight: 600, marginBottom: 16,
  };
  const h2style: React.CSSProperties = {
    fontFamily: "'Fraunces', serif",
    fontSize: "clamp(36px,5vw,64px)",
    fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.025em",
  };
  const ctaLink: React.CSSProperties = {
    fontSize: 14, color: C.alabaster, textDecoration: "none",
    fontWeight: 500, borderBottom: `1px solid rgba(235,234,234,0.3)`, paddingBottom: 2,
    transition: "border-color 0.2s",
  };

  return (
    <div style={{ background: C.black, color: C.alabaster, fontFamily: "'Outfit', sans-serif", overflowX: "clip" }}>

      {/* ════════ CURSOR DOT ════════ */}
      <div ref={cursorRef} className="cursor-dot" aria-hidden="true" />

      {/* ════════ LOADER ════════ */}
      {loaderVisible && (
        <div aria-hidden="true" style={{
          position: "fixed", inset: 0, zIndex: 9999,
          background: C.black,
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: loaderFading ? 0 : 1,
          transition: "opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
          pointerEvents: loaderFading ? "none" : "auto",
        }}>
          <img
            src={logoImg}
            alt=""
            className="logo-aura"
            style={{ width: 96, height: 96, borderRadius: "50%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* ════════ FLOATING PILL NAV ════════ */}
      <nav
        className="pill-nav"
        aria-label="Main"
        style={{
          position: "fixed", top: 20, left: "50%",
          zIndex: 200, display: "flex", alignItems: "center",
          padding: "10px 10px 10px 18px", borderRadius: 999,
          background: "rgba(20,20,20,0.80)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(235,234,234,0.09)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.04) inset",
        }}
      >
        <a href="#top" aria-label="ClipZip Studios — back to top" style={{ display: "flex", alignItems: "center", textDecoration: "none", marginRight: 32 }}>
          <img src={logoImg} alt="" style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", marginRight: 10 }} />
          <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: 15, letterSpacing: "-0.01em", color: C.alabaster, whiteSpace: "nowrap" }}>
            ClipZip<span style={{ color: C.ember }}>.</span>
          </span>
        </a>

        <div className="nav-links">
          {NAV_LINKS.map(l => (
            <a key={l.label} href={l.href} className="nav-link">{l.label}</a>
          ))}
        </div>

        {/* Hamburger */}
        <div ref={menuRef} className="nav-menu-wrap">
          <button
            ref={menuButtonRef}
            onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            style={{
              width: 44, height: 44, borderRadius: 999,
              border: `1px solid ${menuOpen ? "rgba(235,234,234,0.35)" : "rgba(235,234,234,0.15)"}`,
              background: menuOpen ? "rgba(235,234,234,0.07)" : "transparent",
              cursor: "pointer", display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: 5, padding: 0,
              transition: "border-color 0.3s, background 0.3s",
            }}
          >
            <span className="ham-line" style={{ width: 18, transform: menuOpen ? "translateY(6.5px) rotate(45deg)" : "none" }} />
            <span className="ham-line" style={{ width: 12, opacity: menuOpen ? 0 : 1, transform: menuOpen ? "scaleX(0)" : "none" }} />
            <span className="ham-line" style={{ width: 18, transform: menuOpen ? "translateY(-6.5px) rotate(-45deg)" : "none" }} />
          </button>

          {/* Droplet dropdown — anchored under the right edge of the pill */}
          {menuOpen && (
            <div id="site-menu" className="droplet-menu" style={{
              position: "absolute", top: "calc(100% + 18px)", right: -10,
              width: "min(300px, calc(100vw - 32px))", background: "#0e0e0e",
              borderRadius: "28px 28px 72px 72px",
              border: "1px solid rgba(235,234,234,0.07)",
              boxShadow: "0 40px 100px rgba(0,0,0,0.85)",
              zIndex: 300, overflow: "hidden",
            }}>
              {/* Thin white rule at top */}
              <div style={{ height: 1, background: "linear-gradient(90deg, transparent, rgba(235,234,234,0.15), transparent)" }} />

              <div style={{ padding: "32px 32px 52px" }}>
                {/* Page links — only shown when the pill is too narrow for them */}
                <div className="menu-links">
                  {NAV_LINKS.map(l => (
                    <a key={l.label} href={l.href} className="menu-link" onClick={() => setMenuOpen(false)}>{l.label}</a>
                  ))}
                  <div style={{ height: 1, background: "rgba(235,234,234,0.06)", margin: "16px 0 24px" }} />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                  <img src={logoImg} alt="" style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover" }} />
                  <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: 16, color: C.alabaster }}>
                    ClipZip<span style={{ color: C.ember }}>.</span>
                  </span>
                </div>

                <p style={{ fontSize: 13, lineHeight: 1.65, color: C.grey, marginBottom: 28, maxWidth: 220 }}>
                  We are a creative studio that helps businesses develop immersive and engaging experiences.
                </p>

                <div style={{ height: 1, background: "rgba(235,234,234,0.06)", marginBottom: 24 }} />

                <p style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: C.grey, fontWeight: 600, marginBottom: 16 }}>
                  Contact
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
                  {[
                    { text: CONTACT.address,      href: undefined },
                    { text: CONTACT.email,        href: `mailto:${CONTACT.email}` },
                    { text: CONTACT.phoneDisplay, href: CONTACT.phoneHref },
                  ].map((row, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <span aria-hidden="true" style={{ color: "rgba(235,234,234,0.3)", fontSize: 11, marginTop: 1, flexShrink: 0 }}>◎</span>
                      {row.href
                        ? <a href={row.href} style={{ fontSize: 13, color: "#aaa", textDecoration: "none", borderBottom: "1px solid rgba(235,234,234,0.12)", paddingBottom: 1 }}>{row.text}</a>
                        : <span style={{ fontSize: 13, color: "#aaa", lineHeight: 1.55, whiteSpace: "pre-line" }}>{row.text}</span>
                      }
                    </div>
                  ))}
                </div>

                <div style={{ height: 1, background: "rgba(235,234,234,0.06)", marginBottom: 24 }} />

                {/* Rating — the one place ember is intentional */}
                <div style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
                  <div>
                    <div style={{ fontFamily: "'Fraunces', serif", fontSize: 52, fontWeight: 700, lineHeight: 1, color: C.alabaster, letterSpacing: "-0.04em" }}>4.8</div>
                    <div role="img" aria-label="Rated 4.8 out of 5" style={{ display: "flex", gap: 3, marginTop: 6 }}>
                      {[...Array(5)].map((_,i) => <span key={i} aria-hidden="true" style={{ color: C.ember, fontSize: 15 }}>★</span>)}
                    </div>
                  </div>
                  <div style={{ paddingBottom: 4 }}>
                    <div style={{ fontSize: 12, color: C.grey, lineHeight: 1.55 }}>250+ reviews based<br />on client feedback</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      <main>
      {/* ════════ HERO ════════ */}
      <section id="top" className="hero" style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "120px 6% 8%", position: "relative", overflow: "hidden" }}>
        {/* Video bg */}
        <div className="hero-fallback" aria-hidden="true" />
        {heroBg && <video src={heroBg} poster={heroPoster} autoPlay={!reducedMotion} muted loop playsInline preload="auto" aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none", zIndex: 0 }}
        />}
        {/* Overlay */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.78) 80%, rgba(0,0,0,0.97) 100%)", zIndex: 1, pointerEvents: "none" }} />

        {/* Rating badge */}
        <div className="fade-up fade-up-delay-3 hero-rating"
          style={{ position: "absolute", top: 96, right: "6%", display: "flex", alignItems: "center", gap: 10, padding: "10px 18px", border: "1px solid rgba(235,234,234,0.10)", borderRadius: 40, backdropFilter: "blur(10px)", background: "rgba(0,0,0,0.45)", zIndex: 3 }}>
          <span role="img" aria-label="Rated 4.8 out of 5" style={{ display: "flex", gap: 10 }}>
            {[...Array(5)].map((_,i) => <span key={i} aria-hidden="true" style={{ color: C.ember, fontSize: 11 }}>★</span>)}
          </span>
          <span style={{ fontSize: 12, color: "#9a9a9a" }}>4.8 · 250+ reviews</span>
        </div>

        <div style={{ maxWidth: 1100, position: "relative", zIndex: 3 }}>
          <h1 style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "clamp(52px,8.5vw,124px)",
            fontWeight: 700, lineHeight: 1.0, letterSpacing: "-0.035em", marginBottom: 36,
          }}>
            <span className="hero-line hero-line-1">Creat<span className="red-i">i</span>v<span className="red-i">i</span>ty Can</span>
            <span className="hero-line hero-line-2">
              <em style={{ fontStyle: "italic" }}>
                {/* Outline "Differentiate" — red stroke on each 'i' */}
                {(["D","i","fferent","i","ate"] as const).map((seg, idx) => (
                  <span
                    key={idx}
                    style={seg === "i" ? {
                      WebkitTextStroke: `1.5px ${C.ember}`,
                      color: "transparent",
                    } : {
                      WebkitTextStroke: "1.5px rgba(235,234,234,0.7)",
                      color: "transparent",
                    }}
                  >{seg}</span>
                ))}
              </em>
            </span>
            <span className="hero-line hero-line-3">Your Brand.</span>
          </h1>

          <p
            className="hero-sub"
            style={{
              fontSize: "clamp(18px,2vw,26px)",
              fontWeight: 400,
              lineHeight: 1.45,
              color: "rgba(235,234,234,0.68)",
              letterSpacing: "-0.01em",
              maxWidth: 520,
            }}
          >
            Where strategy meets craft.
            <br />
            Identities and experiences built to endure.
          </p>
        </div>

        {/* Rotating badge — scrolls to the next section */}
        <a href="#services" aria-label="Scroll to services" className="hero-badge" style={{ position: "absolute", bottom: "8%", right: "6%", width: 118, height: 118, zIndex: 3, display: "block" }}>
          <svg viewBox="0 0 120 120" className="spin-slow" aria-hidden="true" style={{ width: "100%", height: "100%", position: "absolute" }}>
            <defs><path id="cp" d="M 60,60 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0" /></defs>
            <text style={{ fontSize: 10, fill: "rgba(235,234,234,0.45)", letterSpacing: "0.14em" }}>
              <textPath href="#cp">SCROLL DOWN · EXPLORE MORE · </textPath>
            </text>
          </svg>
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: "rgba(235,234,234,0.6)" }}>↓</div>
        </a>

        <div style={{ position: "absolute", bottom: 0, left: "6%", width: 1, height: 80, background: "linear-gradient(to bottom, transparent, rgba(235,234,234,0.08))", zIndex: 3 }} />
      </section>

      {/* ════════ TICKER (decorative) ════════ */}
      <div aria-hidden="true" style={{ borderTop: "1px solid rgba(235,234,234,0.06)", borderBottom: "1px solid rgba(235,234,234,0.06)", padding: "18px 0", overflow: "hidden", background: "#080808" }}>
        <div className="marquee-track" style={{ display: "flex", whiteSpace: "nowrap" }}>
          {[...Array(2)].map((_,ri) => (
            <span key={ri} style={{ display: "flex", alignItems: "center" }}>
              {["Brand Identity","UX Design","Visual Systems","Packaging","Web Design","Strategy","Brand Identity","UX Design","Visual Systems","Packaging"].map((item,i) => (
                <span key={i} style={{ display: "flex", alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 500, letterSpacing: "0.12em", color: "#5c5c5c", textTransform: "uppercase", padding: "0 28px" }}>{item}</span>
                  <span style={{ color: "#333", fontSize: 9 }}>◆</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ════════ SERVICES ════════ */}
      <section id="services" className="section-pad" style={{ padding: "120px 6%", background: "#ffffff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 72, flexWrap: "wrap", gap: 32 }}>
          <div>
            <p style={{ ...eyebrow, color: "#767676" }}>What We Do</p>
            <h2 style={{ ...h2style, color: "#0a0a0a" }}>
              Transforming ideas
              <br />
              <em style={{ fontStyle: "italic", color: "#8a8a8a" }}>into reality</em>
            </h2>
          </div>
          <a href="#" style={{ ...ctaLink, color: "#0a0a0a", borderBottomColor: "rgba(0,0,0,0.25)" }}>All Services →</a>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(260px,100%),1fr))", gap: 2 }}>
          {SERVICES.map((s, i) => (
            <div key={i} className="service-card" style={{ padding: "48px 36px", borderRadius: 6 }}>
              <div className="sc-icon" aria-hidden="true" style={{ fontSize: 28, color: "#bbb", marginBottom: 28, lineHeight: 1 }}>{s.icon}</div>
              <h3 className="sc-title" style={{ fontFamily: "'Fraunces', serif", fontSize: 23, fontWeight: 600, marginBottom: 14, letterSpacing: "-0.01em", color: "#0a0a0a" }}>{s.title}</h3>
              <p className="sc-desc" style={{ fontSize: 14, lineHeight: 1.75, color: "#5f5f5f", marginBottom: 28 }}>{s.desc}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {s.tags.map(t => (
                  <span key={t} className="sc-tag" style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.09em", color: "#6b6b6b", textTransform: "uppercase", border: "1px solid rgba(0,0,0,0.12)", padding: "4px 10px", borderRadius: 3 }}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ════════ PORTFOLIO ════════ */}
      <section id="work" className="section-pad" style={{ padding: "120px 6%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 56, flexWrap: "wrap", gap: 24 }}>
          <div>
            <p style={eyebrow}>Our Work</p>
            <h2 style={h2style}>Latest projects</h2>
          </div>
          <a href="#" style={ctaLink}>View all works →</a>
        </div>

        <div className="grid-3">
          {PROJECTS.map((w,i) => (
            <button
              key={w.title}
              type="button"
              className="work-card"
              onClick={() => setOpenProject(i)}
              aria-haspopup="dialog"
              aria-label={`View project: ${w.title} — ${w.category}`}
              style={{ position: "relative", aspectRatio: "4/3", overflow: "hidden", borderRadius: 6, background: C.graphite }}
            >
              {w.cover === "logo" && w.logo
                ? <span className="cover-logo cover-logo-tile"><img src={w.logo} alt="" loading="lazy" decoding="async" /></span>
                : <img src={w.img} alt="" loading="lazy" decoding="async" width={700} height={540} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
              <span className="work-overlay" />
              <span className="work-cta" aria-hidden="true">View project ↗</span>
              <span style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "24px 24px 20px", zIndex: 2, display: "block" }}>
                <span style={{ display: "block", fontSize: 10, letterSpacing: "0.14em", color: "rgba(235,234,234,0.75)", textTransform: "uppercase", fontWeight: 600, marginBottom: 4 }}>{w.category}</span>
                <span style={{ display: "block", fontFamily: "'Fraunces', serif", fontSize: 21, fontWeight: 600, color: C.alabaster }}>{w.title}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <ProjectModal
        project={openProject === null ? null : PROJECTS[openProject]}
        onClose={() => setOpenProject(null)}
        onNext={() => setOpenProject(p => p === null ? 0 : (p + 1) % PROJECTS.length)}
        nextTitle={PROJECTS[((openProject ?? 0) + 1) % PROJECTS.length].title}
      />

      {/* ════════ ABOUT ════════ */}
      <section id="about" className="section-pad" style={{ padding: "120px 6%", background: "#080808", borderTop: "1px solid rgba(235,234,234,0.05)" }}>
        <div className="about-grid">
          <div>
            <p style={eyebrow}>About the Studio</p>
            <h2 style={{ ...h2style, marginBottom: 28 }}>
              Strategy &amp;
              <br />
              <em style={{ fontStyle: "italic", color: C.grey }}>Creativity</em> —
              <br />
              together.
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: "#9a9a9a", marginBottom: 20, maxWidth: 480 }}>
              ClipZip Studios is built on the belief that great design is never decoration — it is strategy made visible. We work at the intersection of rigorous thinking and expressive craft.
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: "#9a9a9a", marginBottom: 40, maxWidth: 480 }}>
              From early-stage startups to established businesses ready to evolve, our work spans identity, digital experience, and visual communication across every medium.
            </p>
            <a href="#" style={ctaLink}>More about us →</a>

            <dl style={{ display: "flex", flexWrap: "wrap", gap: "32px 48px", marginTop: 56 }}>
              {[["8+","Years"],["240+","Projects"],["98%","Retention"]].map(([num,label]) => (
                <div key={label} style={{ display: "flex", flexDirection: "column-reverse" }}>
                  <dt style={{ fontSize: 11, color: C.grey, letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 6 }}>{label}</dt>
                  <dd style={{ fontFamily: "'Fraunces', serif", fontSize: 42, fontWeight: 700, color: C.alabaster, letterSpacing: "-0.03em", lineHeight: 1 }}>{num}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="about-collage">
            <div style={{ position: "absolute", top: 0, left: 0, right: "15%", bottom: "20%", borderRadius: 6, overflow: "hidden", background: C.graphite }}>
              <img src="https://images.unsplash.com/photo-1788021010976-db6b102af0b0?w=700&h=500&fit=crop&auto=format" alt="Creative director at work" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ position: "absolute", bottom: 0, right: 0, width: "50%", height: "45%", borderRadius: 6, overflow: "hidden", background: C.graphite, border: "4px solid #080808" }}>
              <img src="https://images.unsplash.com/photo-1780241623929-a695fdac13cc?w=400&h=300&fit=crop&auto=format" alt="Design process" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 96, height: 96, borderRadius: "50%", overflow: "hidden", boxShadow: "0 0 0 10px #080808, 0 0 0 11px rgba(235,234,234,0.08)" }}>
              <img src={logoImg} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
        </div>

        {/* Italic ticker (decorative) */}
        <div aria-hidden="true" style={{ marginTop: 80, overflow: "hidden", borderTop: "1px solid rgba(235,234,234,0.06)", paddingTop: 32 }}>
          <div className="marquee-track" style={{ display: "flex", whiteSpace: "nowrap" }}>
            {[...Array(2)].map((_,ri) => (
              <span key={ri} style={{ display: "flex", alignItems: "center" }}>
                {["A new generation of digital creators","Building brands that last","Strategy meets craft","A new generation of digital creators","Building brands that last","Strategy meets craft"].map((text,i) => (
                  <span key={i} style={{ display: "flex", alignItems: "center" }}>
                    <span style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(28px,4vw,52px)", fontWeight: 300, fontStyle: "italic", color: i%3===0 ? C.alabaster : "#252525", padding: "0 48px", letterSpacing: "-0.02em" }}>{text}</span>
                    <span style={{ color: "#2a2a2a", fontSize: 11 }}>◆</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ════════ TESTIMONIALS ════════ */}
      <section
        id="testimonials"
        className="section-pad"
        aria-roledescription="carousel"
        aria-label="Client testimonials"
        style={{ padding: "120px 6%", background: C.black, position: "relative", overflow: "hidden" }}
        onMouseEnter={() => setTestimonialsPaused(true)}
        onMouseLeave={() => setTestimonialsPaused(false)}
        onFocus={() => setTestimonialsPaused(true)}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setTestimonialsPaused(false); }}
      >
        {/* Stars video background */}
        {starsBg && <video
          src={starsBg}
          poster={starsPoster}
          autoPlay={!reducedMotion} muted loop playsInline preload="none"
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 0, pointerEvents: "none" }}
        />}
        {/* Dark overlay so stars read as subtle and text stays crisp */}
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", background: "linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.60) 50%, rgba(0,0,0,0.78) 100%)" }} />
        <div style={{ position: "relative", zIndex: 2 }}>
        <p style={eyebrow}>Client Voices</p>
        <h2 style={{ ...h2style, marginBottom: 64 }}>What they say</h2>

        {/* Slides share one grid cell, so the box is always as tall as the longest quote */}
        <div className="t-stack" aria-live={testimonialsPaused || reducedMotion ? "polite" : "off"}>
          {TESTIMONIALS.map((t,i) => {
            const active = activeTestimonial === i;
            return (
            <figure key={i} className="t-slide" aria-hidden={!active} aria-roledescription="slide" aria-label={`${i + 1} of ${TESTIMONIALS.length}`} style={{
              opacity: active ? 1 : 0,
              transform: active ? "translateY(0)" : "translateY(18px)",
              transition: "opacity 0.6s ease, transform 0.6s ease, visibility 0.6s",
              pointerEvents: active ? "auto" : "none",
              visibility: active ? "visible" : "hidden",
            }}>
              <div>
                <div aria-hidden="true" style={{ fontSize: 56, color: "rgba(235,234,234,0.15)", lineHeight: 1, marginBottom: 24, fontFamily: "'Fraunces', serif" }}>"</div>
                <blockquote style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(20px,2.5vw,30px)", fontWeight: 300, fontStyle: "italic", lineHeight: 1.5, color: C.alabaster, marginBottom: 36, letterSpacing: "-0.01em" }}>{t.quote}</blockquote>
                <figcaption style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: "50%", background: "#1a1a1a", border: "1px solid rgba(235,234,234,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600, color: C.grey, flexShrink: 0 }}>{t.initials}</div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: C.alabaster }}>{t.name}</div>
                    <div style={{ fontSize: 13, color: C.grey }}>{t.title}</div>
                  </div>
                </figcaption>
              </div>
              <div className="t-logo" aria-hidden={!t.logo} style={{ borderRadius: "50%", background: "radial-gradient(circle at center, rgba(52,53,53,0.5) 0%, transparent 70%)", border: "1px solid rgba(235,234,234,0.04)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fraunces', serif", fontSize: 80, color: "rgba(235,234,234,0.03)", fontStyle: "italic", flexShrink: 0, overflow: "hidden" }}>
                {t.logo
                  ? <img src={t.logo} alt={`${t.title.split(" · ")[0].replace(/^Founder, /, "")} logo`} loading="lazy" style={t.wideLogo ? { width: "82%", height: "auto" } : { width: "100%", height: "100%", objectFit: "cover" }} />
                  : "\""
                }
              </div>
            </figure>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 4, marginTop: 48, marginLeft: -8 }}>
          {TESTIMONIALS.map((t,i) => (
            <button
              key={i}
              onClick={() => setActiveTestimonial(i)}
              aria-label={`Show testimonial ${i + 1}: ${t.name}`}
              aria-current={activeTestimonial === i ? "true" : undefined}
              className="t-dot"
            >
              <span style={{ display: "block", width: activeTestimonial===i ? 32 : 8, height: 8, borderRadius: 4, background: activeTestimonial===i ? C.alabaster : "rgba(235,234,234,0.3)", transition: "width 0.3s ease, background 0.3s ease" }} />
            </button>
          ))}
        </div>
        </div>
      </section>

      {/* ════════ BLOG ════════ */}
      <section id="blog" className="section-pad" style={{ padding: "80px 6% 120px", background: "#080808", borderTop: "1px solid rgba(235,234,234,0.05)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 56, flexWrap: "wrap", gap: 24 }}>
          <div>
            <p style={eyebrow}>Insights</p>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.025em" }}>From the journal</h2>
          </div>
          <a href="#" style={ctaLink}>All articles →</a>
        </div>

        <div className="grid-3">
          {BLOGS.map((b,i) => (
            <article key={i} className="card-hover" style={{ background: "#111", borderRadius: 6, overflow: "hidden", border: "1px solid rgba(235,234,234,0.05)" }}>
              <div aria-hidden="true" style={{ height: 190, background: `linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, color: "rgba(235,234,234,0.07)", fontFamily: "'Fraunces', serif", fontStyle: "italic" }}>
                {["◈","◉","◧"][i]}
              </div>
              <div style={{ padding: "28px 28px 32px" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}>
                  <span style={{ fontSize: 10, letterSpacing: "0.12em", color: C.grey, textTransform: "uppercase", fontWeight: 600, border: "1px solid rgba(235,234,234,0.1)", padding: "3px 8px", borderRadius: 3 }}>{b.tag}</span>
                  <span style={{ fontSize: 12, color: C.grey }}>{b.date}</span>
                </div>
                <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, lineHeight: 1.35, color: C.alabaster, letterSpacing: "-0.01em" }}>{b.title}</h3>
                <div style={{ marginTop: 20, fontSize: 13, color: "rgba(235,234,234,0.6)", fontWeight: 500 }}>Read →</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ════════ CTA BAND ════════ */}
      <section id="contact" className="section-pad" style={{ padding: "120px 6%", background: "#111", borderTop: "1px solid rgba(235,234,234,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 40 }}>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(40px,6vw,80px)", fontWeight: 700, lineHeight: 1.0, letterSpacing: "-0.035em", color: C.alabaster }}>
          Let's work
          <br />
          together.
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
          <p style={{ fontSize: 16, color: "#9a9a9a", maxWidth: 340, lineHeight: 1.65 }}>
            Ready to build something remarkable? Tell us about your project and let's start the conversation.
          </p>
          <a href={`mailto:${CONTACT.email}?subject=${encodeURIComponent("New project enquiry")}`} className="cta-btn">
            Start a Project
          </a>
        </div>
      </section>
      </main>

      {/* ════════ FOOTER ════════ */}
      <footer style={{ padding: "80px 6% 48px", background: C.black, borderTop: "1px solid rgba(235,234,234,0.05)" }}>
        <div className="footer-grid">
          <div className="footer-brand">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <img src={logoImg} alt="" style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover" }} />
              <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, fontSize: 17, color: C.alabaster }}>
                ClipZip<span style={{ color: C.ember }}>.</span>
              </span>
            </div>
            <p style={{ fontSize: 14, color: C.grey, lineHeight: 1.7, maxWidth: 280, marginBottom: 24 }}>
              A multidisciplinary creative studio at the intersection of strategy and creativity. Sector 63, Noida, India.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              {/* TODO: replace "#" with real profile URLs */}
              {SOCIALS.map(s => (
                <a key={s.icon} href="#" aria-label={s.label} className="social-link">{s.icon}</a>
              ))}
            </div>
          </div>

          {[
            { heading:"Agency",   links:[["Home","#top"],["Case Studies","#work"],["About","#about"],["Services","#services"],["Contact","#contact"]] },
            { heading:"Services", links:[["Brand Strategy","#services"],["Identity Design","#services"],["UX / UI","#services"],["Packaging","#services"],["Web Design","#services"],["Rebranding","#services"]] },
            { heading:"Contact",  links:[[CONTACT.phoneDisplay, CONTACT.phoneHref],[CONTACT.email, `mailto:${CONTACT.email}`],["Sector 63, Noida", ""],[CONTACT.hours, ""]] },
          ].map(col => (
            <div key={col.heading}>
              <h2 style={{ fontSize: 10, letterSpacing: "0.16em", color: C.grey, textTransform: "uppercase", fontWeight: 600, marginBottom: 20 }}>{col.heading}</h2>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    {href
                      ? <a href={href} className="footer-link">{label}</a>
                      : <span style={{ fontSize: 14, color: C.grey }}>{label}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div style={{ borderTop: "1px solid rgba(235,234,234,0.05)", paddingTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <span style={{ fontSize: 13, color: C.grey }}>All rights reserved — 2026 © ClipZip Studios</span>
          <div style={{ display: "flex", gap: 28 }}>
            {["Privacy Policy","Terms of Use","Sitemap"].map(l => (
              <a key={l} href="#" className="legal-link">{l}</a>
            ))}
          </div>
        </div>
      </footer>

      {/* WhatsApp float */}
      <a href={whatsappHref} className="wa-float" aria-label="Chat with an expert on WhatsApp"
        {...(CONTACT.whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        <span className="wa-label">Chat with an expert</span>
      </a>
    </div>
  );
}
