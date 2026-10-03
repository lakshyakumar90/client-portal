export type DeliveryStatus = 'published' | 'approved' | 'client_changes_requested'

export interface PortalClient {
  id: string
  name: string
}

export interface PortalProject {
  id: string
  name: string
  status: 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled'
}

export interface PortalMilestone {
  id: string
  project_id: string
  title: string
  position: number
  deliverable_count: number
  approved_count: number
}

export interface PortalDeliverable {
  id: string
  project_id: string
  project_name: string
  milestone_id: string | null
  title: string
  description: string | null
  kind: 'text' | 'file' | 'link'
  link_url: string | null
  status: DeliveryStatus
  published_at: string | null
  version: number
  client_response_note: string | null
  attachments: PortalAttachment[]
}

export interface PortalAttachment {
  id: string
  file_name: string
  mime_type: string | null
  size_bytes: number
  storage_path: string
  bucket: string
}

export interface PortalReport {
  id: string
  project_id: string | null
  project_name: string | null
  title: string
  body: string
  month: string
  published_at: string | null
  attachments: PortalAttachment[]
}

export type SupportTicketStatus = 'open' | 'in_progress' | 'waiting_on_client' | 'resolved' | 'closed'

export interface PortalSupportMessage {
  id: string
  body: string
  created_at: string
  author_name: string
  from_client: boolean
}

export interface PortalSupportTicket {
  id: string
  project_id: string | null
  project_name: string | null
  subject: string
  description: string | null
  category: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: SupportTicketStatus
  created_at: string
  updated_at: string
  messages: PortalSupportMessage[]
}

export interface PortalWorkspace {
  organization_id: string
  clients: PortalClient[]
  selected_client_id: string
  contact_name: string
  contact_email: string
  projects: PortalProject[]
  milestones: PortalMilestone[]
  deliverables: PortalDeliverable[]
  reports: PortalReport[]
  support_tickets: PortalSupportTicket[]
}
