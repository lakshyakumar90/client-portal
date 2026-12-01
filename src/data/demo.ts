import type { PortalWorkspace } from '../types'

export const demoWorkspace: PortalWorkspace = {
  organization_id: 'demo-org',
  clients: [{ id: 'demo-northstar', name: 'Northstar Studio' }],
  selected_client_id: 'demo-northstar',
  contact_name: 'Eva Robinson',
  contact_email: 'eva@northstar.studio',
  projects: [
    { id: 'project-brand', name: 'Brand and digital experience', status: 'active' },
    { id: 'project-content', name: 'Launch content system', status: 'active' },
  ],
  milestones: [
    { id: 'milestone-1', project_id: 'project-brand', title: 'Brand foundations', position: 1, deliverable_count: 3, approved_count: 3 },
    { id: 'milestone-2', project_id: 'project-brand', title: 'Digital experience', position: 2, deliverable_count: 3, approved_count: 1 },
    { id: 'milestone-3', project_id: 'project-brand', title: 'Launch handoff', position: 3, deliverable_count: 2, approved_count: 0 },
    { id: 'milestone-4', project_id: 'project-content', title: 'Editorial direction', position: 1, deliverable_count: 2, approved_count: 1 },
    { id: 'milestone-5', project_id: 'project-content', title: 'Launch library', position: 2, deliverable_count: 2, approved_count: 0 },
  ],
  deliverables: [
    { id: 'del-1', project_id: 'project-brand', project_name: 'Brand and digital experience', milestone_id: 'milestone-1', title: 'Brand direction and moodboard', description: 'The visual principles, references, and creative direction for the Northstar identity.', kind: 'file', link_url: null, status: 'approved', published_at: '2026-09-04T12:00:00Z', version: 2, client_response_note: null, attachments: [{ id: 'demo-file-1', file_name: 'Northstar-brand-direction.txt', mime_type: 'text/plain', size_bytes: 8420, storage_path: 'demo', bucket: 'demo' }] },
    { id: 'del-2', project_id: 'project-brand', project_name: 'Brand and digital experience', milestone_id: 'milestone-1', title: 'Logo suite', description: 'Primary and responsive logo artwork with clear-space guidance.', kind: 'file', link_url: null, status: 'approved', published_at: '2026-09-12T12:00:00Z', version: 3, client_response_note: null, attachments: [] },
    { id: 'del-3', project_id: 'project-brand', project_name: 'Brand and digital experience', milestone_id: 'milestone-1', title: 'Colour and typography guide', description: 'The approved colour palette and type system for print and digital use.', kind: 'text', link_url: null, status: 'approved', published_at: '2026-09-18T12:00:00Z', version: 1, client_response_note: null, attachments: [] },
    { id: 'del-4', project_id: 'project-brand', project_name: 'Brand and digital experience', milestone_id: 'milestone-2', title: 'Homepage design', description: 'A responsive homepage concept for review, including desktop and mobile layouts.', kind: 'link', link_url: 'https://www.figma.com/', status: 'published', published_at: '2026-10-02T09:30:00Z', version: 2, client_response_note: null, attachments: [] },
    { id: 'del-5', project_id: 'project-brand', project_name: 'Brand and digital experience', milestone_id: 'milestone-2', title: 'Mobile experience', description: 'Navigation and key interaction patterns for smaller screens.', kind: 'file', link_url: null, status: 'published', published_at: '2026-10-02T10:00:00Z', version: 1, client_response_note: null, attachments: [] },
    { id: 'del-6', project_id: 'project-brand', project_name: 'Brand and digital experience', milestone_id: 'milestone-3', title: 'Website handoff notes', description: 'A concise guide to launch assets and handoff steps.', kind: 'text', link_url: null, status: 'published', published_at: '2026-10-02T10:30:00Z', version: 1, client_response_note: null, attachments: [] },
    { id: 'del-7', project_id: 'project-content', project_name: 'Launch content system', milestone_id: 'milestone-4', title: 'Voice and messaging guide', description: 'Messaging pillars, voice principles, and examples for the launch.', kind: 'file', link_url: null, status: 'approved', published_at: '2026-10-01T14:00:00Z', version: 2, client_response_note: null, attachments: [] },
    { id: 'del-8', project_id: 'project-content', project_name: 'Launch content system', milestone_id: 'milestone-4', title: 'Campaign headline options', description: 'Three directions for the launch campaign headline.', kind: 'text', link_url: null, status: 'published', published_at: '2026-10-02T08:00:00Z', version: 1, client_response_note: null, attachments: [] },
  ],
  reports: [
    { id: 'report-oct', project_id: 'project-brand', project_name: 'Brand and digital experience', title: 'October project update', body: 'Brand foundations are approved and the digital experience is moving into review. This month we refined the responsive homepage and prepared the first mobile interaction patterns. Next, we will incorporate your feedback and prepare the handoff materials.', month: '2026-10-01', published_at: '2026-10-02T08:30:00Z', attachments: [{ id: 'report-file-demo', file_name: 'October-project-summary.txt', mime_type: 'text/plain', size_bytes: 1840, storage_path: 'demo', bucket: 'demo' }] },
    { id: 'report-sep', project_id: null, project_name: null, title: 'September studio update', body: 'This month focused on aligning the brand direction and establishing the visual foundations for the next phase. Your feedback helped us settle the colour and type system.', month: '2026-09-01', published_at: '2026-09-30T08:30:00Z', attachments: [] },
  ],
  support_tickets: [
    {
      id: 'ticket-demo-1', project_id: 'project-brand', project_name: 'Brand and digital experience',
      subject: 'Question about the image handoff', description: 'Can the final image exports include a web-ready version?',
      category: 'general', priority: 'medium', status: 'waiting_on_client',
      created_at: '2026-10-01T09:00:00Z', updated_at: '2026-10-02T13:00:00Z',
      messages: [
        { id: 'ticket-message-demo-1', body: 'Can the final image exports include a web-ready version?', created_at: '2026-10-01T09:00:00Z', author_name: 'Eva Robinson', from_client: true },
        { id: 'ticket-message-demo-2', body: 'Yes. We’ll include optimized WebP and PNG exports with the handoff.', created_at: '2026-10-02T13:00:00Z', author_name: 'Maya Chen', from_client: false },
      ],
    },
  ],
}

