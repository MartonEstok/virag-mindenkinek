# Spec Delta

## Purpose

Defines the frame shared by every page of the Virág Mindenkinek website: header, navigation, wordmark, footer, contact details, language and search basics.

## ADDED Requirements

### Requirement: Hungarian language site
Every page SHALL be served in Hungarian, declare `lang="hu"`, and render all Hungarian accented characters (á, é, í, ó, ö, ő, ú, ü, ű) in every font used.

#### Scenario: Accents render in display and body fonts
- **WHEN** a visitor opens any page
- **THEN** headings and body text show ő and ű in the intended font, with no fallback glyphs

### Requirement: Sticky header with navigation
Every page SHALL show a header with the typeset wordmark "Virág Mindenkinek", links to Bolt, Szolgáltatások, Rólam, Folyamat and Kapcsolat, a cart indicator with the item count, and a "Kérj ajánlatot" button.

#### Scenario: Header stays reachable while scrolling
- **WHEN** the visitor scrolls down the homepage
- **THEN** the header remains available at the top of the viewport and its links scroll to or open the matching section or page

#### Scenario: Mobile menu
- **WHEN** the viewport is narrower than 1024 px
- **THEN** navigation collapses into a menu button that opens a full-screen menu with the same links

### Requirement: Footer with contact details
Every page SHALL end with a footer showing the wordmark, address (2370 Dabas, Bartók Béla út 46/B), opening hours (H–Szo 8:30–17:30), phone, email, social links and "Copyright © 2026 VIRÁG MINDENKINEK".

#### Scenario: Placeholder contact data is identifiable
- **WHEN** phone, email or social links have no confirmed client value
- **THEN** they come from a single content file where each placeholder is marked for client review

### Requirement: Search and sharing metadata
Every page SHALL have a unique Hungarian title and meta description, Open Graph image and title, and the homepage SHALL include LocalBusiness (Florist) structured data with the address and opening hours.

#### Scenario: Shared link preview
- **WHEN** the homepage URL is shared in a messaging app
- **THEN** the preview shows the page title, description and a flower image

### Requirement: Image credits
The site SHALL keep a credits list naming the source and author of every third-party or AI-generated image it uses.

#### Scenario: Every image is credited
- **WHEN** the credits list is compared with the images in the build
- **THEN** every image file has a matching entry
