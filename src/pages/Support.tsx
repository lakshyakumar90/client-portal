import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, LifeBuoy, LoaderCircle, Plus, Search, Send, X } from "lucide-react";
import { useState } from "react";
import type React from "react";
import type { PortalSupportTicket, PortalWorkspace } from "../types";
import { Status, PageHeading, EmptyState } from "../components/PortalUi";
import { date } from "../lib/presentation";

export function SupportPage({
  workspace,
  onCreate,
  onReply,
  busy,
}: {
  workspace: PortalWorkspace;
  onCreate: (input: { subject: string; description: string; projectId?: string | null }) => Promise<void>;
  onReply: (ticketId: string, body: string) => Promise<void>;
  busy: boolean;
}) {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [reply, setReply] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [noticeFor, setNoticeFor] = useState("");
  const [search, setSearch] = useState("");
  const [requestStatus, setRequestStatus] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "ticket">("list");
  const [creating, setCreating] = useState(false);
  const visibleTickets = workspace.support_tickets
    .filter((item) => (requestStatus === "all" || item.status === requestStatus) && `${item.subject} ${item.project_name ?? ""}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const selected = visibleTickets.find((ticket) => ticket.id === selectedId) ?? (selectedId ? null : visibleTickets[0] ?? null);
  const statusLabel: Record<PortalSupportTicket["status"], string> = {
    open: "Open", in_progress: "In progress", waiting_on_client: "Waiting on you", resolved: "Resolved", closed: "Closed",
  };
  const statusTone = (status: PortalSupportTicket["status"]) =>
    status === "resolved" || status === "closed" ? "green" : status === "waiting_on_client" ? "yellow" : "blue";

  async function create(event: React.FormEvent) {
    event.preventDefault(); setError(""); setSuccess(""); setNoticeFor("create");
    try {
      await onCreate({ subject, description, projectId: projectId || null });
      setSubject(""); setDescription(""); setProjectId(""); setCreating(false);
      setSuccess("Your request was sent to the project team."); setNoticeFor("created");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The request could not be sent.");
    }
  }

  async function sendReply(event: React.FormEvent, ticketId: string) {
    event.preventDefault(); setError(""); setSuccess(""); setNoticeFor(ticketId);
    try {
      await onReply(ticketId, reply[ticketId] ?? "");
      setReply((values) => ({ ...values, [ticketId]: "" })); setSuccess("Your reply was sent.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your reply could not be sent.");
    }
  }

  return <>
    <PageHeading title="Support" description="Follow up with your project team and keep every request in context." action={<button className="button button-primary" onClick={() => { setCreating((open) => !open); setError(""); setSuccess("") }}><Plus size={15} />New request</button>} />
    <AnimatePresence>
    {creating && <motion.section initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }} className="support-create-panel section-card" aria-labelledby="support-create-title">
      <div className="support-panel-heading"><div><h2 id="support-create-title">New support request</h2><p>Share the issue and the project team will reply in this thread.</p></div><button type="button" className="icon-button" aria-label="Close new request" onClick={() => setCreating(false)}><X size={16} /></button></div>
      <form className="support-create-form" onSubmit={(event) => void create(event)}>
        <label>Subject<input value={subject} onChange={(event) => setSubject(event.target.value)} required minLength={3} maxLength={300} placeholder="What can we help with?" /></label>
        <label>Project<select value={projectId} onChange={(event) => setProjectId(event.target.value)}><option value="">General request</option>{workspace.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
        <label className="support-create-message">Message<textarea value={description} onChange={(event) => setDescription(event.target.value)} required minLength={5} maxLength={5000} rows={3} placeholder="Share the details with your team…" /></label>
        {noticeFor === "create" && error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" disabled={busy}>{busy ? <LoaderCircle size={14} className="support-submit-spinner" aria-hidden="true" /> : <Send size={14} />}{busy ? "Sending…" : "Send request"}</button>
      </form>
    </motion.section>}
    </AnimatePresence>
    {noticeFor === "created" && success && <p className="support-success" role="status"><CheckCircle2 size={16} />{success}</p>}
    <div className="portal-support-workspace">
      <aside className={`portal-support-inbox${mobileView === "ticket" ? " is-mobile-hidden" : ""}`} aria-label="Support request list">
        <div className="portal-support-inbox-head"><div><h2>Your requests</h2><p>{visibleTickets.length} in this view</p></div><span className="side-icon side-icon-green"><LifeBuoy size={17} /></span></div>
        <label className="workspace-search portal-support-search"><Search size={15} /><input aria-label="Search support requests" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search requests…" /></label>
        <label className="portal-support-status">Status<select aria-label="Filter support requests by status" value={requestStatus} onChange={(event) => setRequestStatus(event.target.value)}><option value="all">All requests</option>{["open", "in_progress", "waiting_on_client", "resolved", "closed"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></label>
        <div className="portal-support-ticket-list" role="group" aria-label="Support requests">
          {visibleTickets.map((ticket) => <button key={ticket.id} type="button" aria-pressed={selected?.id === ticket.id} className="portal-support-ticket-row" onClick={() => { setSelectedId(ticket.id); setMobileView("ticket"); setNoticeFor(""); setError(""); setSuccess("") }}>
            <span className="portal-support-ticket-icon"><LifeBuoy size={16} /></span><span className="portal-support-ticket-copy"><b>{ticket.subject}</b><small>{ticket.project_name ?? "General request"}</small><small className="portal-support-ticket-latest">{ticket.messages.at(-1)?.body ?? ticket.description ?? "Request sent to your project team"}</small></span><span className="portal-support-ticket-meta"><time>{date(ticket.updated_at, { month: "short", day: "numeric" })}</time><Status tone={statusTone(ticket.status)}>{statusLabel[ticket.status]}</Status></span>
          </button>)}
          {visibleTickets.length === 0 && <EmptyState title={search || requestStatus !== "all" ? "No matching requests" : "No support requests yet"} body={search || requestStatus !== "all" ? "Try another search or status." : "Send your first request and your project team will follow up here."} />}
        </div>
      </aside>
      <section className={`portal-support-thread${mobileView === "ticket" ? " is-mobile-active" : ""}`}>
        {selected ? <>
          <header className="portal-support-thread-header"><button className="icon-button portal-support-back" aria-label="Back to support requests" onClick={() => setMobileView("list")}><ArrowLeft size={17} /></button><span className="portal-support-ticket-icon"><LifeBuoy size={17} /></span><div className="portal-support-thread-title"><h2>{selected.subject}</h2><p>{selected.project_name ?? "General request"} · Opened {date(selected.created_at, { month: "short", day: "numeric", year: "numeric" })}</p></div><Status tone={statusTone(selected.status)}>{statusLabel[selected.status]}</Status></header>
          <div className="portal-support-thread-body" role="log" aria-label={`Conversation for ${selected.subject}`}>
            {selected.description && !(selected.messages[0]?.from_client && selected.messages[0].body.trim() === selected.description.trim()) && <article className="portal-support-message portal-support-message-client"><div><b>You</b><time>{date(selected.created_at, { month: "short", day: "numeric", year: "numeric" })}</time></div><p>{selected.description}</p></article>}
            {selected.messages.map((message) => <article className={`portal-support-message${message.from_client ? " portal-support-message-client" : ""}`} key={message.id}><div><b>{message.from_client ? "You" : message.author_name}</b><time>{date(message.created_at, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}</time></div><p>{message.body}</p></article>)}
            {selected.messages.length === 0 && !selected.description && <p className="portal-support-empty-thread">Your project team will reply here.</p>}
          </div>
          {selected.status !== "closed" ? <form className="portal-support-reply" onSubmit={(event) => void sendReply(event, selected.id)}><label htmlFor={`reply-${selected.id}`}>Reply to your project team</label><div><textarea id={`reply-${selected.id}`} value={reply[selected.id] ?? ""} onChange={(event) => setReply((values) => ({ ...values, [selected.id]: event.target.value }))} rows={2} maxLength={5000} required placeholder="Write a reply…" /><button className="button button-primary" disabled={busy || !(reply[selected.id] ?? "").trim()} aria-label="Send reply"><Send size={15} /><span>Send</span></button></div>{noticeFor === selected.id && error && <p className="form-error" role="alert">{error}</p>}{noticeFor === selected.id && success && <p className="support-success" role="status"><CheckCircle2 size={16} />{success}</p>}</form> : <div className="portal-support-closed">This request is closed. Create a new request if you need more help.</div>}
        </> : <div className="portal-support-select"><LifeBuoy size={22} /><b>Select a request</b><span>Choose a support request to read and reply.</span><button className="button button-outline" onClick={() => setCreating(true)}>New request<ArrowRight size={14} /></button></div>}
      </section>
      {selected && <aside className="portal-support-context"><h3>Request details</h3><dl><div><dt>Status</dt><dd><Status tone={statusTone(selected.status)}>{statusLabel[selected.status]}</Status></dd></div><div><dt>Project</dt><dd>{selected.project_name ?? "General request"}</dd></div><div><dt>Category</dt><dd>{humanLabel(selected.category || "General")}</dd></div><div><dt>Priority</dt><dd>{humanLabel(selected.priority)}</dd></div><div><dt>Last update</dt><dd>{date(selected.updated_at, { month: "short", day: "numeric", year: "numeric" })}</dd></div></dl></aside>}
    </div>
  </>;
}

function humanLabel(value: string) {
  return value.replace(/[_-]/g, " ").replace(/\b[a-z]/g, letter => letter.toUpperCase());
}
