# Ophanim Client Workspace

Separate, client-facing application for project delivery updates. The CRM remains the internal workspace. Client project data is loaded through the narrow `client_portal_workspace` RPC in `react-frontend/supabase/migrations/20261010100000_client_portal_workspace.sql`.

## Run the demo

```bash
pnpm install
pnpm dev
```

Open the Vite URL and select **Open interactive demo**. The sample Northstar Studio workspace includes projects, milestones, published and approved deliverables, reports, a sample download, and responsive navigation. Approvals and revision requests are stored only in this browser. Select **Exit demo** to clear the demo changes and return to sign-in; starting the demo again restores the sample workspace.

## Connect the CRM Supabase project

Copy `.env.example` to `.env.local` and set the same Supabase project URL and browser-safe publishable key used by the CRM. Never use a service-role key or Supabase personal access token as a Vite variable.

Before live client sign-in works, apply the portal migration and deploy the CRM's `invite-user` and `complete-client-password-setup` Edge Functions. Set the CRM Edge Function secret `CLIENT_PORTAL_URL` to the deployed portal origin. Add `${CLIENT_PORTAL_URL}/auth/callback` to Supabase Auth's redirect allowlist; the invitation function will reject client invites if the portal origin is missing or invalid. Configure the portal's Auth site URL as appropriate. The authenticated contact must have an active profile and a `client_users` link to an active, nonarchived company.

The portal reads company data and client-safe content through the migration's RPC and downloads files from the private `attachments` bucket only through attachment-row RLS. Internal project tasks, internal notes, internal project chat, and unapproved deliverables are not part of the portal API.

## Validate

```bash
pnpm lint
pnpm test
pnpm build
```

Demo mode needs no Supabase account. Live auth and row-level client isolation require the migration and Edge Functions deployed to the shared Supabase project; they are not changed by starting the Vite app.
