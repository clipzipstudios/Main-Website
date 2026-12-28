# ClipZip Studios website

One-page site built with React, Vite and Tailwind CSS.

```bash
npx pnpm@10.34.3 install
npx pnpm@10.34.3 dev      # http://localhost:8443
npx pnpm@10.34.3 build    # type-check + production build in dist/
```

- `src/App.tsx`: the page and its text. Contact details are in `CONTACT` at the top.
- `src/data/projects.ts`: the Latest Projects tiles and pop-ups.
- `src/components/HeroCanvas.tsx`: the hero background, drawn with code. Speed and rib count are at the top.
- `src/media.ts`: file names of the optional logos and video in `src/imports`.

## Before launch

- Replace the placeholder phone number, WhatsApp link and `#` links in `src/App.tsx`.
- Replace the sample project details and growth numbers in `src/data/projects.ts`.
- Remove the `noindex` line in `index.html`.
