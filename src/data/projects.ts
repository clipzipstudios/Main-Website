/* ─────────────────────────────────────────────────────────────
   Latest Projects — content for the tiles and the project pop-up.

   SAMPLE DATA: the descriptions, numbers, logos and images below are
   placeholders so the layout can be seen. Replace them with each
   client's real details before publishing.

   Every section in the pop-up is optional — leave a field out and its
   section simply won't show:
     stats       → numbers row (followers, reach, engagement…)
     highlights  → strategy / approach cards
     logos       → logo-system grid (primary, inverse, mark…)
     gallery     → swipeable carousel (social posts, mockups, packaging…)
   ───────────────────────────────────────────────────────────── */

export type ProjectStat  = { label: string; value: string };
export type ProjectPoint = { title: string; text: string };
export type ProjectLogo  = {
  label: string;
  /** Path or URL of the logo file. Leave out to show a lettermark placeholder. */
  src?: string;
  /** Background of the tile the logo sits on. */
  variant?: "light" | "dark" | "ember" | "outline";
};
export type ProjectSlide = { src: string; caption?: string };

/** Month-by-month growth, shown as two charts (followers and views). */
export type ProjectGrowth = {
  /** Line colour — use the client's brand colour. */
  color: string;
  /** Shows a "Sample numbers" tag on the charts. Remove once the numbers are real. */
  sample?: boolean;
  /** One row per month, oldest first. `month` is "YYYY-MM". */
  months: { month: string; followers: number; views: number }[];
};

export type Project = {
  title: string;
  category: string;
  /** Tile image (also used as the pop-up's header image). */
  img: string;
  /** "logo" uses the client's logo, large and shaded, as the tile and header background instead of `img`. */
  cover?: "image" | "logo";
  /** Client logo shown in the pop-up header. Leave out to show initials. */
  logo?: string;
  tagline: string;
  description: string;
  industry?: string;
  location?: string;
  year?: string;
  services: string[];
  /** Instagram / website link — shows a "Visit" button when set. */
  link?: { label: string; href: string };
  stats?: ProjectStat[];
  highlights?: ProjectPoint[];
  logos?: ProjectLogo[];
  gallery?: ProjectSlide[];
  growth?: ProjectGrowth;
};

import trippleOneLogo from "@/imports/tripple-one-logo.webp";

