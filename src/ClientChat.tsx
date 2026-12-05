import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, CheckCheck, ChevronDown, Download, ExternalLink, MessageCircle, Paperclip, Pin, RefreshCw, Send, X } from 'lucide-react'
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
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('chat')
  const [pinsExpanded, setPinsExpanded] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)
  const newestId = messages.at(-1)?.id
  const clientName = workspace.clients.find((client) => client.id === clientId)?.name ?? 'Project team'

  useEffect(() => {
    const element = viewport.current
    if (element && newestId) element.scrollTop = element.scrollHeight
  }, [newestId, mobileView])

  function jumpToMessage(id: string) {
    const target = document.getElementById(`portal-message-${id}`)
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    target?.animate?.([{ outline: '2px solid var(--accent)' }, { outline: '2px solid transparent' }], 1500)
  }

  const fileRef = useRef<HTMLInputElement>(null)
  useEffect(() => { if (fileRef.current) fileRef.current.value = '' }, [clientId])

  async function send(event: React.FormEvent) {
    event.preventDefault()
    const body = text.trim()
    if ((!body && !file) || (!authenticatedUserId && !demo)) return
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
  const latestPinned = pinned[0]

  return (
    <section className="portal-chat-viewport" aria-label="Messages">
      <div className="portal-chat-shell">
        <header className="portal-chat-header">
          <div className="portal-chat-header-left">
            <button
              type="button"
              className="icon-button portal-chat-back"
              aria-label="Back to conversations"
              onClick={() => setMobileView('list')}
            >
              <ArrowLeft size={16} />
            </button>
            <span className="portal-chat-avatar" aria-hidden="true">
              {clientName.slice(0, 1).toUpperCase()}
            </span>
            <div className="portal-chat-title-group">
              <h1>{clientName}</h1>
              <p>{typing ? 'Project team is typing…' : 'Direct channel with your Ophanim project team'}</p>
            </div>
          </div>
          <div className="portal-chat-header-actions">
            <span className={online || demo ? 'chat-live' : 'chat-live chat-live-degraded'} role="status">
              {online && <i aria-hidden="true" />}
              {demo ? 'Demo' : online ? 'Live' : 'Syncing'}
            </span>
            {!demo && (
              <button
                type="button"
                className="icon-button"
                onClick={refresh}
                aria-label="Refresh messages"
                title="Refresh messages"
              >
                <RefreshCw size={15} />
              </button>
            )}
          </div>
        </header>

        {pinned.length > 0 && latestPinned && (
          <nav className="chat-pins-bar" aria-label="Pinned messages">
            <div className="chat-pins-summary-row">
              <button
                type="button"
                className="chat-pins-jump"
                onClick={() => jumpToMessage(latestPinned.id)}
              >
                <span className="chat-pins-accent" aria-hidden="true" />
                <Pin size={13} className="chat-pins-icon" />
                <span className="chat-pins-copy">
                  <span className="chat-pins-label">
                    {pinned.length === 1 ? 'Pinned message' : `${pinned.length} pinned messages`}
                  </span>
                  <span className="chat-pins-preview">
                    {latestPinned.body || latestPinned.deliverable_title || 'Shared file'}
                  </span>
                </span>
              </button>
              <div className="chat-pins-controls">
                {pinned.length > 1 && (
                  <button
                    type="button"
                    className="chat-pins-toggle"
                    aria-expanded={pinsExpanded}
                    onClick={() => setPinsExpanded((open) => !open)}
                  >
                    <span>{pinsExpanded ? 'Hide' : `All (${pinned.length})`}</span>
                    <ChevronDown size={13} className={pinsExpanded ? 'is-rotated' : ''} />
                  </button>
                )}
                <button
                  type="button"
                  className="chat-pins-unpin"
                  aria-label="Unpin message from bar"
                  title={`Unpin (pinned by ${latestPinned.pinned_by_name || 'project team'})`}
                  onClick={() => void togglePin(latestPinned)}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {pinsExpanded && pinned.length > 1 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="chat-pins-drawer"
                >
                  {pinned.map((message) => (
                    <div className="chat-pin-drawer-row" key={message.id}>
                      <button type="button" onClick={() => jumpToMessage(message.id)}>
                        <b>{message.body || message.deliverable_title || 'Shared file'}</b>
                        <small>Pinned by {message.pinned_by_name || 'your project team'}</small>
                      </button>
                      <button
                        type="button"
                        aria-label="Unpin message from bar"
                        onClick={() => void togglePin(message)}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </nav>
        )}

        <div ref={viewport} className="client-chat-messages" aria-live="polite">
          {initialLoading ? (
            <div className="chat-empty" role="status">
              {error ? (
                'Message history unavailable'
              ) : (
                <>
                  <span>Loading conversation…</span>
                  <div aria-hidden="true" className="chat-history-skeleton" />
                  <div aria-hidden="true" className="chat-history-skeleton" />
                </>
              )}
            </div>
          ) : messages.length === 0 ? (
            <div className="chat-empty">
              <MessageCircle size={24} />
              <b>Start a conversation</b>
              <span>Send your project team a message or share a file.</span>
            </div>
          ) : (
            messages.map((message) => {
              const mine = message.sender_profile_id === (demo ? 'demo-client' : authenticatedUserId)
              const event = message.event_kind && message.event_kind !== 'message'
              return (
                <motion.article
                  id={`portal-message-${message.id}`}
                  key={message.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className={`chat-bubble${mine ? ' chat-bubble-mine' : ''}${event ? ' chat-event' : ''}`}
                >
                  <header className="chat-bubble-head">
                    <span className="chat-bubble-author">{mine ? 'You' : message.author_name}</span>
                    <button
                      type="button"
                      className={message.pinned_at ? 'message-pin is-pinned' : 'message-pin'}
                      aria-label={message.pinned_at ? 'Unpin message' : 'Pin message'}
                      title={message.pinned_at ? `Pinned by ${message.pinned_by_name || 'project team'} · Unpin` : 'Pin message'}
                      onClick={() => void togglePin(message)}
                    >
                      <Pin size={12} />
                      <span>{message.pinned_at ? 'Pinned' : 'Pin'}</span>
                    </button>
                  </header>

                  {event && (
                    <div className="chat-context">
                      {message.event_kind === 'deliverable_comment'
                        ? 'Comment on'
                        : message.event_kind === 'deliverable_approved'
                          ? 'Approved'
                          : 'Requested changes on'}{' '}
                      <button
                        type="button"
                        onClick={() => message.related_deliverable_id && navigate(`/deliverables/${message.related_deliverable_id}`)}
                      >
                        {message.deliverable_title ?? 'shared deliverable'}
                        {message.related_version ? ` · v${message.related_version}` : ''}
                      </button>
                      {message.project_name && <span>{message.project_name}</span>}
                    </div>
                  )}

                  {message.body && <p className="chat-bubble-body">{message.body}</p>}

                  {message.attachments.map((attachment) => (
                    <div className="chat-file" key={attachment.id}>
                      <span>
                        <b>{attachment.file_name}</b>
                        <small>{Math.max(1, Math.round(attachment.size_bytes / 1024))} KB</small>
                      </span>
                      <button
                        type="button"
                        aria-label={`Preview ${attachment.file_name}`}
                        title="Open preview in a new tab"
                        onClick={() => void openAttachment(attachment, false)}
                      >
                        <ExternalLink size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Download ${attachment.file_name}`}
                        title="Download file"
                        onClick={() => void openAttachment(attachment, true)}
                      >
                        <Download size={15} />
                      </button>
                    </div>
                  ))}

                  <footer className="chat-bubble-foot">
                    <time>
                      {new Intl.DateTimeFormat('en', {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      }).format(new Date(message.created_at))}
                    </time>
                    {mine && <CheckCheck size={14} className="chat-read-tick" />}
                  </footer>
                </motion.article>
              )
            })
          )}
          {typing && (
            <div className="chat-typing" aria-label="Project team is typing">
              <i />
              <i />
              <i />
            </div>
          )}
        </div>

        {(error || pinError) && (
          <p className="chat-error" role="alert">
            {error || pinError}
          </p>
        )}

        <form className="client-chat-compose" onSubmit={(event) => void send(event)}>
          <input
            ref={fileRef}
            className="visually-hidden-file"
            aria-label="Attach a file"
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          <button
            className="chat-attach-btn"
            type="button"
            aria-label="Attach a file"
            title="Attach a file"
            onClick={() => fileRef.current?.click()}
          >
            <Paperclip size={17} />
          </button>
          <div className="chat-composer-fields">
            {file && (
              <div className="chat-file-pending">
                <span>
                  {file.name} · {Math.max(1, Math.round(file.size / 1024))} KB
                </span>
                <button
                  type="button"
                  aria-label="Remove attachment"
                  onClick={() => {
                    setFile(null)
                    if (fileRef.current) fileRef.current.value = ''
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            )}
            <input
              aria-label="Message your project team"
              value={text}
              onChange={(event) => changeText(event.target.value)}
              placeholder="Write a message…"
              maxLength={5000}
            />
          </div>
          <motion.button
            whileTap={{ scale: 0.96 }}
            className="button button-primary chat-send-btn"
            disabled={(!text.trim() && !file) || sending || (!authenticatedUserId && !demo)}
            aria-label="Send message"
          >
            {sending ? (
              'Sending…'
            ) : (
              <>
                <Send size={15} />
                <span>Send</span>
              </>
            )}
          </motion.button>
        </form>
      </div>
    </section>
  )
}
