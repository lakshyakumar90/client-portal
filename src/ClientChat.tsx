import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, CheckCheck, ChevronDown, Download, ExternalLink, MessageCircle, Paperclip, Pin, Send, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import type { PortalWorkspace } from './types'
import { writeDemoChatMessages } from './data/demo'
import { useClientChat, type PortalChatAttachment } from './features/chat/use-client-chat'

type ChatAttachment = PortalChatAttachment
const CHAT_BUCKET = 'client-portal-message-files'
const MAX_FILE_SIZE = 15 * 1024 * 1024

export function ClientChat({ workspace, demo, userId: authenticatedUserId }: { workspace: PortalWorkspace; demo: boolean; userId: string | null }) {
  const navigate = useNavigate()
  const clientId = workspace.selected_client_id
  const { initialLoading, messages, setMessages, typing, error, setError, pinError, togglePin, changeTyping, broadcastTyping, online, refresh } = useClientChat({ clientId, demo, userId: authenticatedUserId, contactName: workspace.contact_name })
  const [draftState, setDraftState] = useState({ clientId, value: '' })
  const [fileState, setFileState] = useState<{ clientId: string; value: File | null }>({ clientId, value: null })
  const text = draftState.clientId === clientId ? draftState.value : ''
  const file = fileState.clientId === clientId ? fileState.value : null
  const setText = (value: string) => setDraftState({ clientId, value })
  const setFile = (value: File | null) => setFileState({ clientId, value })
  const [sending, setSending] = useState(false)
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list')
  const [pinsExpanded, setPinsExpanded] = useState(true)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const newestId = messages.at(-1)?.id
  useEffect(() => {
    const element = viewport.current
    if (element && newestId) element.scrollTop = element.scrollHeight
  }, [newestId, mobileView])
  function jumpToMessage(id: string) {
    const target = document.getElementById(`portal-message-${id}`)
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setHighlightedId(id)
    window.setTimeout(() => setHighlightedId((current) => (current === id ? null : current)), 1600)
  }
  const fileRef = useRef<HTMLInputElement>(null)
  useEffect(() => { if (fileRef.current) fileRef.current.value = '' }, [clientId])

  async function send(event: React.FormEvent) {
    event.preventDefault()
    const body = text.trim()
    if ((!body && !file) || !authenticatedUserId && !demo) return
    if (demo) {
      const next = [...messages, { id: crypto.randomUUID(), sender_profile_id: 'demo-client', body: body || `Attached ${file?.name}`, created_at: new Date().toISOString(), author_name: workspace.contact_name, attachments: file ? [{ id: crypto.randomUUID(), file_name: file.name, mime_type: file.type || null, size_bytes: file.size, storage_path: 'demo', bucket: 'demo' }] : [] }]
      setMessages(next); writeDemoChatMessages(next)
      setText(''); setFile(null)
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    if (!supabase || !authenticatedUserId) return
    if (file && file.size > MAX_FILE_SIZE) { setError('Choose a file smaller than 15 MB.'); return }
    setSending(true); setError('')
    let uploadedPath: string | null = null
    try {
      let attachments: ChatAttachment[] = []
      if (file) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        uploadedPath = `${clientId}/${authenticatedUserId}/${crypto.randomUUID()}-${safeName}`
        const { error: uploadError } = await supabase.storage.from(CHAT_BUCKET).upload(uploadedPath, file, { contentType: file.type || 'application/octet-stream', upsert: false })
        if (uploadError) throw uploadError
        attachments = [{ id: crypto.randomUUID(), file_name: file.name, mime_type: file.type || null, size_bytes: file.size, storage_path: uploadedPath, bucket: CHAT_BUCKET }]
      }
      const { error: sendError } = await supabase.from('client_portal_messages').insert({
        organization_id: workspace.organization_id,
        client_id: clientId,
        sender_profile_id: authenticatedUserId,
        body,
        attachments,
      })
      if (sendError) throw sendError
      refresh()
      setText(''); setFile(null)
      if (fileRef.current) fileRef.current.value = ''
      broadcastTyping(false)
    } catch (cause) {
      if (uploadedPath) await supabase.storage.from(CHAT_BUCKET).remove([uploadedPath])
      setError(cause instanceof Error ? cause.message : 'Your message could not be sent.')
    } finally { setSending(false) }
  }

  async function openAttachment(attachment: ChatAttachment, download: boolean) {
    const preview = download ? null : window.open('about:blank', '_blank')
    if (preview) preview.opener = null
    if (!demo && !preview && !download) { setError('Allow pop-ups to preview this file in a new tab.'); return }
    setError('')
    if (demo) {
      const content = `Sample client message attachment: ${attachment.file_name}`
      const url = URL.createObjectURL(new Blob([content], { type: attachment.mime_type ?? 'text/plain' }))
      if (download) { const anchor = document.createElement('a'); anchor.href = url; anchor.download = attachment.file_name; anchor.click() }
      else if (preview) preview.location.href = url
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      return
    }
    if (!supabase) { preview?.close(); setError('File access is not configured.'); return }
    const { data, error: linkError } = await supabase.storage.from(attachment.bucket).createSignedUrl(attachment.storage_path, 60, download ? { download: attachment.file_name } : undefined)
    if (linkError || !data?.signedUrl) { preview?.close(); setError(linkError?.message ?? 'A secure file link could not be created.'); return }
    if (download) window.location.assign(data.signedUrl)
    else if (preview) preview.location.href = data.signedUrl
  }

  function changeText(value: string) {
    setText(value)
    changeTyping()
  }

  const pinned = messages.filter((message) => message.pinned_at)
  return <><div className="page-heading"><div><h1>Messages</h1><p>A private conversation with your project team.</p></div><div className="chat-heading-actions"><span className={online || demo ? "chat-live" : "chat-live chat-live-degraded"} role="status">{online && <i aria-hidden="true" />} {demo ? 'Demo conversation' : online ? 'Live updates' : 'Checking for messages periodically'}</span>{!demo && <button type="button" className="button button-outline" onClick={refresh}>Refresh messages</button>}</div></div><div className="portal-messages-workspace"><aside className="portal-message-inbox" aria-label="Conversations"><div className="portal-message-inbox-head"><b>Messages</b><small>Your client workspace</small></div><button type="button" className="portal-chat-thread-row" aria-current="page" onClick={() => setMobileView('chat')}><span className="chat-icon"><MessageCircle size={17} /></span><span><b>{workspace.clients.find((client) => client.id === clientId)?.name ?? 'Project team'}</b><small>Conversation with your project team</small></span></button></aside><section className={`client-chat-card${mobileView === 'chat' ? ' is-mobile-active' : ''}`}><header><button type="button" className="icon-button portal-chat-back" aria-label="Back to conversations" onClick={() => setMobileView('list')}><ArrowLeft size={16} /></button><span className="chat-icon"><MessageCircle size={18} /></span><div><b>{workspace.clients.find((client) => client.id === clientId)?.name ?? 'Project team'}</b><small>{typing ? 'Project team is typing…' : 'Your project manager and client team'}</small></div></header>{pinned.length > 0 && (
  <nav className="chat-pins" aria-label="Pinned messages">
    <button
      type="button"
      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-[var(--ink)]"
      aria-expanded={pinsExpanded}
      onClick={() => setPinsExpanded((open) => !open)}
    >
      <span className="inline-flex items-center gap-1.5">
        <Pin size={14} className="text-indigo-500 dark:text-amber-400" /> {pinned.length} pinned
      </span>
      <ChevronDown
        size={14}
        className={`transition-transform duration-200 ${pinsExpanded ? 'rotate-180' : ''}`}
      />
    </button>
    <AnimatePresence initial={false}>
      {pinsExpanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden"
        >
          {pinned.map((message) => (
            <div className="chat-pin-row" key={message.id}>
              <button type="button" onClick={() => jumpToMessage(message.id)}>
                {message.body || message.deliverable_title || 'Shared file'}
                <small>Pinned by {message.pinned_by_name || 'your project team'}</small>
              </button>
              <button type="button" aria-label="Unpin message from bar" onClick={() => void togglePin(message)}>
                <X size={14} />
              </button>
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  </nav>
)}
<div ref={viewport} className="client-chat-messages" aria-live="polite">{initialLoading ? <div className="chat-empty" role="status">{error ? "Message history unavailable" : <><span>Loading conversation…</span><div aria-hidden="true" className="chat-history-skeleton" /><div aria-hidden="true" className="chat-history-skeleton" /></>}</div> : messages.length === 0 ? <div className="chat-empty"><MessageCircle size={23} /><b>Start a conversation</b><span>Send your project team a message or file.</span></div> : messages.map((message) => { const mine = message.sender_profile_id === (demo ? 'demo-client' : authenticatedUserId); const event = message.event_kind && message.event_kind !== 'message'; return <motion.article id={`portal-message-${message.id}`} key={message.id} initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }} className={`chat-bubble${mine ? ' chat-bubble-mine' : ''}${event ? ' chat-event' : ''}${highlightedId === message.id ? ' chat-pin-highlight' : ''}`}><small>{mine ? 'You' : message.author_name}</small>{event && <div className="chat-context">{message.event_kind === 'deliverable_comment' ? 'Comment on' : message.event_kind === 'deliverable_approved' ? 'Approved' : 'Requested changes on'} <button type="button" onClick={() => message.related_deliverable_id && navigate(`/deliverables/${message.related_deliverable_id}`)}>{message.deliverable_title ?? 'shared deliverable'}{message.related_version ? ` · v${message.related_version}` : ''}</button>{message.project_name && <span>{message.project_name}</span>}</div>}{message.body && <p>{message.body}</p>}{message.attachments.map((attachment) => <div className="chat-file" key={attachment.id}><span><b>{attachment.file_name}</b><small>{Math.max(1, Math.round(attachment.size_bytes / 1024))} KB</small></span><button type="button" aria-label={`Preview ${attachment.file_name}`} title="Open preview in a new tab" onClick={() => void openAttachment(attachment, false)}><ExternalLink size={15} /></button><button type="button" aria-label={`Download ${attachment.file_name}`} title="Download file" onClick={() => void openAttachment(attachment, true)}><Download size={15} /></button></div>)}<footer><time>{new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(message.created_at))} {mine && <CheckCheck size={13} />}</time><button type="button" className={message.pinned_at ? 'message-pin is-pinned' : 'message-pin'} aria-label={message.pinned_at ? 'Unpin message' : 'Pin message'} title={message.pinned_at ? `Pinned by ${message.pinned_by_name || 'project team'} · Unpin` : 'Pin message'} onClick={() => void togglePin(message)}><Pin size={14} />{message.pinned_at ? 'Pinned' : 'Pin'}</button></footer></motion.article> })}{typing && <div className="chat-typing" aria-label="Project team is typing"><i /><i /><i /></div>}</div><form className="client-chat-compose" onSubmit={(event) => void send(event)}><input ref={fileRef} className="visually-hidden-file" aria-label="Attach a file" type="file" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /><button className="button button-outline chat-attach" type="button" aria-label="Attach a file" title="Attach a file" onClick={() => fileRef.current?.click()}><Paperclip size={17} /></button><div className="chat-composer-fields">{file && <div className="chat-file-pending"><span>{file.name} · {Math.max(1, Math.round(file.size / 1024))} KB</span><button type="button" aria-label="Remove attachment" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = '' }}><X size={14} /></button></div>}<input aria-label="Message your project team" value={text} onChange={(event) => changeText(event.target.value)} placeholder="Write a message…" maxLength={5000} /></div><button className="button button-primary" disabled={(!text.trim() && !file) || sending || !authenticatedUserId && !demo} aria-label="Send message">{sending ? 'Sending…' : <><Send size={15} /> Send</>}</button></form>{(error || pinError) && <p className="chat-error" role="alert">{error || pinError}</p>}</section></div></>
}
