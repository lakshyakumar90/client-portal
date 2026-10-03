import { ArrowLeft, FolderKanban, XCircle } from "lucide-react";
import type React from "react";

export function Status({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "blue" | "green" | "yellow";
}) {
  return (
    <span className={`status status-${tone}`}>
      <span className="status-dot" />
      {children}
    </span>
  );
}

export function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="empty-state">
      <span>
        <FolderKanban size={21} />
      </span>
      <h2>{title}</h2>
      <p>{body}</p>
    </div>
  );
}

export function NotFound({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="not-found">
      <span>
        <XCircle size={23} />
      </span>
      <h1>{title}</h1>
      <p>
        This item may have moved or may no longer be available to your account.
      </p>
      <button className="button button-outline" onClick={onBack}>
        <ArrowLeft size={14} /> Go back
      </button>
    </div>
  );
}
