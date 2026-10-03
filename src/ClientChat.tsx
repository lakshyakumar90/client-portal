import { useEffect, useRef, useState } from 'react'
import { CheckCheck, Download, ExternalLink, MessageCircle, Paperclip, Send, X } from 'lucide-react'
import { supabase } from './lib/supabase'
import type { PortalWorkspace } from './types'

type ChatAttachment = { id: string; file_name: string; mime_type: string | null; size_bytes: number; storage_path: string; bucket: string }
type Message = { id: string; sender_profile_id: string; body: string; created_at: string; author_name: string; attachments: ChatAttachment[] }
const CHAT_BUCKET = 'client-portal-message-files'
const MAX_FILE_SIZE = 15 * 1024 * 1024

export function ClientChat({ workspace, demo, userId: authenticatedUserId }: { workspace: PortalWorkspace; demo: boolean; userId: string | null }) {
  const [messages, setMessages] = useState<Message[]>(() => demo ? [
    { id: 'demo-manager-1', sender_profile_id: 'demo-manager', body: 'Hi Eva, I’ve shared the latest project updates and the homepage direction is ready for your review. Let me know what you think.', created_at: new Date(Date.now() - 3_600_000).toISOString(), author_name: 'Maya · Project manager', attachments: [] },
  ] : [])
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [typing, setTyping] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(null)
  const typingTimeout = useRef<number | undefined>(undefined)
  const isTyping = useRef(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const clientId = workspace.selected_client_id

  useEffect(() => {
    if (demo) return
    if (!supabase || !clientId) return
    const client = supabase
    let active = true
    const loadMessages = async () => {
      const { data, error: queryError } = await client.rpc('client_portal_chat_messages', { p_client_id: clientId })
      if (!active) return
      if (queryError) { setError('Client chat could not load. Refresh the workspace and try again.'); return }
      setError('')
      setMessages(((data ?? []) as Message[]).slice().reverse().map((row) => ({ ...row, attachments: row.attachments ?? [], author_name: row.author_name ?? 'Project team' })))
    }
    const channel = client.channel(`client-portal-chat:${clientId}`, { config: { private: true, broadcast: { self: false } } })
    channelRef.current = channel
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_portal_messages', filter: `client_id=eq.${clientId}` }, async (payload) => {
        if (payload.eventType === 'DELETE') { setMessages((items) => items.filter((item) => item.id !== (payload.old as { id: string }).id)); return }
        await loadMessages()
      })
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if ((payload as { sender?: string; typing?: boolean }).sender !== authenticatedUserId) setTyping(Boolean((payload as { typing?: boolean }).typing))
      })
      .subscribe()
    void loadMessages()
    return () => { active = false; channelRef.current = null; void client.removeChannel(channel); window.clearTimeout(typingTimeout.current) }
  }, [clientId, demo, authenticatedUserId])

  async function send(event: React.FormEvent) {
    event.preventDefault()
    const body = text.trim()
    if ((!body && !file) || !authenticatedUserId && !demo) return
    if (demo) {
      setMessages((items) => [...items, { id: crypto.randomUUID(), sender_profile_id: 'demo-client', body: body || `Attached ${file?.name}`, created_at: new Date().toISOString(), author_name: workspace.contact_name, attachments: file ? [{ id: crypto.randomUUID(), file_name: file.name, mime_type: file.type || null, size_bytes: file.size, storage_path: 'demo', bucket: 'demo' }] : [] }])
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
      setText(''); setFile(null)
      if (fileRef.current) fileRef.current.value = ''
      isTyping.current = false; window.clearTimeout(typingTimeout.current)
      void channelRef.current?.send({ type: 'broadcast', event: 'typing', payload: { sender: authenticatedUserId, typing: false } })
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
    if (!demo && authenticatedUserId && channelRef.current) {
      if (!isTyping.current) { isTyping.current = true; void channelRef.current.send({ type: 'broadcast', event: 'typing', payload: { sender: authenticatedUserId, typing: true } }) }
      window.clearTimeout(typingTimeout.current)
      typingTimeout.current = window.setTimeout(() => { isTyping.current = false; void channelRef.current?.send({ type: 'broadcast', event: 'typing', payload: { sender: authenticatedUserId, typing: false } }) }, 1400)
    }
  }

  return <><div className="page-heading"><div><h1>Messages</h1><p>A private conversation with your project team.</p></div><span className="chat-live"><i /> {demo ? 'Demo conversation' : 'Live chat'}</span></div><section className="client-chat-card"><header><span className="chat-icon"><MessageCircle size={18} /></span><div><b>{workspace.clients.find((client) => client.id === clientId)?.name ?? 'Project team'}</b><small>{typing ? 'Project team is typing…' : 'Your project manager and client team'}</small></div><span className="chat-online" title="Realtime connection" /></header><div className="client-chat-messages" aria-live="polite">{messages.length === 0 ? <div className="chat-empty"><MessageCircle size={23} /><b>Start a conversation</b><span>Send your project team a message or file.</span></div> : messages.map((message) => { const mine = message.sender_profile_id === authenticatedUserId; return <article key={message.id} className={`chat-bubble${mine ? ' chat-bubble-mine' : ''}`}><small>{mine ? 'You' : message.author_name}</small>{message.body && <p>{message.body}</p>}{message.attachments.map((attachment) => <div className="chat-file" key={attachment.id}><span><b>{attachment.file_name}</b><small>{Math.max(1, Math.round(attachment.size_bytes / 1024))} KB</small></span><button type="button" aria-label={`Preview ${attachment.file_name}`} title="Open preview in a new tab" onClick={() => void openAttachment(attachment, false)}><ExternalLink size={15} /></button><button type="button" aria-label={`Download ${attachment.file_name}`} title="Download file" onClick={() => void openAttachment(attachment, true)}><Download size={15} /></button></div>)}<time>{new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date(message.created_at))} {mine && <CheckCheck size={13} />}</time></article> })}{typing && <div className="chat-typing" aria-label="Project team is typing"><i /><i /><i /></div>}</div><form className="client-chat-compose" onSubmit={(event) => void send(event)}><input ref={fileRef} className="visually-hidden-file" aria-label="Attach a file" type="file" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /><button className="button button-outline chat-attach" type="button" aria-label="Attach a file" title="Attach a file" onClick={() => fileRef.current?.click()}><Paperclip size={17} /></button><div className="chat-composer-fields">{file && <div className="chat-file-pending"><span>{file.name} · {Math.max(1, Math.round(file.size / 1024))} KB</span><button type="button" aria-label="Remove attachment" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = '' }}><X size={14} /></button></div>}<input aria-label="Message your project team" value={text} onChange={(event) => changeText(event.target.value)} placeholder="Write a message…" maxLength={5000} /></div><button className="button button-primary" disabled={(!text.trim() && !file) || sending || !authenticatedUserId && !demo} aria-label="Send message">{sending ? 'Sending…' : <><Send size={15} /> Send</>}</button></form>{error && <p className="chat-error" role="alert">{error}</p>}</section></>
}
