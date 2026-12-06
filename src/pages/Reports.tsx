import { CollectionWorkspace } from "../components/CollectionWorkspace";
import { FilePreviewModal, type PreviewFileState } from "../components/FilePreviewModal";
import { ArrowRight, Download, ExternalLink, FileText } from "lucide-react";
import { useState } from "react";
import type { PortalMode } from "../lib/workspace";
import type { PortalWorkspace } from "../types";
import { supabase } from "../lib/supabase";
import { Status, PageHeading, EmptyState } from "../components/PortalUi";
import { date } from "../lib/presentation";

export function ReportsPage({
  workspace,
  mode,
}: {
  workspace: PortalWorkspace;
  mode: PortalMode;
}) {
  const [expandedReport, setExpandedReport] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState("");
  const [previewFile, setPreviewFile] = useState<PreviewFileState | null>(null);
  const [previewSource, setPreviewSource] = useState<{
    file: PortalWorkspace["reports"][number]["attachments"][number];
    body: string;
  } | null>(null);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const project = workspace.projects.some((item) => item.id === projectFilter) ? projectFilter : 'all';
  const visibleReports = workspace.reports.filter((item) => (project === 'all' || item.project_id === project) && `${item.title} ${item.project_name ?? ''} ${item.body}`.toLowerCase().includes(search.trim().toLowerCase()));

  function closePreview() {
    if (previewFile?.revokeOnClose) URL.revokeObjectURL(previewFile.url);
    setPreviewFile(null);
    setPreviewSource(null);
  }

  async function openReportAttachment(
    file: PortalWorkspace["reports"][number]["attachments"][number],
    reportBody: string,
    download: boolean,
  ) {
    setDownloading(file.id);
    setDownloadError("");
    try {
      if (mode === "demo") {
        const url = URL.createObjectURL(
          new Blob(
            [
              `${reportBody}\n\nSample report attachment from the client portal demo.`,
            ],
            { type: file.mime_type ?? "text/plain" },
          ),
        );
        if (download) {
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = file.file_name;
          anchor.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        } else {
          setPreviewSource({ file, body: reportBody });
          setPreviewFile({ url, fileName: file.file_name, mimeType: file.mime_type, revokeOnClose: true });
        }
      } else {
        if (!supabase) throw new Error("File access is not configured.");
        const { data, error } = await supabase.storage
          .from(file.bucket)
          .createSignedUrl(
            file.storage_path,
            300,
            download ? { download: file.file_name } : undefined,
          );
        if (error || !data?.signedUrl)
          throw (
            error ?? new Error("A secure download link could not be created.")
          );
        if (download) {
          window.location.assign(data.signedUrl);
        } else {
          setPreviewSource({ file, body: reportBody });
          setPreviewFile({ url: data.signedUrl, fileName: file.file_name, mimeType: file.mime_type });
        }
      }
    } catch (error) {
      setDownloadError(
        error instanceof Error
          ? error.message
          : "This report file could not be downloaded.",
      );
    } finally {
      setDownloading(null);
    }
  }

  return (
    <>
      <PageHeading
        title="Reports"
        description="Monthly progress reports and PDF attachments shared by your Ophanim project team."
      />
      <CollectionWorkspace
        search={search}
        onSearch={setSearch}
        searchLabel="Search reports"
        placeholder="Search shared reports…"
        activeCount={Number(project !== "all")}
        filters={
          <label>
            Project
            <select
              aria-label="Filter reports by project"
              value={project}
              onChange={(event) => setProjectFilter(event.target.value)}
            >
              <option value="all">All projects</option>
              {workspace.projects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        }
      >
        {visibleReports.length ? (
          <div className="reports-grid">
            {visibleReports.map((report, i) => {
              const isLong = report.body.length > 260;
              const expanded = expandedReport === report.id;
              return (
                <article
                  className={`report-card report-card-${i % 2}`}
                  key={report.id}
                >
                  <div className="report-card-top">
                    <span className="report-date-tile">
                      <small>
                        {date(report.month, { month: "short" }).toUpperCase()}
                      </small>
                      <b>{new Date(`${report.month}T12:00:00`).getFullYear()}</b>
                    </span>
                    <Status tone="green">Published</Status>
                  </div>
                  <h2>{report.title}</h2>
                  <p className="report-project">
                    {report.project_name ?? "Across your projects"}{" "}
                    <span>·</span> Shared {date(report.published_at)}
                  </p>
                  <div
                    className={`report-body${expanded || !isLong ? " report-body-expanded" : ""}`}
                  >
                    {report.body}
                  </div>
                  {report.attachments.length > 0 && (
                    <div className="report-attachments">
                      <b>Attached files ({report.attachments.length})</b>
                      {report.attachments.map((file) => (
                        <div className="report-attachment" key={file.id}>
                          <FileText size={17} />
                          <span>
                            <strong>{file.file_name}</strong>
                            <small>
                              {Math.max(1, Math.round(file.size_bytes / 1024))} KB
                              · Private report file
                            </small>
                          </span>
                          <div className="report-file-actions">
                            <button
                              type="button"
                              onClick={() =>
                                void openReportAttachment(
                                  file,
                                  report.body,
                                  false,
                                )
                              }
                            >
                              <ExternalLink size={14} /> Preview
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void openReportAttachment(file, report.body, true)
                              }
                            >
                              <Download size={14} /> Download
                            </button>
                          </div>
                          {downloading === file.id && (
                            <span className="download-progress">Opening…</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {downloadError && (
                    <p className="form-error" role="alert">
                      {downloadError}
                    </p>
                  )}
                  {isLong && (
                    <button
                      className="button button-text"
                      aria-expanded={expanded}
                      onClick={() => {
                        setExpandedReport(expanded ? null : report.id);
                        setDownloadError("");
                      }}
                    >
                      {expanded ? "Show less" : "Read full report"}{" "}
                      <ArrowRight size={14} />
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title={
              search || project !== "all"
                ? "No matching updates"
                : "Your project updates will appear here"
            }
            body={
              search || project !== "all"
                ? "Try another search or clear the project filter."
                : "When your team publishes a report, you’ll find it here."
            }
          />
        )}
      </CollectionWorkspace>
      <FilePreviewModal
        file={previewFile}
        onClose={closePreview}
        onDownload={
          previewSource
            ? () => void openReportAttachment(previewSource.file, previewSource.body, true)
            : undefined
        }
      />
    </>
  );
}
