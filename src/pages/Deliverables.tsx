import { ArrowDownRight, ArrowLeft, ArrowUpRight, Check, CheckCircle2, Clock3, Download, ExternalLink, FileCheck2, FileText, FolderKanban, Globe2, Send, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { PortalMode } from "../lib/workspace";
import type { PortalDeliverable } from "../types";
import type { PortalWorkspace } from "../types";
import { supabase } from "../lib/supabase";
import { Status, PageHeading, EmptyState, NotFound } from "../components/PortalUi";
import { DeliverableRow } from "../components/DeliverableRow";
import { date } from "../lib/presentation";

export function DeliverablesPage({ workspace }: { workspace: PortalWorkspace }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<"all" | "review" | "approved">("all");
  const filtered = workspace.deliverables.filter(
    (item) =>
      filter === "all" ||
      (filter === "review"
        ? item.status === "published"
        : item.status === "approved"),
  );
  return (
    <>
      <PageHeading
        title="Deliverables"
        description="Work your team has shared for review and approval."
      />
      <div
        className="filter-tabs"
        role="tablist"
        aria-label="Filter deliverables"
      >
        {(
          [
            ["all", "All work"],
            ["review", "Needs review"],
            ["approved", "Approved"],
          ] as const
        ).map(([key, label]) => (
          <button
            role="tab"
            aria-selected={filter === key}
            className={filter === key ? "filter-active" : ""}
            key={key}
            onClick={() => setFilter(key)}
          >
            {label}
            {key === "review" && (
              <span>
                {
                  workspace.deliverables.filter((d) => d.status === "published")
                    .length
                }
              </span>
            )}
          </button>
        ))}
      </div>
      {filtered.length ? (
        <div className="deliverable-list-page">
          {filtered.map((item) => (
            <DeliverableRow
              key={item.id}
              item={item}
              onClick={() => navigate(`/deliverables/${item.id}`)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            filter === "review"
              ? "You’re all caught up"
              : "No work in this view yet"
          }
          body="New items shared by your project team will appear here."
        />
      )}
    </>
  );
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
  const { deliverableId = "" } = useParams();
  const navigate = useNavigate();
  const [reason, setReason] = useState("");
  const [showRequest, setShowRequest] = useState(false);
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState("");
  const item = workspace.deliverables.find((d) => d.id === deliverableId);
  if (!item)
    return (
      <NotFound
        title="Deliverable unavailable"
        onBack={() => navigate("/deliverables")}
      />
    );
  const actionable = item.status === "published";
  const link =
    item.link_url && /^https?:\/\//i.test(item.link_url) ? item.link_url : null;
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
      <div className="deliverable-detail-layout">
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
            <span>Version {item.version}</span>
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
          {item.kind === "file" && (
            <div className="attachment-list">
              {item.attachments.length ? (
                item.attachments.map((file) => (
                  <div className="file-placeholder" key={file.id}>
                    <span>
                      <FileText size={22} />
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
                      <ExternalLink size={16} /> Preview
                    </button>
                    <button
                      className="file-action"
                      disabled={downloading === file.id}
                      onClick={() => void openDeliverableFile(file, true)}
                    >
                      <Download size={16} /> Download
                    </button>
                    {downloading === file.id && (
                      <span className="download-progress">Opening…</span>
                    )}
                  </div>
                ))
              ) : (
                <div className="file-placeholder">
                  <span>
                    <FileText size={22} />
                  </span>
                  <div>
                    <b>File is being prepared</b>
                    <small>
                      Your project team will add the secure download here.
                    </small>
                  </div>
                  <Clock3 size={17} />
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
            <ShieldCheck size={17} />
            <span>
              Only your client team and the assigned Ophanim project team can
              see this work.
            </span>
          </div>
        </article>
        <aside className="review-panel">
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
