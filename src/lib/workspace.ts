import type { SupabaseClient } from '@supabase/supabase-js'
import { demoWorkspace, readDemoState, writeDemoState, readDemoChatMessages, writeDemoChatMessages } from '../data/demo'
import type { PortalWorkspace, PortalSupportTicket } from '../types'

export type PortalMode = 'demo' | 'live'

function removeInternalDates(rows: unknown) {
  if (!Array.isArray(rows)) return rows
  return rows.map((row) => {
    if (!row || typeof row !== 'object') return row
    const clientSafe = { ...(row as Record<string, unknown>) }
    delete clientSafe.start_date
    delete clientSafe.due_date
    return clientSafe
  })
}

export async function loadWorkspace(client: SupabaseClient, clientId?: string): Promise<PortalWorkspace> {
  const { data, error } = await client.rpc('client_portal_workspace', { p_client_id: clientId ?? null })
  if (error) throw error
  if (!data || typeof data !== 'object') throw new Error('Your client workspace could not be loaded.')
  const workspace = data as PortalWorkspace & Record<string, unknown>
  return {
    ...workspace,
    projects: removeInternalDates(workspace.projects) as PortalWorkspace['projects'],
    milestones: removeInternalDates(workspace.milestones) as PortalWorkspace['milestones'],
    deliverables: removeInternalDates(workspace.deliverables) as PortalWorkspace['deliverables'],
  }
}

export function loadDemoWorkspace(): PortalWorkspace {
  const workspace = { ...demoWorkspace, ...(readDemoState() ?? {}) }
  const visible = workspace.deliverables.filter((item) => ['published', 'approved', 'client_changes_requested'].includes(item.status))
  return {
    ...workspace,
    milestones: workspace.milestones.flatMap((milestone) => {
      const items = visible.filter((item) => item.milestone_id === milestone.id)
      return items.length ? [{
        ...milestone,
        deliverable_count: items.length,
        approved_count: items.filter((item) => item.status === 'approved').length,
      }] : []
    }),
  }
}

export async function submitDecision(
  mode: PortalMode,
  client: SupabaseClient | null,
  workspace: PortalWorkspace,
  deliverableId: string,
  decision: 'approved' | 'client_changes_requested',
  reason = '',
): Promise<PortalWorkspace> {
  if (mode === 'demo') {
    const deliverables = workspace.deliverables.map((item) => item.id === deliverableId
      ? { ...item, status: decision, client_response_note: decision === 'client_changes_requested' ? reason.trim() : null }
      : item)
    writeDemoState({ deliverables })
    const item = workspace.deliverables.find((row) => row.id === deliverableId)
    if (item) writeDemoChatMessages([...readDemoChatMessages(), {
      id: crypto.randomUUID(), sender_profile_id: 'demo-client', body: decision === 'approved' ? 'Approved this deliverable.' : reason.trim(),
      created_at: new Date().toISOString(), author_name: workspace.contact_name, attachments: [],
      event_kind: decision === 'approved' ? 'deliverable_approved' : 'deliverable_changes_requested',
      related_deliverable_id: item.id, related_version: item.version, deliverable_title: item.title, project_name: item.project_name,
    }])
    return loadDemoWorkspace()
  }
  if (!client) throw new Error('Supabase is not configured.')
  const reviewed = workspace.deliverables.find((item) => item.id === deliverableId)
  if (!reviewed) throw new Error('This deliverable is no longer in your workspace. Refresh and try again.')
  const { error } = await client.rpc('client_portal_respond_to_deliverable', {
    p_deliverable_id: deliverableId,
    p_expected_version: reviewed.version,
    p_decision: decision,
    p_reason: reason.trim() || null,
  })
  if (error) throw error
  return loadWorkspace(client, workspace.selected_client_id)
}

export async function createSupportTicket(
  mode: PortalMode,
  client: SupabaseClient | null,
  workspace: PortalWorkspace,
  input: { subject: string; description: string; projectId?: string | null; category?: string },
): Promise<PortalWorkspace> {
  const subject = input.subject.trim()
  const description = input.description.trim()
  if (subject.length < 3 || subject.length > 300) throw new Error('Use a subject between 3 and 300 characters.')
  if (description.length < 5 || description.length > 5000) throw new Error('Describe your request in 5 to 5,000 characters.')
  if (input.projectId && !workspace.projects.some((project) => project.id === input.projectId)) {
    throw new Error('Choose a project in your workspace.')
  }

  if (mode === 'demo') {
    const now = new Date().toISOString()
    const ticket: PortalSupportTicket = {
      id: `ticket-demo-${Date.now()}`, project_id: input.projectId ?? null,
      project_name: workspace.projects.find((project) => project.id === input.projectId)?.name ?? null,
      subject, description, category: input.category ?? 'general', priority: 'medium', status: 'open',
      created_at: now, updated_at: now,
      messages: [{ id: `ticket-message-${Date.now()}`, body: description, created_at: now, author_name: workspace.contact_name, from_client: true }],
    }
    const support_tickets = [ticket, ...workspace.support_tickets]
    writeDemoState({ support_tickets })
    return { ...workspace, support_tickets }
  }

  if (!client) throw new Error('Supabase is not configured.')
  const { error } = await client.rpc('client_portal_create_support_ticket', {
    p_client_id: workspace.selected_client_id,
    p_subject: subject,
    p_description: description,
    p_project_id: input.projectId ?? null,
    p_category: input.category ?? "general",
  })
  if (error) throw error
  return loadWorkspace(client, workspace.selected_client_id)
}

export async function replyToSupportTicket(
  mode: PortalMode,
  client: SupabaseClient | null,
  workspace: PortalWorkspace,
  ticketId: string,
  body: string,
): Promise<PortalWorkspace> {
  const text = body.trim()
  if (text.length < 1 || text.length > 5000) throw new Error('Write a reply between 1 and 5,000 characters.')
  const ticket = workspace.support_tickets.find((item) => item.id === ticketId)
  if (!ticket) throw new Error('This support request is not available in your workspace.')
  if (ticket.status === 'closed') throw new Error('This support request is closed. Open a new request if you still need help.')

  if (mode === 'demo') {
    const now = new Date().toISOString()
    const support_tickets = workspace.support_tickets.map((item) => item.id === ticketId
      ? { ...item, status: 'open' as const, updated_at: now, messages: [...item.messages, { id: `ticket-message-${Date.now()}`, body: text, created_at: now, author_name: workspace.contact_name, from_client: true }] }
      : item)
    writeDemoState({ support_tickets })
    return { ...workspace, support_tickets }
  }

  if (!client) throw new Error('Supabase is not configured.')
  const { error } = await client.rpc('client_portal_reply_support_ticket', {
    p_ticket_id: ticketId,
    p_body: text,
  })
  if (error) throw error
  return loadWorkspace(client, workspace.selected_client_id)
}
