# Tasks

## 1. Project setup

- [x] 1.1 Scaffold an Astro project (static output, TypeScript strict) with pages `/`, `/bolt/`, `/kosar/`, `/kapcsolat/`, `/kepek/`; verify `npm run build` produces `dist/` with those pages
- [x] 1.2 Add dependencies: gsap, lenis, ogl, @fontsource-variable/fraunces, @fontsource-variable/inter (latin-ext); verify install succeeds and a test page renders ő and ű in both fonts
- [x] 1.3 Configure relative asset paths and directory URLs, publish a minimal build as a private preview artifact; verify nested routes and scripts work in the preview (else switch preview to hash routing per design.md) — done differently: the preview needs no hash routing; relative URLs are produced by `scripts/postbuild.mjs`, and `_astro/` was renamed to `assets/` because the artifact host rejects underscore-prefixed folders
- [x] 1.4 Add README sections for setup, build, content files and preview publishing; verify the documented commands run as written

## 2. Design system and content

- [x] 2.1 Define design tokens (colours, type scale, spacing, grid, arch frame, grain overlay) as CSS custom properties; verify a style-guide page shows every token
- [x] 2.2 Create `src/content/site.json` with all copy from `docs/source-copy/current-site.txt` verbatim (ligature fixes only), counters, contact data and placeholder flags; verify by a script that every source paragraph appears in the file
- [x] 2.3 Write the replacement Hungarian copy for the dropped "Átgondolt részletek" block and short Esküvő/Rendezvény service descriptions in the client's voice, marked placeholder; verify `grep -ri "lorem\|ipsum" src dist` finds nothing
- [x] 2.4 Create `src/content/products.json` with at least 12 placeholder products across Csokrok, Esküvő, Alkalmak, Szezonális, Kegyeleti, each with sizes and HUF prices; verify a schema check passes
- [x] 2.5 Select license-free photos (Unsplash/Pexels; AI-generated only where needed), add them to `src/assets/photos/` and every one to `credits.json`; verify a script finds no image without a credit entry

## 3. Site shell

- [x] 3.1 Build header (wordmark, nav, cart count, Kérj ajánlatot) and mobile full-screen menu; verify at 390 px and 1440 px and by keyboard-only navigation
- [x] 3.2 Build footer with address, hours, placeholder phone/email/social and copyright; verify values come from `site.json`
- [x] 3.3 Add per-page titles, meta descriptions, Open Graph tags and Florist structured data; verify with a structured-data validator and a share-preview check
- [x] 3.4 Build the `/kepek/` credits page from `credits.json`; verify every credit renders with its link

## 4. Homepage

- [x] 4.1 Hero with H1, subline, Kérj ajánlatot and Bolt buttons, proof row; verify both buttons are visible without scrolling at 1440×900 and 390×844
- [x] 4.2 Manifesto section with the two intro paragraphs; verify text matches source
- [x] 4.3 Kiemelt Szolgáltatásaink with exactly Esküvő and Rendezvény cards plus the intro line and Vedd fel a kapcsolatot link; verify two cards only
- [x] 4.4 Featured bouquets row (3 products) with link to the shop; verify each card opens its product page
- [x] 4.5 Four pillars section; verify headings and paragraphs in source order
- [x] 4.6 Rólam section with portrait and four placeholder counters; verify no counter shows 0
- [x] 4.7 Process section with four steps and Kérj ajánlatot button; verify step order 1–4
- [x] 4.8 Closing section with Írd meg az elképzeléseidet; verify it opens the inquiry form

## 5. Shop

- [x] 5.1 Catalog page with product cards and category filter; verify filtering without reload and HUF formatting like "12 900 Ft"
- [x] 5.2 Generated product pages with gallery, size options, quantity, card message (max 200 chars) and Kosárba; verify price updates when size changes
- [x] 5.3 Cart store in localStorage with header count and cart drawer; verify add, change quantity, remove, and persistence after reload
- [x] 5.4 Cart page and demo checkout (date, delivery/pickup, contact, address) with Hungarian validation and demo confirmation; verify missing phone shows an error and no network request is made on completion
- [x] 5.5 Calm presentation for Kegyeleti products; verify no tilt or playful hover on those cards

## 6. Inquiry form

- [x] 6.1 Inquiry form page and overlay opened by every quote button, focus on first field; verify from each button
- [x] 6.2 Validation with Hungarian messages and local thank-you state, configurable empty endpoint; verify invalid email error and no network request on valid submit

## 7. Motion

- [x] 7.1 Lenis smooth scroll wired to ScrollTrigger, plus scroll reveals for headings, images and text; verify content is fully visible with JavaScript disabled
- [x] 7.2 Intro loader (wordmark from petals, at most 2.5 s, once per session); verify it is skipped on the second homepage visit
- [x] 7.3 WebGL hero cursor effect with OGL, fine-pointer only; verify it is inactive on touch emulation and falls back to a still image
- [x] 7.4 Manifesto word fill, pinned pillars cross-fade, counters count-up once, horizontal process track on desktop; verify each on desktop and the stacked fallback on mobile
- [x] 7.5 Custom cursor, magnetic buttons, card image swap and tilt; verify fine-pointer only
- [x] 7.6 Reduced-motion mode disabling intro, smooth scroll, pinning, parallax, WebGL and counting; verify with `prefers-reduced-motion: reduce` emulation

## 8. Quality and delivery

- [x] 8.1 Accessibility pass (contrast, focus states, labels, alt texts, keyboard flows for cart and forms); verify with axe and no serious issues
- [x] 8.2 Performance pass; verify Lighthouse desktop ≥ 90, mobile ≥ 75, CLS < 0.1 on the homepage
- [ ] 8.3 Cross-browser check in Chromium, Firefox and WebKit at 390, 768 and 1440 px; verify screenshots of every page — **partly done**: Chromium only (desktop 1440, touch 390); Firefox and WebKit not run in this environment
- [x] 8.4 Generate a placeholder report listing every `placeholder: true` item (products, prices, counters, contact data, new copy); verify it is included in the PR description
- [ ] 8.5 Publish the final build as the private preview artifact and open a PR; verify the preview link loads every page

## Workflow follow-up

- Marton reviews the preview and PR; client replaces placeholders in a follow-up change.
- Archive this change after the PR is merged.
