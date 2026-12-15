# Virág Mindenkinek – website

New Hungarian website for the family florist Virág Mindenkinek (Dabas). Static site built with Astro, with GSAP, Lenis and a small OGL shader for the motion layer. The client's current copy is kept word for word (`docs/source-copy/`); the old design is not reused.

## Commands

```bash
npm install
npm run dev                # dev server
npm run build              # astro build + scripts/postbuild.mjs → dist/
npm run preview            # serve dist/ on http://localhost:4321
npm run images             # re-create public/img from src/content/credits.json (needs access to images.unsplash.com)
npm run check:copy         # client copy matches the source text and the build
npm run check:placeholders # list everything the client must confirm
node tests/e2e.mjs http://localhost:4321/   # browser checks (needs Chrome at /usr/bin/google-chrome)
```

`postbuild` rewrites root-absolute URLs to relative ones, so `dist/` works from any folder or preview path. Build output uses `assets/` (not `_astro/`) because some hosts reserve names starting with an underscore.

## Content (edit these, not the components)

| File | What |
| --- | --- |
| `src/content/site.json` | All page copy, counters, contact details. `"placeholder": true` marks data the client must confirm. |
| `src/content/products.json` | Shop products, sizes, HUF prices (all placeholders). |
| `src/content/credits.json` | Photo sources and authors; also drives the `/kepek.html` page and `npm run images`. |

## Things that are demo only

- The shop checkout and the inquiry form send nothing. Set `INQUIRY_ENDPOINT` in `src/scripts/ui.ts` to a form service when going live.
- Product data, prices, counters, phone, email and the new services copy are placeholders (`npm run check:placeholders`).

## Specs

Planning lives in `openspec/changes/build-florist-website/` (proposal, specs, design, tasks).