const unsplash = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format`;

const IMG = {
  a: "1781615852364-d66b3fa0d4ea",
  b: "1770591060040-25fd7d6a4c1f",
  c: "1788021010976-db6b102af0b0",
  d: "1780241623929-a695fdac13cc",
  e: "1781615851923-2f1e05d7abfa",
  f: "1781615851882-1723fd059fad",
};
const slide = (id: string, caption?: string): ProjectSlide => ({ src: unsplash(id, 1200, 750), caption });

export const PROJECTS: Project[] = [
  /* ✓ Real client data */
  {
    title: "Tripple One Solutions",
    category: "Video Editing & Graphic Design",
    img: unsplash(IMG.a, 700, 540), // not shown while cover is "logo"
    cover: "logo",
    logo: trippleOneLogo,
    tagline: "Videos and social graphics that build reach and bring in leads.",
    description:
      "We're Tripple One Solutions' creative partner for video and design — from The Big Why's videos to their social media graphics and editing — helping them build reach, generate quality leads and keep a strong digital presence.",
    location: "Noida",
    services: ["Video Editing", "Graphic Design"],
    growth: {
      color: "#1BC85C", // Tripple One logo green, toned slightly for the dark background
      // TODO: Sep and Oct values, and all views, are SAMPLE numbers — replace with real
      // monthly figures. Nov followers (5,900) is real. (Add `sample: true` to show a tag.)
      months: [
        { month: "2026-09", followers: 4200, views: 38000 },
        { month: "2026-10", followers: 5100, views: 61000 },
        { month: "2026-11", followers: 5900, views: 84000 },
      ],
    },
  },
  {
    title: "Sanfort Global",
    category: "Identity Design",
    img: unsplash(IMG.b, 700, 540),
    tagline: "A modern identity system built to scale across every touchpoint.",
    description:
      "A complete visual identity — logo suite, colour, typography and templates — designed to stay consistent from signage to social.",
    industry: "Education",
    location: "India",
    year: "2026",
    services: ["Logo Design", "Visual Identity", "Brand Guidelines", "Templates"],
    logos: [
      { label: "Primary logo",  variant: "light" },
      { label: "Inverse",       variant: "dark" },
      { label: "Brand mark",    variant: "ember" },
      { label: "Monochrome",    variant: "outline" },
    ],
    gallery: [
      slide(IMG.b, "Identity overview"),
      slide(IMG.e, "Stationery"),
      slide(IMG.d, "Social carousel templates"),
      slide(IMG.c, "Signage"),
    ],
  },
  {
    title: "Koldform",
    category: "Brand Identity",
    img: unsplash(IMG.c, 700, 540),
    tagline: "A bold, minimal identity for a brand that likes it cold.",
    description:
      "Naming support, logo, packaging language and a launch content kit — a cohesive identity that reads instantly on shelf and on screen.",
    industry: "Consumer Products",
    year: "2025",
    services: ["Brand Identity", "Logo", "Packaging", "Launch Content"],
    stats: [
      { label: "Instagram followers", value: "12K" },
      { label: "Launch reach",        value: "350K" },
    ],
    logos: [
      { label: "Wordmark",   variant: "light" },
      { label: "Inverse",    variant: "dark" },
      { label: "Icon",       variant: "ember" },
    ],
    gallery: [
      slide(IMG.c, "Brand world"),
      slide(IMG.a, "Launch carousel"),
      slide(IMG.e, "Packaging"),
    ],
  },
  {
    title: "Dhaal India",
    category: "Healthcare Branding",
    img: unsplash(IMG.d, 700, 540),
    tagline: "Healthcare branding that earns trust before the first appointment.",
    description:
      "A calm, credible brand and social presence for a healthcare provider — clear information design, a reassuring tone and content patients actually read.",
    industry: "Healthcare",
    location: "India",
    year: "2025",
    services: ["Brand Strategy", "Identity", "Social Media", "Patient Communication"],
    stats: [
      { label: "Instagram followers", value: "22K" },
      { label: "Leads generated",     value: "3.4K" },
      { label: "Avg. post reach",     value: "18K" },
    ],
    gallery: [
      slide(IMG.d, "Awareness campaign"),
      slide(IMG.b, "Patient guides"),
      slide(IMG.f, "Social posts"),
    ],
  },
  {
    title: "Mom Made",
    category: "Packaging Design",
    img: unsplash(IMG.e, 700, 540),
    tagline: "Home-made warmth, shelf-ready packaging.",
    description:
      "Packaging and labels that keep the hand-made charm of the brand while standing out on a crowded shelf and photographing beautifully for social.",
    industry: "Food & Beverage",
    year: "2025",
    services: ["Packaging", "Label Design", "Product Photography Direction"],
    gallery: [
      slide(IMG.e, "Product range"),
      slide(IMG.a, "Label details"),
      slide(IMG.c, "Social launch"),
    ],
  },
  {
    title: "Device Trust",
    category: "Cybersecurity Identity",
    img: unsplash(IMG.f, 700, 540),
    tagline: "Making security feel clear, confident and human.",
    description:
      "An identity for a cybersecurity product that avoids the usual clichés — precise, approachable and built for product UI, decks and the web.",
    industry: "Cybersecurity",
    year: "2026",
    services: ["Visual Identity", "Logo", "UI Kit", "Pitch Deck"],
    stats: [
      { label: "LinkedIn followers", value: "8.5K" },
      { label: "Demo requests",      value: "+64%" },
    ],
    logos: [
      { label: "Primary logo", variant: "dark" },
      { label: "Light",        variant: "light" },
      { label: "App icon",     variant: "ember" },
      { label: "Outline",      variant: "outline" },
    ],
    gallery: [
      slide(IMG.f, "Brand system"),
      slide(IMG.b, "Product UI"),
    ],
  },
];
