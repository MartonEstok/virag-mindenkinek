# Spec Delta

## Purpose

Defines the animations and interactions that make the site feel premium and "flashy", and guarantees that they never block content, accessibility or mobile performance.

## ADDED Requirements

### Requirement: Intro sequence
On first visit in a browser session the site SHALL play a short intro (at most 2.5 seconds) in which the wordmark forms from petals and the hero is revealed; later page views in the same session SHALL skip it.

#### Scenario: Intro plays once per session
- **WHEN** the visitor navigates back to the homepage in the same session
- **THEN** no intro is shown

### Requirement: Scroll-driven reveals
Section headings, images and text blocks SHALL animate into view as they enter the viewport, the manifesto text SHALL fill in word by word with scroll, the pillars SHALL pin a cross-fading photo, the counters SHALL count up once, and the process steps SHALL move on a horizontal track on desktop.

#### Scenario: Counters animate once
- **WHEN** the counters enter the viewport a second time
- **THEN** they show their final values without counting again

### Requirement: Pointer interactions
On devices with a fine pointer the site SHALL show a custom cursor, magnetic buttons, image swap and tilt on product and service cards, and a cursor-reactive effect on the hero image.

#### Scenario: Touch devices skip pointer effects
- **WHEN** the site is used on a touch-only device
- **THEN** the custom cursor, magnetism, tilt and hero cursor effect are not active

### Requirement: Reduced motion
When the visitor's system requests reduced motion, the site SHALL skip the intro, smooth scrolling, pinning, parallax, WebGL and counting, and show all content with simple fades or instantly.

#### Scenario: Reduced motion setting
- **WHEN** `prefers-reduced-motion: reduce` is set
- **THEN** every section's content is visible and readable without any movement beyond opacity fades

### Requirement: Content never depends on animation
All text, links and forms SHALL be present in the HTML and usable if JavaScript fails or animations do not run.

#### Scenario: JavaScript disabled
- **WHEN** the homepage is loaded with JavaScript disabled
- **THEN** all copy is visible and all links work

### Requirement: Performance budget
The homepage SHALL reach a Lighthouse performance score of at least 90 on desktop and 75 on mobile, with Cumulative Layout Shift below 0.1.

#### Scenario: Lighthouse run
- **WHEN** Lighthouse is run on the built homepage
- **THEN** the scores and CLS meet the stated thresholds
