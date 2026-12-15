# Spec Delta

## Purpose

Defines what the homepage shows and how the client's existing Hungarian copy, new placeholder copy and placeholder figures are presented.

## ADDED Requirements

### Requirement: Client copy used verbatim
The homepage SHALL use the text of `docs/source-copy/current-site.txt` word for word, with only broken-ligature fixes (for example "figyelünk", "figyelem", "finomhangolás"), and SHALL NOT reuse any design or structure of the old site.

#### Scenario: Copy check
- **WHEN** each homepage text block taken from the old site is compared with the source text
- **THEN** the wording matches except for the documented ligature fixes

### Requirement: Hero section
The homepage SHALL open with a full-screen hero showing the H1 "Virágdekorációk esküvőre, rendezvényre és a fontos alkalmakra", its subline, a "Kérj ajánlatot" button to the inquiry form, a "Bolt" button to the shop, and a proof row (years in the trade, rating, Dabas).

#### Scenario: Both calls to action visible on load
- **WHEN** the homepage finishes loading on a 1440×900 or 390×844 viewport
- **THEN** the H1, the "Kérj ajánlatot" button and the "Bolt" button are visible without scrolling

### Requirement: Manifesto section
The homepage SHALL present the two intro paragraphs ("A virágdekoráció akkor működik igazán jól…" and "Esküvőknél a személyes részletekre…") as a large-type statement section.

#### Scenario: Manifesto follows the hero
- **WHEN** the visitor scrolls past the hero
- **THEN** the manifesto text is the next content section

### Requirement: Featured services limited to two
The "Kiemelt Szolgáltatásaink" section SHALL show exactly two services, Esküvő and Rendezvény, each with a photo and a short description, followed by the existing intro line and the "Vedd fel a kapcsolatot" link.

#### Scenario: Only two services listed
- **WHEN** the visitor views the services section
- **THEN** exactly two service cards are shown, Esküvő and Rendezvény

### Requirement: Featured bouquets on the homepage
The homepage SHALL show a row of three featured shop products with photo, name, price and a link to the product page, plus a link to the full shop.

#### Scenario: Featured product opens its page
- **WHEN** the visitor selects a featured bouquet
- **THEN** that product's detail page opens

### Requirement: Quality pillars
The homepage SHALL present the four pillars (Finom arányok, harmonikus összkép; Szezonális választás, természetesebb hatás; Átgondolt részletek, kényelmesebb használat; Pontos szervezés, nyugodtabb előkészítés) with their full paragraphs.

#### Scenario: All four pillars present
- **WHEN** the visitor scrolls through the pillars section
- **THEN** all four headings and paragraphs are shown in the source order

### Requirement: Lorem ipsum replaced
The site SHALL NOT contain any lorem ipsum text. The old "Átgondolt részletek" placeholder block SHALL be replaced with new Hungarian copy written in the client's voice and stored as a marked placeholder in the content file.

#### Scenario: No lorem ipsum in the build
- **WHEN** the built site is searched for "lorem" and "ipsum"
- **THEN** no match is found

### Requirement: About section with counters
The homepage SHALL show the "Rólam – Személyes figyelem, biztos szakmai kéz" text with a portrait and four counters: Éve a szakmában, Elkészült dekoráció, Visszatérő ügyfél, Szál virág. Counter values SHALL be non-zero placeholders kept in the content file and marked for client confirmation.

#### Scenario: Counters never show zero
- **WHEN** the counters have finished displaying
- **THEN** each shows its placeholder value, none shows 0

### Requirement: Process section
The homepage SHALL show "Így tudunk együtt dolgozni – A közös munka menete" with its four numbered steps and full texts, followed by a "Kérj ajánlatot" button.

#### Scenario: Steps in order
- **WHEN** the visitor goes through the process section
- **THEN** the steps appear in order 1 to 4: Kapcsolatfelvétel, Tervezés és ajánlatadás, Előkészítés és finomhangolás, Kivitelezés

### Requirement: Closing call to action
The homepage SHALL end, before the footer, with "Természetes szépség, átgondolt jelenlét", its two paragraphs and the "Írd meg az elképzeléseidet" button that opens the inquiry form.

#### Scenario: Closing button opens the form
- **WHEN** the visitor selects "Írd meg az elképzeléseidet"
- **THEN** the inquiry form is shown
