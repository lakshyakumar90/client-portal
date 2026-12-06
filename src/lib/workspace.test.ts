// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { demoWorkspace, resetDemoState } from '../data/demo'
import { createSupportTicket, loadDemoWorkspace, loadWorkspace, replyToSupportTicket, submitDecision } from './workspace'

afterEach(() => {
  resetDemoState()
  vi.restoreAllMocks()
})

describe('client workspace', () => {
  it('loads client-visible sample projects, deliverables, and reports', () => {
    const workspace = loadDemoWorkspace()

    expect(workspace.projects).toHaveLength(2)
    expect(workspace.deliverables.some((item) => item.status === 'published')).toBe(true)
    expect(workspace.deliverables.some((item) => item.status === 'approved')).toBe(true)
    expect(workspace.reports.every((report) => report.id.startsWith('report-'))).toBe(true)
    expect(workspace.reports.some((report) => report.attachments.some((file) => file.file_name === 'October-project-summary.txt'))).toBe(true)
    expect(workspace.milestones.every((milestone) => milestone.deliverable_count > 0)).toBe(true)
  })

  it('persists revision feedback and updates the visible milestone progress', async () => {
    const updated = await submitDecision('demo', null, demoWorkspace, 'del-4', 'client_changes_requested', 'Please adjust the heading.')

    expect(updated.deliverables.find((item) => item.id === 'del-4')).toMatchObject({
      status: 'client_changes_requested',
      client_response_note: 'Please adjust the heading.',
    })
    expect(updated.milestones.find((item) => item.id === 'milestone-2')).toMatchObject({
      deliverable_count: 2,
      approved_count: 0,
    })
    expect(loadDemoWorkspace().deliverables.find((item) => item.id === 'del-4')?.status).toBe('client_changes_requested')

    const approved = await submitDecision('demo', null, loadDemoWorkspace(), 'del-5', 'approved')
    expect(approved.milestones.find((item) => item.id === 'milestone-2')?.approved_count).toBe(1)
  })

  it('uses the CRM workspace and response RPC contract for live data', async () => {
    const liveWorkspace = {
      ...demoWorkspace,
      selected_client_id: 'client-1',
      projects: demoWorkspace.projects.map((project) => ({ ...project, start_date: '2026-08-12', due_date: '2026-10-28' })),
      milestones: demoWorkspace.milestones.map((milestone) => ({ ...milestone, due_date: '2026-10-16' })),
      deliverables: demoWorkspace.deliverables.map((deliverable) => ({ ...deliverable, due_date: '2026-10-08' })),
    }
    const rpc = vi.fn()
      .mockResolvedValueOnce({ data: liveWorkspace, error: null })
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: liveWorkspace, error: null })
    const client = { rpc } as unknown as SupabaseClient

    const loaded = await loadWorkspace(client, 'client-1')
    expect(loaded.projects[0]).not.toHaveProperty('start_date')
    expect(loaded.projects[0]).not.toHaveProperty('due_date')
    expect(loaded.milestones[0]).not.toHaveProperty('due_date')
    expect(loaded.deliverables[0]).not.toHaveProperty('due_date')
    await submitDecision('live', client, loaded, 'del-4', 'approved')

    expect(rpc).toHaveBeenNthCalledWith(1, 'client_portal_workspace', { p_client_id: 'client-1' })
    expect(rpc).toHaveBeenNthCalledWith(2, 'client_portal_respond_to_deliverable', {
      p_deliverable_id: 'del-4',
      p_expected_version: 2,
      p_decision: 'approved',
      p_reason: null,
    })
    expect(rpc).toHaveBeenNthCalledWith(3, 'client_portal_workspace', { p_client_id: 'client-1' })
  })

  it('creates and replies to support requests and preserves them across demo reloads', async () => {
    const workspace = loadDemoWorkspace()
    const created = await createSupportTicket('demo', null, workspace, {
      subject: 'Launch asset question', description: 'Could you include a compressed image set?', projectId: 'project-brand',
    })
    expect(created.support_tickets[0]).toMatchObject({ subject: 'Launch asset question', status: 'open', project_name: 'Brand and digital experience' })
    expect(created.support_tickets[0].messages[0]).toMatchObject({ body: 'Could you include a compressed image set?', from_client: true })
    const replied = await replyToSupportTicket('demo', null, created, created.support_tickets[0].id, 'Thanks for the update.')
    expect(replied.support_tickets[0].messages.at(-1)).toMatchObject({ body: 'Thanks for the update.', from_client: true })
    expect(loadDemoWorkspace().support_tickets[0].messages).toHaveLength(2)
  })

  it('uses isolated CRM support ticket RPCs for live create and reply', async () => {
    const liveWorkspace = { ...demoWorkspace, selected_client_id: 'client-1' }
    const rpc = vi.fn()
      .mockResolvedValueOnce({ data: 'ticket-new', error: null })
      .mockResolvedValueOnce({ data: liveWorkspace, error: null })
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: liveWorkspace, error: null })
    const client = { rpc } as unknown as SupabaseClient
    await createSupportTicket('live', client, liveWorkspace, { subject: 'Access question', description: 'Where can I find the launch report?' })
    await replyToSupportTicket('live', client, liveWorkspace, 'ticket-demo-1', 'Thank you')
    expect(rpc).toHaveBeenNthCalledWith(1, 'client_portal_create_support_ticket', {
      p_client_id: 'client-1', p_subject: 'Access question', p_description: 'Where can I find the launch report?', p_project_id: null, p_category: 'general',
    })
    expect(rpc).toHaveBeenNthCalledWith(3, 'client_portal_reply_support_ticket', { p_ticket_id: 'ticket-demo-1', p_body: 'Thank you' })
  })
})
