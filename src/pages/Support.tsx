import { ArrowRight, CheckCircle2, LifeBuoy, Send } from "lucide-react";
import { useState } from "react";
import type React from "react";
import type { PortalSupportTicket } from "../types";
import type { PortalWorkspace } from "../types";
import { Status, PageHeading, EmptyState } from "../components/PortalUi";
import { date } from "../lib/presentation";

export function SupportPage({
  workspace,
  onCreate,
  onReply,
  busy,
}: {
  workspace: PortalWorkspace;
  onCreate: (input: {
    subject: string;
    description: string;
    projectId?: string | null;
  }) => Promise<void>;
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
  const [creating, setCreating] = useState(false);
  const statusLabel: Record<PortalSupportTicket["status"], string> = {
    open: "Open",
    in_progress: "In progress",
    waiting_on_client: "Waiting on you",
    resolved: "Resolved",
    closed: "Closed",
  };
  async function create(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setNoticeFor("create");
    setCreating(true);
    try {
      await onCreate({ subject, description, projectId: projectId || null });
      setSubject("");
      setDescription("");
      setProjectId("");
      setSuccess("Your request was sent to the project team.");
    } catch (cause) {
      setNoticeFor("create");
      setError(
        cause instanceof Error
          ? cause.message
          : "The request could not be sent.",
      );
    } finally {
      setCreating(false);
    }
  }
  async function sendReply(event: React.FormEvent, ticketId: string) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setNoticeFor(ticketId);
    try {
      await onReply(ticketId, reply[ticketId] ?? "");
      setReply((values) => ({ ...values, [ticketId]: "" }));
      setSuccess("Your reply was sent.");
    } catch (cause) {
      setNoticeFor(ticketId);
      setError(
        cause instanceof Error
          ? cause.message
          : "Your reply could not be sent.",
      );
    }
  }
  return (
    <>
      <PageHeading
        title="Support"
        description="Ask a question or follow up with your project team."
      />
      <div className="support-layout">
        <section className="support-compose section-card">
          <div className="support-section-title">
            <span className="side-icon side-icon-green">
              <LifeBuoy size={18} />
            </span>
            <div>
              <h2>New request</h2>
              <p>Your message will appear in the client support queue.</p>
            </div>
          </div>
          <form className="auth-form" onSubmit={(event) => void create(event)}>
            <label>
              Subject
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                required
                minLength={3}
                maxLength={300}
                placeholder="What can we help with?"
              />
            </label>
            <label>
              Project{" "}
              <select
                value={projectId}
                onChange={(event) => setProjectId(event.target.value)}
              >
                <option value="">General request</option>
                {workspace.projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Message
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
                minLength={5}
                maxLength={5000}
                rows={5}
                placeholder="Share the details with your team…"
              />
            </label>
            {noticeFor === "create" && error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            {noticeFor === "create" && success && (
              <p className="support-success" role="status">
                <CheckCircle2 size={16} />
                {success}
              </p>
            )}
            <button
              className="button button-primary"
              disabled={creating || busy}
            >
              {creating ? "Sending…" : "Send request"} <ArrowRight size={15} />
            </button>
          </form>
        </section>
        <section className="support-history">
          <div className="section-heading">
            <div>
              <h2>Your requests</h2>
              <p>Updates and replies from your project team.</p>
            </div>
          </div>
          {workspace.support_tickets.length ? (
            [...workspace.support_tickets]
              .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
              .map((ticket) => (
                <article className="support-ticket" key={ticket.id}>
                  <div className="support-ticket-head">
                    <div>
                      <h3>{ticket.subject}</h3>
                      <p>
                        {ticket.project_name ?? "General"} · Updated{" "}
                        {date(ticket.updated_at)}
                      </p>
                    </div>
                    <Status
                      tone={
                        ticket.status === "resolved" ||
                        ticket.status === "closed"
                          ? "green"
                          : ticket.status === "waiting_on_client"
                            ? "yellow"
                            : "blue"
                      }
                    >
                      {statusLabel[ticket.status]}
                    </Status>
                  </div>
                  <div className="support-thread">
                    {ticket.messages.map((message) => (
                      <div
                        className={`support-message${message.from_client ? " support-message-client" : ""}`}
                        key={message.id}
                      >
                        <div>
                          <b>
                            {message.from_client ? "You" : message.author_name}
                          </b>
                          <time>
                            {date(message.created_at, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </time>
                        </div>
                        <p>{message.body}</p>
                      </div>
                    ))}
                  </div>
                  {ticket.status !== "closed" && (
                    <form
                      className="support-reply"
                      onSubmit={(event) => void sendReply(event, ticket.id)}
                    >
                      <label htmlFor={`reply-${ticket.id}`}>
                        Reply to this request
                      </label>
                      <textarea
                        id={`reply-${ticket.id}`}
                        value={reply[ticket.id] ?? ""}
                        onChange={(event) =>
                          setReply((values) => ({
                            ...values,
                            [ticket.id]: event.target.value,
                          }))
                        }
                        rows={2}
                        maxLength={5000}
                        required
                        placeholder="Write a reply…"
                      />
                      {noticeFor === ticket.id && error && (
                        <p className="form-error" role="alert">
                          {error}
                        </p>
                      )}
                      {noticeFor === ticket.id && success && (
                        <p className="support-success" role="status">
                          <CheckCircle2 size={16} />
                          {success}
                        </p>
                      )}
                      <button
                        className="button button-outline"
                        disabled={busy || !(reply[ticket.id] ?? "").trim()}
                      >
                        <Send size={14} /> Send reply
                      </button>
                    </form>
                  )}
                </article>
              ))
          ) : (
            <EmptyState
              title="No support requests yet"
              body="Send your first request and your project team will follow up here."
            />
          )}
        </section>
      </div>
    </>
  );
}
