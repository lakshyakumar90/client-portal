---
name: Ophanim client workspace
description: Compact navigation and quiet record planes around client review decisions
colors:
  canvas: "#f5f5f8"
  surface: "#fff"
  ink: "#22242d"
  muted: "#626878"
  line: "#e6e7ed"
  blue: "#4264df"
  blue-weak: "#eef1ff"
  nav-active: "#252832"
  primary-hover: "#3657cf"
  status-green-bg: "#edf7f1"
  status-green-text: "#38734e"
  status-blue-bg: "#eff2ff"
  status-blue-text: "#405bb4"
  status-yellow-bg: "#fff7df"
  status-yellow-text: "#8b6922"
typography:
  headline:
    fontFamily: "DM Sans Variable, DM Sans, Arial, sans-serif"
    fontSize: "clamp(23px, 2vw, 28px)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-.03em"
  body:
    fontFamily: "DM Sans Variable, DM Sans, Arial, sans-serif"
    fontSize: "12px"
  label:
    fontFamily: "DM Sans Variable, DM Sans, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 500
rounded:
  badge: "5px"
  control: "6px"
  filter: "9px"
  record: "10px"
  panel: "12px"
  dialog: "12px"
spacing:
  control-gap: "8px"
  collection-row-gap: "14px"
  collection-column-gap: "18px"
  desktop-gutter: "28px"
components:
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "#fff"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  button-outline:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.control}"
  record-plane:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.record}"
  filter-rail:
    backgroundColor: "{colors.surface}"
    width: "210px"
    rounded: "{rounded.filter}"
---
# Design System: Ophanim client workspace

## Overview

**Creative North Star: "The compact working frame"**

A compact operating frame around the real work. The user-selected Tanjim FlowAI video and CloseCRM references establish pale lavender-neutral canvas, quiet white planes, dense navigation, thin separators and restrained blue actions. Ophanim's existing logo and DM Sans remain the identity.

The client workspace gives review decisions and published work room to breathe. This is a light-only application; its shell and collection grammar relate to the CRM without exposing internal work.

**Key Characteristics:**
- Compact contextual navigation
- Search, optional filter rail and uninterrupted record plane
- Charcoal selected navigation; blue primary actions
- Quick, subtle motion with reduced-motion alternatives

This scan replaces the obsolete design direction as part of the user-authorized redesign (2026-10-29). Sources: `src/workspace.css` (final cascade), `src/index.css` (font and inherited base styles), `src/components/PortalShell.tsx`, `src/components/CollectionWorkspace.tsx`, `src/components/FilterSegments.tsx`, `src/components/DeliverableRow.tsx`, `src/pages/Deliverables.tsx`; durable identity constraints: `PRODUCT.md`; selected direction: `.impeccable/surfaces/workspace.md`. Reference analysis is recorded in `../react-frontend/docs/workspace-video-reference.md`.

Inspected `.impeccable/review/deliverables-desktop.png` and `deliverables-mobile.png`; additional drawer and review captures are in the same directory. These captures use portal demo content. They demonstrate layout and sample interactions, not authenticated company scope or live authorization.

## Colors

Primary blue identifies consequential actions and interactive emphasis. Pale lavender neutrals separate canvas, content and borders without a decorative wash. Frontmatter values are normative and come from the shipping screen cascade.

**The Action Blue Rule.** Keep blue for action and emphasis; selected sidebar rows use the final charcoal treatment.

The portal uses light surfaces only. Green, blue, yellow and neutral status tints pair with explicit labels. Legacy theme colors in `src/index.css` are not the workspace palette.

## Typography

Use DM Sans Variable with DM Sans/Arial/sans-serif fallbacks. Headings are restrained and medium-weight; compact body and metadata text support scanning. Page headings reduce to 25px on mobile. Section titles are 14px and project/review headings are 18px. Mobile search and text inputs use 16px to avoid input zoom.

## Layout

Desktop navigation is fixed at 218px, narrowing to 202px at 1120px. The fixed header is 61px; demo mode adds a 33px banner. Content has 28px horizontal gutters and a 1536px maximum width. At 760px and below, navigation becomes a left drawer (min(290px,86vw)), the header becomes 56px, and a labeled five-item bottom bar reserves safe-area space. Content uses 18px horizontal gutters.

Collections use a 210px optional filter rail above 760px, with 14px row and 18px column gaps. The rail is sticky at 115px and scrolls internally. On mobile, filters use a native modal dialog (min(330px,100vw - 30px)) with a Show results control and focus returned to the toggle. Search moves to the first row; the four status segments become a two-column grid. Deliverable tables reflow into stacked record rows with version beside project metadata; desktop date/project columns are selectively hidden. Review detail becomes one column with sticky links to comments and decisions; those links account for the demo banner.

## Elevation & Depth

Resting panels and record planes are flat, separated by fill and thin borders. Shadows distinguish floating menus, sheets and dialogs. Menus use `0 16px 40px rgb(35 40 70 / 13%)`; the filter drawer uses `12px 0 40px rgb(20 25 50 / 14%)` and a 4px blurred backdrop.

**The Flat Record Rule.** Record planes stay outlined and flat; elevation belongs to temporary overlays.

## Shapes

Use the extracted corner hierarchy: small status labels, 6px controls, moderately rounded collection/filter planes and softly cornered panels. Avoid restoring the superseded 20–28px major-card language. Avatars remain circular; tabs and compact row actions use smaller corners appropriate to their density.

## Components

Buttons use compact blue primary, white outlined and quiet variants; portal primary hover is the extracted primary-hover token. Controls are 36px by default and main touch controls grow to 42px on mobile. Search has a neutral stroke, a blue focus border and pale 3px focus outline.

Navigation uses labeled icons, company context and a persistent account footer. Its selected item is charcoal with white text; counts remain small and legible. Status labels use restrained tinted backgrounds, a thin current-color border and explicit text.

Panels group distinct review or progress content. Record collections share `CollectionWorkspace`; `FilterSegments` exposes pressed state and a moving desktop indicator. Deliverable record planes have 40px header rows and 15px cell padding.

Review controls in `src/pages/Deliverables.tsx` confirm approval inline before submission. Request a change reveals an inline form, requiring a trimmed reason of at least 5 characters and limiting input to 1,000 characters. Preserve version checks and stale/pending handling in the application data flow. Published content and attachments remain the main reading surface; a review panel holds the decision, version and history. Never substitute internal tasks for client-visible progress.

Controls respond in 120ms. Route content enters once in 200ms with a slight fade and 5px vertical movement. Tabs move in 180ms; disclosures use 160ms. Use `cubic-bezier(.16,1,.3,1)` for entry. Reduced motion removes spatial entry, tab movement and active-button translation; do not add decorative motion.

## Do's and Don'ts

- Do retain the Ophanim logo, DM Sans and blue primary actions.
- Do reuse collection controls and preserve visible search when filters close.
- Do pair status color with readable text and preserve keyboard focus.
- Do preserve existing business actions, permissions, dates and URLs.

- Don't restore the obsolete large rounded cards or gradient dashboard world.
- Don't add camera zoom, looping decoration or shadows to resting record planes.
- Don't infer authenticated access or authorization from demo or fixture screenshots.
