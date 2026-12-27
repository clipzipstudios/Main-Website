/* Looks up optional media in src/imports by file name.
   A missing file returns undefined, so the page shows its fallback instead of
   failing to build. Add a file with one of these names and it appears by itself:

     clipzip-logo.png    ClipZip logo (nav, loader, about, footer)
     koshmet-logo.png    testimonial logo
     corexkart-logo.png  testimonial logo
     hero-bg.mp4         hero background video   (optional still: hero-poster.jpg)
     stars-bg.mp4        testimonials background (optional still: stars-poster.jpg) */
const files = import.meta.glob<string>("./imports/*.{png,jpg,jpeg,webp,svg,mp4}", {
  eager: true,
  query: "?url",
  import: "default",
});

export const media = (name: string): string | undefined => files[`./imports/${name}`];
