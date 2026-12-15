# Spec Delta

## Purpose

Gives couples and event organisers a way to describe their wedding or event and ask for a quote, which is the main call to action of the client's copy.

## ADDED Requirements

### Requirement: Inquiry form fields
The inquiry form SHALL ask for name, email, phone, occasion (Esküvő, Rendezvény, Egyéb), event date, venue and a free-text message, with name, email and message required.

#### Scenario: Form opens from any quote button
- **WHEN** the visitor selects "Kérj ajánlatot", "Vedd fel a kapcsolatot" or "Írd meg az elképzeléseidet"
- **THEN** the inquiry form is shown with focus on its first field

### Requirement: Inquiry validation
The form SHALL validate required fields and email format in the browser and show Hungarian error messages next to the affected fields.

#### Scenario: Invalid email
- **WHEN** the visitor submits with an email lacking "@"
- **THEN** an error appears under the email field and the form is not submitted

### Requirement: Inquiry confirmation
After a valid submission the form SHALL show a thank-you message. In this change no data SHALL be sent to any server; the sending endpoint is configurable for later.

#### Scenario: Valid submission
- **WHEN** the visitor submits a valid form
- **THEN** a thank-you message replaces the form and no network request carries the form data
