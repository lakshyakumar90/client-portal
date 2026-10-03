# Client portal implementation plan

Status: implementation and release checklist, 2026-10-03. The client portal, interactive demo, CRM provisioning flow, scoped workspace/decision/support migration, and first-password Edge Function are implemented in the workspace. Portal tests/lint/build pass; 15 focused CRM provisioning and redirect tests and the CRM typecheck pass. The portal workspace suite covers demo persistence, milestone progress, decisions, and live RPC contracts. Browser checks cover all six portal routes at 320, 360, 390, 768, 1024, and 1440 px; mobile support create/reply and 44 px touch targets also pass without horizontal overflow or page errors. The migration has not been applied: Docker is unavailable locally, and the current CLI account cannot inspect the linked Supabase project. Live auth, storage, cross-client RLS, and deployment remain release gates.

## Implementation status

- **Implemented:** light responsive client portal; email/password, recovery, first-password setup, sign-out; client-only projects, visible milestones, published reports and deliverables; client approval/change requests; short-lived signed attachment downloads for deliverables and reports; CRM support tickets and replies; local demo workspace with persisted decisions and support conversations.
- **Implemented in CRM:** optional contact name/email and temporary password on client creation, server-side account/link creation, partial-failure retry, secure invite-link display, portal-origin magic-link redirect, and forced password change metadata.
- **Implemented in CRM Supabase source:** authenticated workspace RPC, active client contact membership checks, safe published-data projection, guarded decision and support RPCs, client-scoped support policies, attachment-row RLS, scoped Storage object selection, and the password setup Edge Function.
- **Implemented in portal/CRM source:** client-facing timeline ordered as Needs review, Approved, then remaining work; CRM header logo and DM Sans Variable; outside-click/Escape dismissal for header menus; a separate client portal chat stream with Realtime message events and private typing broadcasts, surfaced in the CRM client detail alongside the explicitly staff-only conversation. Client views expose publication dates only; CRM project, milestone, and deliverable due dates stay private.
- **Verified locally:** portal lint/build; CRM focused client tests; browser review across overview, projects, reports, deliverable response states, account, desktop and mobile.
- **Release gates:** apply and lint migration in an isolated Supabase environment; deploy both Edge Functions and set `CLIENT_PORTAL_URL`; allowlist its `/auth/callback` URL in Supabase Auth; test two-client allow/deny access, suspended contacts, unpublished items and guessed storage paths; verify recovery/first-password flow with real Auth; set the portal's public environment; deploy the portal.
- The CRM's internal project chat remains private; portal support uses the CRM support-ticket queue.
- **New migration pending:** `20261011120000_client_portal_realtime_chat.sql` adds the dedicated client-facing message table and limits reads, writes, and private typing broadcasts to active client contacts and project managers. Apply it only after project access and the DB password are available; verify policy behavior in the linked project before inviting a client.

## Goal and boundary

Build the client-facing application in `client-portal/`, using the same Supabase project as `react-frontend/`. A signed-in client contact sees only their own client company's published work and can respond to it. The CRM Clients page remains an internal account-management and communications workspace. Internal project tasks, notes, team chat, draft work, finance, HR, and other clients' records must never enter the portal data path.

## Existing CRM contracts

| Concern | Existing source | Portal interpretation |
| --- | --- | --- |
| Client company and contacts | `clients`, `client_users`; `useCreateClient` inserts only `clients` | Provision a company and at least one contact as distinct records. Support multiple contacts per company. |
| Contact authentication | `invite-user` Edge Function accepts `client_id` and optional `temp_password`, creates Auth user/profile/client link, and returns an invite link and `temp_password_set` | Reuse this server function from the internal CRM. Do not create Auth users or handle a service role key in the portal. |
| Projects | `projects.client_id`, project lifecycle and dates | Show only projects for the signed-in contact's linked client company, with client-safe fields. |
| Milestones | `project_milestones` with due date, status, position/offset | Show a client-safe timeline derived from visible published deliverables. A milestone must not leak draft names or counts. |
| Deliverables | `client_deliverables` with status, publication time, version, due date, description, files/links, review reason and client response fields | Show `published` work for review and retained `approved` work in history; define an explicit publication history rule for other states. |
| Reports | `client_reports` with review/publish lifecycle | Show only `published` reports. |
| Files | `attachments` and private Storage | Offer short-lived signed downloads for published deliverables and reports only after attachment and parent-record access checks. |
| Client communications | Support tickets and messages exist in the CRM | Portal support uses the CRM ticket queue. Portal chat uses `client_portal_messages`, a dedicated stream readable only by the active client contacts and project managers; it does not expose staff-only `conversations` or `project_messages`. |

The new tracked migration provides the portal's narrow read/response RPCs, limits client response fields, restricts direct client report reads to published reports, and scopes attachment rows and Storage objects. It still needs migration linting and positive/negative access tests in a Supabase test project before release.

## Delivery phases

### 1. Verify the database contract

- Compare the connected Supabase project's applied migrations, table columns, Auth settings, Storage buckets, and Edge Function deployment with the checked-in schema. Use the supplied personal access token only in a local, nonlogged environment for read-only inspection; never put it in a Vite variable, source file, migration, test fixture, commit, or browser request.
- Resolve any drift in tracked migrations. Regenerate the portal's database types from the verified schema.
- Record whether a contact may belong to more than one client company. If so, add an explicit client switcher backed by linked `client_users` rows; otherwise select the single link automatically.

