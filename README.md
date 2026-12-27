# ClipZip Studios website

One-page site built with React, Vite and Tailwind CSS.

```bash
npx pnpm@10.34.3 install
npx pnpm@10.34.3 dev      # http://localhost:8443
npx pnpm@10.34.3 build    # type-check + production build in dist/
```

- `src/App.tsx`: the page and its text. Contact details are in `CONTACT` at the top.
- `src/data/projects.ts`: the Latest Projects tiles and pop-ups.
- `src/media.ts`: file names for the logos and videos to add to `src/imports`.

## Before launch

- Add the ClipZip, Koshmet and CoreXkart logos and the two background videos.
- Replace the placeholder phone number, WhatsApp link and `#` links in `src/App.tsx`.
- Replace the sample project details and growth numbers in `src/data/projects.ts`.
- Remove the `noindex` line in `index.html`.
