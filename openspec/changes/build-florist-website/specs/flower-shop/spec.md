# Spec Delta

## Purpose

Lets visitors browse placeholder bouquets and arrangements, add them to a cart and walk through a demonstration checkout, so the client can review the shop experience before real products and payment exist.

## ADDED Requirements

### Requirement: Placeholder product catalog
The shop page SHALL list at least 12 placeholder products, each with Hungarian name, short description, price in HUF, category and two photos. All product data SHALL come from one content file marked as placeholder.

#### Scenario: Catalog lists products
- **WHEN** the visitor opens the shop page
- **THEN** at least 12 product cards are shown with photo, name and price formatted like "12 900 Ft"

### Requirement: Category filter
The shop page SHALL let visitors filter products by category (Csokrok, Esküvő, Alkalmak, Szezonális, Kegyeleti) without a page reload, and show all products by default.

#### Scenario: Filter by category
- **WHEN** the visitor selects "Kegyeleti"
- **THEN** only products in that category are shown and the filter is marked active

#### Scenario: Kegyeleti shown calmly
- **WHEN** Kegyeleti products are shown
- **THEN** their cards use no playful hover motion

### Requirement: Product detail page
Each product SHALL have its own page with photo gallery, name, price, description, size options with their own price, a quantity selector, an optional card message (max 200 characters) and an "Kosárba" button.

#### Scenario: Size changes the price
- **WHEN** the visitor picks a different size
- **THEN** the displayed price updates to that size's price

### Requirement: Cart
The site SHALL keep a cart that persists across pages and reloads in the same browser, shows line items with size, quantity, card message and subtotal, and lets the visitor change quantity or remove items.

#### Scenario: Add to cart
- **WHEN** the visitor adds a product to the cart
- **THEN** the header cart count increases and a cart drawer opens showing the item

#### Scenario: Cart survives reload
- **WHEN** the visitor reloads the page
- **THEN** the cart still holds the same items

### Requirement: Demonstration checkout
The checkout SHALL collect delivery date, delivery or pickup choice, name, phone, email and address, validate required fields, and end with a confirmation screen stating that this is a demo and no order or payment was sent.

#### Scenario: Demo order confirmation
- **WHEN** the visitor completes checkout with valid data
- **THEN** a confirmation screen shows the order summary and a clear "demo" notice, and no data leaves the browser

#### Scenario: Missing required field
- **WHEN** the visitor submits checkout without a phone number
- **THEN** the form shows a Hungarian error next to the phone field and does not continue