const STORE_KEY = 'ophanim-client-portal-demo-v1'

export interface DemoChatMessage {
  id: string; sender_profile_id: string; body: string; created_at: string; author_name: string;
  attachments: { id: string; file_name: string; mime_type: string | null; size_bytes: number; storage_path: string; bucket: string }[];
  event_kind?: string; related_deliverable_id?: string | null; related_version?: number | null;
  deliverable_title?: string | null; project_name?: string | null; pinned_at?: string | null;
  pinned_by?: string | null; pinned_by_name?: string;
}

const starterChat: DemoChatMessage[] = [
  { id: 'demo-manager-1', sender_profile_id: 'demo-manager', body: 'Hi Eva, the new homepage direction is ready for your review. I’ve pinned the key handoff note so it’s easy to find later.', created_at: new Date(Date.now() - 3_600_000).toISOString(), author_name: 'Maya · Project manager', attachments: [], pinned_at: new Date(Date.now() - 3_500_000).toISOString(), pinned_by: 'demo-manager', pinned_by_name: 'Maya Chen' },
  { id: 'demo-comment-1', sender_profile_id: 'demo-manager', body: 'Could we see the hero with the shorter headline too?', created_at: '2026-10-02T11:15:00Z', author_name: 'Maya Chen · Project manager', attachments: [], event_kind: 'deliverable_comment', related_deliverable_id: 'del-4', related_version: 2, deliverable_title: 'Homepage design', project_name: 'Brand and digital experience' },
  { id: 'demo-review-1', sender_profile_id: 'demo-client', body: 'Approved this deliverable.', created_at: '2026-10-01T14:30:00Z', author_name: 'Eva Robinson', attachments: [], event_kind: 'deliverable_approved', related_deliverable_id: 'del-1', related_version: 2, deliverable_title: 'Brand direction and moodboard', project_name: 'Brand and digital experience' },
]

export function readDemoState(): Partial<Pick<PortalWorkspace, 'deliverables' | 'support_tickets'>> | null {
  try {
    const stored = localStorage.getItem(STORE_KEY)
    return stored ? JSON.parse(stored) as Pick<PortalWorkspace, 'deliverables'> : null
  } catch {
    return null
  }
}

export function readDemoChatMessages(): DemoChatMessage[] {
  try {
    const stored = localStorage.getItem(STORE_KEY)
    const messages = stored ? (JSON.parse(stored) as { chat_messages?: DemoChatMessage[] }).chat_messages : null
    return messages ?? starterChat
  } catch { return starterChat }
}

export function writeDemoChatMessages(chatMessages: DemoChatMessage[]) {
  try {
    const stored = localStorage.getItem(STORE_KEY)
    const state = stored ? JSON.parse(stored) as Record<string, unknown> : {}
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...state, chat_messages: chatMessages }))
  } catch { /* Keep the demo usable if browser storage is unavailable. */ }
}

export function writeDemoState(state: Partial<Pick<PortalWorkspace, 'deliverables' | 'support_tickets'>>) {
  try {
    const stored = localStorage.getItem(STORE_KEY)
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...(stored ? JSON.parse(stored) as Record<string, unknown> : {}), ...state }))
  } catch { /* Demo actions remain available when storage is disabled. */ }
}

export function resetDemoState() {
  localStorage.removeItem(STORE_KEY)
}
