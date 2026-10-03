# Client portal design

Status: design direction for the client-only portal. Reference: the user's attached light CRM dashboard image. This file describes the portal's design, not the internal CRM's theme.

## Purpose and visual character

The portal should help a client answer four questions at a glance: What is underway? What is coming next? What has been delivered? What needs my response? It should feel composed, calm, and attentive, with the reference image's airy editorial dashboard, soft blue-to-cream background, rounded modular panels, compact top navigation, and selective cobalt, cyan, yellow and near-black accents. Use a light theme only; there is no dark-mode toggle or dark variant.

The reference image is visual guidance, not a data model. Its sales pipeline, revenue counters, contact profile, and internal task schedule do not belong in the client portal. Replace them with delivery status, milestones, reports, and client support tickets from the CRM.

## Layout

- **Desktop frame:** full-height light canvas, centered content with generous outer margins. A compact brand/header row carries the Ophanim identity, primary navigation, notifications only when backed by real events, and account menu. A quiet left rail may hold icon shortcuts at wide widths, echoing the reference without making unlabeled icons the sole navigation.
- **Overview grid:** a broad main column for the project/milestone story and a narrower side column for the contact's next action and communication. The most prominent element is the current project delivery panel, not a generic KPI row. Cards have soft 20–28 px radii, subtle borders and no heavy shadows.
- **Project detail:** project title/status at top; ordered milestone progress below; each milestone expands to published deliverables. Do not show CRM start dates, target dates, or milestone due dates.
- **Deliverable detail:** readable content area plus a stable action panel for approval or revision request, version, published date, attachments, and conversation. A reason field is required for a revision request.
- **Mobile:** header compresses to brand, notifications and account; primary navigation becomes a labeled bottom bar or accessible menu. Cards form one column, milestone details remain fully readable, and decision controls remain visible without horizontal scrolling.
- **Timeline page:** keep the reference's compact, information-rich rhythm in a readable light layout. Put “Needs review” first and “Approved” second. Place requested changes and the milestone schedule after those two sections so active client decisions stay prominent.
- **Client messages:** provide a dedicated private client/project-manager conversation with live message updates and a typing cue. Keep it separate from support requests and the CRM's staff-only conversation. Reuse the exact CRM brand mark and DM Sans Variable heading face.

## Design tokens

| Token | Direction |
| --- | --- |
| Canvas | Pale blue-gray `#EDF2F7`, with a restrained blue-to-warm wash only across the overview background |
| Surface | Warm white `#FAFBF9` and cool pale blue `#E9F0F7` |
| Ink | Deep charcoal `#172127`; secondary `#5E6A70` |
| Primary | Cobalt `#3159E7` for actions and ready-for-review emphasis |
| Secondary accents | Cyan `#4C9BB3`, warm yellow `#F4E85A`, near-black `#172127` used sparingly for status or feature cards |
| Border | `#DCE4E8`, 1 px; avoid decorative dividers within every card |
| Radius | 12 px controls, 20 px cards, 28 px major panels, full pills for small status labels |
| Spacing | 4 px base; common steps 8, 12, 16, 24, 32, 48 px |
| Typography | DM Sans, matching the CRM's existing font; 28–36 px page headings, 16–18 px section titles, 16 px body text, and a 12 px minimum for labels and metadata |

Color never communicates status alone. Status pills include text and a consistent icon or shape. The yellow accent is reserved for a small number of items needing attention and must use dark ink for contrast.

## Components and content

- **Project card:** real project name, plain-language stage, and number of client-visible items. Avoid internal owner/assignee, dates, and internal task count.
- **Milestone row:** ordered number, title only when client-safe, and a visible progress state. Completion reflects approved published deliverables under the CRM's milestone logic; avoid claiming completion from an empty milestone.
- **Deliverable tile:** title, project, published date when available, version, type and a clear state label such as “Ready for your review”, “Changes requested”, or “Approved”. Never show internal due dates. If a status has no publication date, omit the date.
- **Next action panel:** one prominent decision or response at a time, with direct link to its detail. Never show invented metrics, revenue, or fake activity.
- **Report card:** reporting month, title, project when applicable, published date, and any private files attached to the published report.
- **Support:** create requests and read the message history of tickets created by the signed-in client contact. Replies return to the CRM support queue; internal project chat and internal notes stay private.
- **Messages:** show only client-facing chat messages for the active company. A live indicator, sender names, local timestamps, and ephemeral typing feedback make the conversation feel immediate; this page is not the support ticket queue.
- **Account panel:** signed-in contact and company. Show a company switcher only for contacts with multiple authorized links.

## States and interaction

- A first-time company with no published work gets a purposeful empty state explaining that approved work will appear here; provide a contact/support route only when available.
- Loading uses skeleton shapes that match the final layout. Errors show a retry action. A stale or offline state keeps previously loaded data labeled as such, disables decisions, and provides manual refresh.
- Publish and unpublish changes update lists after refetch; pending approval actions are disabled during submission. Stale-version responses explain that the work changed and prompt a refresh.
- Confirm an approval before submitting. Requesting changes opens a focused dialog with a required reason and clear submission result.
- Focus indicators remain visible; dialogs trap focus and close with Escape; all card actions have accessible labels. Touch targets are at least 44 px. Respect reduced motion; use only subtle transitions for expand/collapse and state changes.

## Acceptance for the visual build

At 1440 px, the first viewport must show a recognizable project delivery story and one clear client action, with the reference's airy modular rhythm. At 390 px, navigation, project status, and action remain legible without clipping. Both views use the same light palette. Every visible figure and activity item comes from authorized data or is explicitly labeled sample data in a development preview.
