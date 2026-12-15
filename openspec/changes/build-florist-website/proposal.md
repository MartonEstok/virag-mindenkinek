# Proposal

## Why

Virág Mindenkinek (family florist in Dabas, viragmindenkinek.hu) needs a new website: the current one's design is unusable and only its Hungarian copy is worth keeping. The new site must feel ultra high-end and visibly "flashy", in the warm, generous, product-first spirit of the reference site ohlesfleurs.com, while being entirely original (no name, logo, text or photos taken from the reference).

## What Changes

- New static website in Hungarian, built from scratch in this repository (the repo is empty today).
- Homepage that carries all of the client's existing copy (source: `docs/source-copy/current-site.pdf`, text in `current-site.txt`), arranged in a new editorial layout.
- Online flower shop in the style of the reference: featured bouquets on the homepage, a catalog page, product pages and a cart. All products, prices and the checkout are **placeholders** for the client to replace; no real payment is taken.
- "Kiemelt Szolgáltatásaink" lists two services only: **Esküvő** and **Rendezvény**.
- The lorem ipsum block ("Átgondolt részletek") is dropped and the gap is filled with new copy written in the client's voice, flagged as placeholder.
- Counters (Éve a szakmában, Elkészült dekoráció, Visszatérő ügyfél, Szál virág) use invented placeholder numbers, flagged for the client.
- Footer contact data uses what earlier research found (Dabas, Bartók Béla út 46/B; Mon–Sat 8:30–17:30) plus placeholder phone and email.
- Typeset wordmark instead of a logo (no logo from the client yet).
- Imagery: license-free photos (Unsplash/Pexels) with a credits list; AI-generated images only where no free photo fits.
- Premium motion layer: intro loader, WebGL hero, smooth scroll, scroll-driven reveals, counters, horizontal process track, magnetic buttons and custom cursor, all with a reduced-motion fallback.
- Inquiry form for wedding/event quotes (front-end only in this change).

## Capabilities

### New Capabilities
- `site-shell`: global header, navigation, wordmark, footer, contact details, language and SEO basics shared by every page.
- `homepage-content`: the homepage sections and how the client copy, placeholder copy and counters are presented.
- `flower-shop`: product catalog, product detail, cart and placeholder checkout.
- `quote-inquiry`: the wedding/event inquiry form and its validation and confirmation behaviour.
- `motion-experience`: animations and interactions, and their reduced-motion and mobile fallbacks.

### Modified Capabilities
- None (no existing specs).

## Impact

- New code: whole site (pages, components, styles, scripts, content files, image credits).
- New dependencies: a static site framework, GSAP + ScrollTrigger, Lenis, fonts from Google Fonts (see design.md).
- Delivery: static build published as a private preview artifact for Marton, and the build output kept in the repo for later hosting.
- Content owner follow-up: client must replace placeholder products, prices, counters, contact data and the new "Átgondolt részletek" copy before launch.
