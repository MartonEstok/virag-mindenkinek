# Design

## Context

The repository is empty apart from a README. The only inputs are the client's current copy (`docs/source-copy/current-site.pdf` and its extracted text), facts from earlier research (address, hours, 20+ years, 4.9 rating from 133 reviews) and the reference site ohlesfleurs.com, which is an online florist shop with a warm, generous, product-first look. Marton's answers fix the open points: a shop with placeholder products, invented placeholder counters, two featured services (Esküvő, Rendezvény), lorem ipsum dropped and refilled, researched contact data plus placeholders, a typeset wordmark, free photos only. Any framework is allowed.

## Goals / Non-Goals

**Goals:**
- A static site that looks and moves like a top agency build, reviewable as a private preview link.
- All editable content (copy, products, counters, contact data, credits) in a few content files so the client or a later change can replace placeholders without touching components.
- Fast and accessible despite heavy motion.

**Non-Goals:**
- Real payments, order handling, stock, or emailing of inquiries.
- A CMS or admin interface.
- English or other language versions.
- Hosting, domain and DNS cut-over for viragmindenkinek.hu.

## Decisions

### Framework: Astro (static output) with vanilla TypeScript islands
Astro produces plain HTML per page (good for SEO, no-JS fallback and performance) while letting us build components and generate one page per product from a JSON file. Interactive parts (cart, filters, forms, motion) are small vanilla TypeScript modules.
Alternatives: Next.js (heavier runtime, overkill for a static site), plain HTML + Vite (no templating for product pages, more duplication).

### Motion: GSAP + ScrollTrigger, Lenis, and one small WebGL shader
GSAP is the standard for high-end scroll choreography (pinning, scrubbed text fill, horizontal track); its plugins are free for this use since 2025. Lenis gives inertia scrolling that cooperates with ScrollTrigger. The hero effect is a single fragment shader (cursor-driven ripple/displacement over the hero photo) using OGL (~8 KB) rather than three.js (~150 KB).
All motion modules load after first paint, check `prefers-reduced-motion` and `(pointer: fine)` and do nothing when not applicable, so content is never hidden behind JS.
Alternatives: CSS scroll-driven animations only (not yet reliable in Safari for pinning), Framer Motion (React-only).

### Visual system
Original, not taken from the reference (its CSS could not be inspected; only its spirit is followed).
- Colours: Paper #F6F1E9, Ink green #1F2E24, Blush #E8B4A8, Peony #B4475B (buttons, sparingly), Sage #A9B79A, Gold line #C9A46A. Marton's personal brand palette is not used.
- Type: Fraunces (variable display serif, italic accents) for headings and the wordmark; Inter for body and UI; both self-hosted via Fontsource with the latin-ext subset for ő/ű.
- Signature shape: arch-topped photo frames; grain overlay and a warm grade unify mixed photo sources.
- 12-column grid, wide margins, deliberate asymmetry, generous empty space.

### Content model
- `src/content/site.json`: copy blocks keyed by section (verbatim from source text), counters, contact data, placeholder flags.
- `src/content/products.json`: placeholder products (id, slug, name, category, description, sizes with prices in HUF, images).
- `src/content/credits.json`: image source, author, licence, URL.
Placeholders carry `"placeholder": true` so a later check can list everything the client must confirm.

### Shop state
Cart lives in `localStorage` under one versioned key; a tiny event bus updates the header count and drawer across components. Checkout is a client-side multi-step form that ends on a demo confirmation; nothing is sent over the network. Prices formatted with `Intl.NumberFormat('hu-HU', { style: 'currency', currency: 'HUF', maximumFractionDigits: 0 })`.

### Forms
Inquiry and checkout forms use native constraint validation with custom Hungarian messages. The inquiry form's submit endpoint is a config value left empty in this change; when empty, submission shows the thank-you state locally.

### Imagery
License-free photos from Unsplash and Pexels, chosen for soft natural light and cream/blush/green tones, processed at build by Astro's image pipeline into AVIF/WebP at several widths. Each file is listed in `credits.json`. AI-generated images only where no free photo fits (for example a shopfront mood shot), also credited.

### Pages
- `index.html` homepage (sections per `homepage-content` spec)
- `bolt.html` catalog with category filter
- `bolt/<slug>.html` product pages generated from `products.json`
- `kosar.html` cart and demo checkout
- `kapcsolat.html` inquiry form (also available as an overlay from every quote button)
- `kepek.html` image credits

Pages are flat `.html` files (Astro `build.format: 'file'`) and built assets live in `assets/`, because the preview host rejects folders starting with an underscore.

### Delivery
`npm run build` outputs `dist/`. The preview is published from `dist/` as a private artifact for Marton; Astro is configured with relative asset paths and directory-style URLs so it works under the artifact's path. The source stays in this repo on a feature branch with a PR for review.

## Risks / Trade-offs

- [The cloud build environment cannot download from Unsplash/Pexels (host not allowlisted)] → Ask Marton to allow `images.unsplash.com` and `images.pexels.com` in the environment, or download the chosen photos on his computer into `src/assets/photos/`; as a last resort the preview hotlinks the CDN URLs and the bundle step is deferred.
- [Heavy motion hurts mobile performance] → Lazy-load motion modules, disable WebGL and pointer effects on touch, enforce the Lighthouse budget in the tasks.
- [Placeholder products and numbers mistaken for real data] → Central placeholder flags, demo notice in checkout, and a placeholder report listed in the PR.
- [Artifact preview may not support nested routes or some scripts] → Verify early with a minimal publish; fall back to hash-based routing for the preview only if needed.
- [Free stock photos look generic next to the client's real work] → Strong consistent grade and cropping now; swap in client photos when they arrive (content-only change).

## Migration Plan

New site, nothing to migrate. Going live on viragmindenkinek.hu (hosting choice, real checkout, inquiry endpoint, real content) is a follow-up change.
