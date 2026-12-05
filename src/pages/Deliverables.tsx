import { ArrowDownRight, ArrowLeft, ArrowUpRight, Check, CheckCircle2, Clock3, Download, ExternalLink, FileCheck2, FileText, FolderKanban, Globe2, MessageCircle, Send, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { PortalMode } from "../lib/workspace";
import type { PortalDeliverable } from "../types";
import type { PortalWorkspace } from "../types";
import { supabase } from "../lib/supabase";
import { Status, PageHeading, EmptyState, NotFound } from "../components/PortalUi";
import { FilterSegments } from "../components/FilterSegments";
import { DeliveryTable } from "../components/DeliveryTable";
import { CollectionWorkspace } from "../components/CollectionWorkspace";
import { date } from "../lib/presentation";
import { readDemoChatMessages, writeDemoChatMessages } from "../data/demo";

export function DeliverablesPage({ workspace }: { workspace: PortalWorkspace }) {
  const [filter, setFilter] = useState<"all" | "review" | "changes" | "approved">("all");
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState('all');
  const [sort, setSort] = useState('project');
  const project = workspace.projects.some((item) => item.id === projectFilter) ? projectFilter : 'all';
  const scoped = workspace.deliverables.filter((item) =>
    (project === 'all' || item.project_id === project) &&
    `${item.title} ${item.project_name}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const filtered = scoped.filter((item) => filter === 'all' || item.status === (filter === 'review' ? 'published' : filter === 'changes' ? 'client_changes_requested' : 'approved')).sort((a,b) => sort === 'name' ? a.title.localeCompare(b.title) : sort === 'latest' ? (b.published_at ?? '').localeCompare(a.published_at ?? '') : 0);
  return <>
    <PageHeading title="Deliverables" description="Review the latest work, share feedback and move things forward." />
    <CollectionWorkspace search={search} onSearch={setSearch} searchLabel="Search deliverables" placeholder="Search deliverables…" activeCount={Number(project !== 'all') + Number(sort !== 'project')} filters={<><label>Project<select aria-label="Filter deliverables by project" value={project} onChange={(event) => setProjectFilter(event.target.value)}><option value="all">All projects</option>{workspace.projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>Sort by<select aria-label="Sort deliverables" value={sort} onChange={(event) => setSort(event.target.value)}><option value="project">Project order</option><option value="latest">Recently shared</option><option value="name">Name A–Z</option></select></label>{(project !== 'all' || sort !== 'project') && <button className="button button-outline" onClick={() => {setProjectFilter('all');setSort('project');}}>Clear filters</button>}</>} controls={<FilterSegments value={filter} onChange={setFilter} label="Filter deliverables" options={[{value:'all',label:'All work'},{value:'review',label:'Needs review',count:scoped.filter((item) => item.status === 'published').length},{value:'changes',label:'Changes requested'},{value:'approved',label:'Approved'}]}/> }>
      <p className="workspace-result-count" aria-live="polite">{filtered.length} deliverable{filtered.length === 1 ? '' : 's'}{filter === 'all' && !search && project === 'all' ? ' shared with you' : ' in this view'}</p>
      {filtered.length ? <DeliveryTable items={filtered}/> : <EmptyState title={search ? 'No matching deliverables' : filter === 'review' ? 'You’re all caught up' : 'No work in this view yet'} body={search || project !== 'all' ? 'Try a different search or clear the project filter.' : 'New items shared by your project team will appear here.'}/>}
    </CollectionWorkspace>
  </>;
}
export function DeliverableDetail({
  workspace,
  mode,
  onUpdate,
}: {
  workspace: PortalWorkspace;
  mode: PortalMode;
  onUpdate: (
    id: string,
    decision: "approved" | "client_changes_requested",
    reason?: string,
  ) => Promise<unknown>;
}) {
  type Comment = { id: string; body: string; created_at: string; author_name: string };
  const { deliverableId = "" } = useParams();
  const navigate = useNavigate();
  const foundItem = workspace.deliverables.find((d) => d.id === deliverableId);
  const deliverableVersion = foundItem?.version;
  const [reason, setReason] = useState("");
  const [showRequest, setShowRequest] = useState(false);
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState("");
  const [comment, setComment] = useState("");
  const [commentState, setCommentState] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const commentRequest = useRef<{ key: string; id: string; body: string } | null>(null);
  const [commentsFor, setCommentsFor] = useState<{ deliverableId: string; version: number; items: Comment[] }>({ deliverableId: "", version: 0, items: [] });
  const comments = commentsFor.deliverableId === deliverableId && commentsFor.version === foundItem?.version ? commentsFor.items : [];
  const [commentsError, setCommentsError] = useState("");
  const demoComments: Comment[] = deliverableId === "del-4" && foundItem?.version === 2
    ? [{ id: "demo-comment-1", body: "Could we see the hero with the shorter headline too?", created_at: "2026-10-02T11:15:00Z", author_name: "Maya Chen · Project manager" }]
    : [];
  const demoLinkedComments = readDemoChatMessages().filter((message) => message.event_kind === "deliverable_comment" && message.related_deliverable_id === deliverableId && message.related_version === foundItem?.version) as Comment[];
  const visibleComments = mode === "demo"
    ? (demoLinkedComments.length ? demoLinkedComments : demoComments)
    : comments;
  useEffect(() => {
    if (mode !== "live") return;
    if (!supabase) return;
    let active = true;
    if (deliverableVersion === undefined) return;
    void supabase.rpc("client_portal_deliverable_comments", { p_deliverable_id: deliverableId, p_expected_version: deliverableVersion }).then(({ data, error }) => {
      if (!active) return;
      if (error) { setCommentsError("Comments could not load. Refresh the page and try again."); return; }
      setCommentsError("");
      setCommentsFor({ deliverableId, version: deliverableVersion, items: (data ?? []) as Comment[] });
    });
    return () => { active = false; };
  }, [deliverableId, deliverableVersion, mode]);
  if (!foundItem) {
    return (
      <NotFound
        title="Deliverable unavailable"
        onBack={() => navigate("/deliverables")}
      />
    );
  }
  const item = foundItem;
  const actionable = item.status === "published";
  const link =
    item.link_url && /^https?:\/\//i.test(item.link_url) ? item.link_url : null;
  async function submitComment(event: React.FormEvent) {
    event.preventDefault();
    if (!comment.trim()) return;
    setCommentBusy(true);
    setCommentState("");
    try {
      if (mode === "live") {
        if (!supabase) throw new Error("Comments are unavailable right now.");
        const body = comment.trim();
        const requestKey = `portal-comment-request:${workspace.selected_client_id}:${item.id}:v${item.version}`;
        let requestId = commentRequest.current?.key === requestKey && commentRequest.current.body === body
          ? commentRequest.current.id
          : "";
        if (!requestId) {
          try {
            const saved = sessionStorage.getItem(requestKey);
            const pending = saved ? JSON.parse(saved) as { id?: string; body?: string } : null;
            if (pending?.id && pending.body === body) requestId = pending.id;
          } catch { /* Session storage can be unavailable; the in-memory key still protects ordinary retries. */ }
        }
        if (!requestId) requestId = crypto.randomUUID();
        commentRequest.current = { key: requestKey, id: requestId, body };
        try { sessionStorage.setItem(requestKey, JSON.stringify({ id: requestId, body })); } catch { /* Sending remains available when storage is disabled. */ }
        const { error } = await supabase.rpc("client_portal_comment_on_deliverable", {
          p_deliverable_id: item.id,
          p_expected_version: item.version,
          p_body: body,
          p_request_id: requestId,
        });
        if (error) throw error;
        const { data } = await supabase.rpc("client_portal_deliverable_comments", { p_deliverable_id: item.id, p_expected_version: item.version });
        setCommentsFor({ deliverableId, version: item.version, items: (data ?? []) as Comment[] });
      } else {
        const demoComment = { id: crypto.randomUUID(), body: comment.trim(), created_at: new Date().toISOString(), author_name: workspace.contact_name };
        setCommentsFor((current) => ({ deliverableId, version: item.version, items: [...(current.deliverableId === deliverableId && current.version === item.version ? current.items : []), demoComment] }));
        writeDemoChatMessages([...readDemoChatMessages(), { ...demoComment, sender_profile_id: "demo-client", attachments: [], event_kind: "deliverable_comment", related_deliverable_id: item.id, related_version: item.version, deliverable_title: item.title, project_name: item.project_name }]);
      }
      setComment("");
      if (mode === "live") {
        const requestKey = `portal-comment-request:${workspace.selected_client_id}:${item.id}:v${item.version}`;
        try { sessionStorage.removeItem(requestKey); } catch { /* Ignore unavailable storage after a successful write. */ }
      }
      commentRequest.current = null;
      setCommentState("Comment added to your project conversation.");
    } catch (cause) {
      setCommentState(cause instanceof Error ? cause.message : "Your comment could not be sent.");
    } finally {
      setCommentBusy(false);
    }
  }
  async function openDeliverableFile(
    file: PortalDeliverable["attachments"][number],
    download: boolean,
  ) {
    const preview = download ? null : window.open("about:blank", "_blank");
    if (preview) preview.opener = null;
    if (!download && !preview) {
      setDownloadError("Allow pop-ups to preview this file in a new tab.");
      return;
    }
    setDownloading(file.id);
    setDownloadError("");
    try {
      if (mode === "demo") {
        const currentItem = workspace.deliverables.find(
          (record) => record.id === deliverableId,
        );
        if (!currentItem) throw new Error("This file is no longer available.");
        const content = `Ophanim client portal demo file\n\n${currentItem.title}\n${currentItem.description ?? ""}\n\nThis sample represents a file shared with a client.`;
        const demoName = file.file_name.replace(/\.pdf$/i, ".txt");
        const url = URL.createObjectURL(
          new Blob([content], { type: file.mime_type ?? "text/plain" }),
        );
        if (download) {
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = demoName;
          anchor.click();
        } else if (preview) preview.location.href = url;
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } else {
        if (!supabase) throw new Error("File access is not configured.");
        const { data, error } = await supabase.storage
          .from(file.bucket)
          .createSignedUrl(
            file.storage_path,
            60,
            download ? { download: file.file_name } : undefined,
          );
        if (error || !data?.signedUrl)
          throw (
            error ?? new Error("A secure download link could not be created.")
          );
        if (download) window.location.assign(data.signedUrl);
        else if (preview) preview.location.href = data.signedUrl;
      }
    } catch (error) {
      preview?.close();
      setDownloadError(
        error instanceof Error
          ? error.message
          : "The file could not be downloaded.",
      );
    } finally {
      setDownloading(null);
    }
  }
  return (
    <>
      <button className="back-link" onClick={() => navigate("/deliverables")}>
        <ArrowLeft size={15} /> All deliverables
      </button>
      <nav className="review-mobile-actions" aria-label="Deliverable shortcuts">
        <a className="button button-primary" href="#deliverable-review-actions"><FileCheck2 size={15} />Review actions</a>
        <a className="button button-outline" href="#deliverable-comment"><MessageCircle size={15} />Add comment</a>
      </nav>
      <div className="deliverable-detail-layout">
        <div className="deliverable-main-stack">
          <article className="deliverable-article">
            <div className="article-meta">
              <Status
                tone={
                  item.status === "approved"
                    ? "green"
                    : item.status === "client_changes_requested"
                      ? "yellow"
                      : "blue"
                }
              >
                {item.status === "published"
                  ? "Ready for your review"
                  : item.status === "approved"
                    ? "Approved"
                    : "Changes requested"}
              </Status>
              <span className="article-meta-mono">Version {item.version}</span>
              {item.published_at && (
                <span>
                  Shared{" "}
                  {date(item.published_at, {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>
            <h1>{item.title}</h1>
            <p className="article-project">
              <FolderKanban size={15} /> {item.project_name}
            </p>
            <div className="article-rule" />
            <div className="article-copy">
              {item.description
                ?.split("\n")
                .map((paragraph, i) => <p key={i}>{paragraph}</p>) ?? (
                <p>Your project team has shared this deliverable with you.</p>
              )}
            </div>
            {(item.kind === "file" || item.kind === "text" || item.attachments.length > 0) && (
              <div className="attachment-list">
                {item.attachments.length ? (
                  item.attachments.map((file) => (
                    <div className="file-placeholder" key={file.id}>
                      <span>
                        <FileText size={20} />
                      </span>
                      <div>
                        <b>{file.file_name}</b>
                        <small>
                          {Math.max(1, Math.round(file.size_bytes / 1024))} KB ·
                          Private project file
                        </small>
                      </div>
                      <button
                        className="file-action"
                        disabled={downloading === file.id}
                        onClick={() => void openDeliverableFile(file, false)}
                      >
                        <ExternalLink size={15} /> Preview
                      </button>
                      <button
                        className="file-action"
                        disabled={downloading === file.id}
                        onClick={() => void openDeliverableFile(file, true)}
                      >
                        <Download size={15} /> Download
                      </button>
                      {downloading === file.id && (
                        <span className="download-progress">Opening…</span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="file-placeholder">
                    <span>
                      <FileText size={20} />
                    </span>
                    <div>
                      <b>Summary only</b>
                      <small>No downloadable file is attached.</small>
                    </div>
                    <Clock3 size={16} />
                  </div>
                )}
                {downloadError && (
                  <p className="form-error" role="alert">
                    {downloadError}
                  </p>
                )}
              </div>
            )}
            {link && (
              <a
                href={link}
                target="_blank"
                rel="noreferrer"
                className="external-link"
              >
                <Globe2 size={17} />
                <span>
                  <b>Open shared link</b>
                  <small>{new URL(link).hostname}</small>
                </span>
                <ArrowUpRight size={16} />
              </a>
            )}
            {item.status === "client_changes_requested" &&
              item.client_response_note && (
                <div className="response-note">
                  <b>Your feedback</b>
                  <p>{item.client_response_note}</p>
                </div>
              )}
            <div className="article-note">
              <ShieldCheck size={16} />
              <span>
                Only your client team and the assigned Ophanim project team can
                see this work.
              </span>
            </div>
          </article>

          <section
            className="deliverable-discussion-card"
            aria-labelledby="deliverable-discussion-title"
          >
            <div className="discussion-card-header">
              <div className="discussion-heading">
                <span className="hairline-icon">
                  <MessageCircle size={16} />
                </span>
                <div>
                  <h2 id="deliverable-discussion-title">
                    Discuss this deliverable
                    <span className="workspace-count">{visibleComments.length}</span>
                  </h2>
                  <p>Notes posted here stay linked to version {item.version} and sync to project messages.</p>
                </div>
              </div>
              <button
                type="button"
                className="discussion-chat-link"
                onClick={() => navigate("/messages")}
              >
                Open messages <ArrowUpRight size={14} />
              </button>
            </div>

            {commentsError && (
              <p className="discussion-feedback" role="alert">
                {commentsError}
              </p>
            )}

            <div className="deliverable-comment-thread" aria-label="Comments on this version">
              {visibleComments.length > 0 ? (
                visibleComments.map((entry) => {
                  const initials = entry.author_name
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase();
                  return (
                    <article className="deliverable-comment-bubble" key={entry.id}>
                      <span className="deliverable-comment-avatar" aria-hidden="true">
                        {initials}
                      </span>
                      <div className="deliverable-comment-content">
                        <header>
                          <b>{entry.author_name}</b>
                          <time>
                            {date(entry.created_at, {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </time>
                        </header>
                        <p>{entry.body}</p>
                      </div>
                    </article>
                  );
                })
              ) : (
                <p className="deliverable-comment-empty">
                  No comments on this version yet. Start the discussion below.
                </p>
              )}
            </div>

            <form
              className="deliverable-comment-composer"
              onSubmit={(event) => void submitComment(event)}
            >
              <label htmlFor="deliverable-comment">Add a comment</label>
              <textarea
                id="deliverable-comment"
                rows={3}
                maxLength={5000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Share a thought or ask a question about this deliverable…"
              />
              <div className="discussion-actions">
                <small>{comment.length}/5,000</small>
                <button
                  className="button button-primary"
                  disabled={!comment.trim() || commentBusy}
                >
                  {commentBusy ? (
                    "Sending…"
                  ) : (
                    <>
                      <Send size={14} /> Add comment
                    </>
                  )}
                </button>
              </div>
              {commentState && (
                <p
                  className="discussion-feedback"
                  role={commentState.startsWith("Comment added") ? "status" : "alert"}
                >
                  {commentState}
                </p>
              )}
            </form>
          </section>
        </div>

        <aside id="deliverable-review-actions" className="review-panel" tabIndex={-1}>
          <span className="review-icon">
            {actionable ? (
              <FileCheck2 size={18} />
            ) : item.status === "approved" ? (
              <CheckCircle2 size={18} />
            ) : (
              <Clock3 size={18} />
            )}
          </span>
          <h2>
            {actionable
              ? "Your review"
              : item.status === "approved"
                ? "All set"
                : "Feedback sent"}
          </h2>
          <p>
            {actionable
              ? "Take a look and let the team know if this is ready to move forward."
              : item.status === "approved"
                ? "You approved this deliverable. Your project team has been notified."
                : "Your project team has received your feedback and will follow up."}
          </p>
          {actionable ? (
            <div className="review-actions">
              <button
                className="button button-primary button-wide"
                onClick={() => setShowApproveConfirm(true)}
              >
                <Check size={16} /> Approve deliverable
              </button>
              {showApproveConfirm && (
                <div
                  className="approval-confirm"
                  role="group"
                  aria-label="Confirm approval"
                >
                  <p>Approve this version?</p>
                  <button
                    className="button button-primary button-wide"
                    onClick={() => {
                      setShowApproveConfirm(false);
                      void onUpdate(item.id, "approved");
                    }}
                  >
                    Confirm approval
                  </button>
                  <button
                    className="button button-quiet button-wide"
                    onClick={() => setShowApproveConfirm(false)}
                  >
                    Keep reviewing
                  </button>
                </div>
              )}
              <button
                className="button button-outline button-wide"
                onClick={() => {
                  setShowApproveConfirm(false);
                  setShowRequest((v) => !v);
                }}
              >
                <ArrowDownRight size={16} /> Request a change
              </button>
              {showRequest && (
                <form
                  className="request-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (reason.trim().length >= 5) {
                      void onUpdate(
                        item.id,
                        "client_changes_requested",
                        reason,
                      );
                      setReason("");
                      setShowRequest(false);
                    }
                  }}
                >
                  <label htmlFor="request-reason">
                    What would you like us to adjust?
                  </label>
                  <textarea
                    id="request-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={4}
                    minLength={5}
                    maxLength={1000}
                    placeholder="Share a little detail so the team can make the right update…"
                    required
                  />
                  <small>{reason.length}/1,000 characters</small>
                  <button
                    className="button button-primary button-wide"
                    disabled={reason.trim().length < 5}
                  >
                    <Send size={15} /> Send feedback
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="response-confirmed">
              <CheckCircle2 size={17} /> Response recorded
            </div>
          )}
          <div className="review-facts">
            <span>
              <FileText size={14} /> Format
            </span>
            <b>
              {item.kind === "file"
                ? "File"
                : item.kind === "link"
                  ? "External link"
                  : "Document"}
            </b>
          </div>
          {mode === "demo" && (
            <p className="demo-footnote">
              Demo actions are saved in this browser.
            </p>
          )}
        </aside>
      </div>
    </>
  );
}
