import { Download, ExternalLink, X } from "lucide-react";
import { useEffect } from "react";

export interface PreviewFileState {
  url: string;
  fileName: string;
  mimeType?: string | null;
  revokeOnClose?: boolean;
}

export function FilePreviewModal({
  file,
  onClose,
  onDownload,
}: {
  file: PreviewFileState | null;
  onClose: () => void;
  onDownload?: () => void;
}) {
  useEffect(() => {
    if (!file) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [file, onClose]);

  if (!file) return null;

  const lower = file.fileName.toLowerCase();
  const isImage =
    file.mimeType?.startsWith("image/") ||
    /\.(png|jpe?g|gif|webp|svg)$/i.test(lower);

  return (
    <div
      className="portal-preview-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${file.fileName}`}
      onClick={onClose}
    >
      <div
        className="portal-preview-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="portal-preview-header">
          <div className="portal-preview-title">
            <b>{file.fileName}</b>
            <small>{file.mimeType ?? "Document preview"}</small>
          </div>
          <div className="portal-preview-actions">
            {onDownload && (
              <button
                type="button"
                className="button button-outline"
                onClick={onDownload}
              >
                <Download size={14} /> Download
              </button>
            )}
            <a
              className="button button-outline"
              href={file.url}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={14} /> Open tab
            </a>
            <button
              type="button"
              className="icon-button"
              aria-label="Close preview"
              onClick={onClose}
            >
              <X size={17} />
            </button>
          </div>
        </header>

        <div className="portal-preview-body">
          {isImage ? (
            <img src={file.url} alt={file.fileName} />
          ) : (
            <iframe title={file.fileName} src={file.url} />
          )}
        </div>
      </div>
    </div>
  );
}