### 2. Provision client accounts from the CRM

- Extend the internal client creation flow so an authorized Admin can enter company details and a primary contact name/email, with an optional temporary password. Keep creating a company possible without a contact when the form explicitly says access is not yet enabled.
- Create the company first, then call `invite-user` with its `client_id`. Handle partial failure visibly: leave the company record intact, show that portal access was not provisioned, and provide a retry action. Do not silently claim success. Client magic links redirect to the server-configured `CLIENT_PORTAL_URL` callback; the function fails clearly when it is unset.
- Expose contact management on internal Client Detail: invite another contact, view invite/active state, resend or reset access, suspend/remove access, and audit these actions. Prevent privileged CRM role assignment to client contacts.
- Keep the temporary password out of storage, logs, API responses, and email. When the authorized CRM user explicitly sets a temporary password, hold it only in the successful invite dialog, show it once with the contact email, and clear it when the dialog closes; offer copying through the secure CRM session. The client invitation sets a server-owned first-password flag, and the portal Edge Function verifies the client link before clearing it. Recovery and signed-in password updates use Supabase Auth; verify both against a test project.
- Ensure invited contacts have a portal-eligible active profile and `client_users` link without granting internal CRM access. Revisit any CRM sign-in gate that currently assumes a department or employee role for every active user.

### 3. Establish the client authorization boundary

- Add a server-owned `is_active_client_contact`/client-membership helper (names illustrative) based on `auth.uid()`, active profile state, same organization, nonarchived client and `client_users`. Do not accept a client ID from the browser as proof of access.
- Add narrow `SELECT` policies or security-definer read RPCs for client-safe project fields, published deliverables, published reports, visible milestones, comments, conversations, tickets, and attachment metadata. Where a table mixes internal and client fields, use an explicit projection/RPC rather than `select('*')`.
- Make decision and comment writes go through guarded RPCs/Edge Functions. A decision must atomically verify client link, current `published` status, expected version, and allowed transition to `approved` or `client_changes_requested`; record actor, timestamp, reason, and audit event. It must fail cleanly on stale versions or withdrawn publication.
- Make direct table writes and storage access incapable of bypassing those checks. Add negative tests for cross-client IDs, draft/unpublished rows, archived clients, suspended contacts, malformed IDs, and guessed file paths.
- Separate the portal contact role from employee/manager permission grants; route access should be enforced by RLS and server operations, with UI guards as a second layer.

### 4. Build the portal shell and authentication

- Keep the existing React + TypeScript + Vite app. Add Supabase client, router, TanStack Query, validated forms, generated database types, and feature folders for auth, projects, delivery, reports, messages/support, and shared UI.
- Implement email/password sign-in, invitation/recovery callback, first-password change, forgot-password, sign-out, expired-session handling, and a clear denied/suspended state. Restore sessions without flashing client data before membership is checked.
- Use the light-only visual system in `design.md`. Build desktop and mobile navigation, keyboard access, loading/empty/error/offline states, and a manual refresh control.

### 5. Build the client workspace

1. **Overview:** active projects, next visible milestone, deliverables awaiting a decision, recent published work, latest published report, and recent client-safe conversation activity. Counts come from visible records only.
2. **Projects:** client-safe project summaries; project detail with ordered milestones, published deliverables, dates, and progress derived from those visible deliverables. No internal task status or hidden-work count.
3. **Deliverables:** list/detail, type-specific content, private files/links, version and publication date, comments, approve and request-changes actions. Preserve an audit-friendly history after response.
4. **Reports:** published monthly/client reports, optional project filter, report attachments and readable long-form view.
5. **Support:** create and follow up on client-owned tickets in the CRM support queue. Never surface internal `project_messages`, `conversations`, or internal Client Detail notes.
6. **Account:** contact identity, company context, password change and sign-out. Client company legal/billing data remains read-only unless a specific safe edit workflow is added.

### 6. Verify and release

- Test first invitation, existing-email conflict, temp-password first login, reset, suspended access, multiple contacts, company switch if applicable, and logout/session expiry.
- Test each publish/unpublish/review transition against what the portal can read immediately, including a direct Supabase request from a second client account. Verify private file authorization independently from UI links.
- Run portal build/lint and meaningful route/component tests. Run CRM tests for the changed client-creation flow and migration/RLS tests for both positive and negative access cases.
- Visually inspect desktop and mobile against `design.md`, including long titles, no projects, many milestones, and keyboard focus. Release only after a database migration and portal deployment are both ready; no database changes are part of this planning step.

## Decisions to confirm during implementation

- Whether a contact can represent several client companies. The schema permits multiple `client_users` links; the UI should support it if real accounts use it.
- Whether clients should see previously approved deliverables after they leave `published` status, and whether withdrawn/unpublished items remain in their history. Current status alone cannot express both decision and publication history cleanly.
- Whether report attachments should be included in the first portal release. Support is implemented through the scoped CRM ticket workflow.
- The portal's public URL and invite/recovery redirect URLs for Supabase Auth.
