import { ArrowRight, FileCheck2, FileText, Globe2 } from "lucide-react";
import type { PortalDeliverable } from "../types";
import { Status } from "../components/PortalUi";
import { date } from "../lib/presentation";

export function DeliverableRow({
  item,
  onClick,
}: {
  item: PortalDeliverable;
  onClick: () => void;
}) {
  const titleIcon =
    item.kind === "link" ? (
      <Globe2 size={18} />
    ) : item.kind === "file" ? (
      <FileText size={18} />
    ) : (
      <FileCheck2 size={18} />
    );
  const status =
    item.status === "approved" ? (
      <Status tone="green">Approved</Status>
    ) : item.status === "client_changes_requested" ? (
      <Status tone="yellow">Changes requested</Status>
    ) : (
      <Status tone="blue">Ready for review</Status>
    );
  return (
    <button className="deliverable-row" onClick={onClick}>
      <span className="deliverable-kind">{titleIcon}</span>
      <span className="deliverable-info">
        <b>{item.title}</b>
        <small>
          {item.project_name} <span>·</span> {item.published_at ? date(item.published_at, { month: "short", day: "numeric" }) : "Shared date unavailable"}
        </small>
      </span>
      <span className="deliverable-row-version">v{item.version}</span>
      {status}
      <ArrowRight size={15} className="row-arrow" />
    </button>
  );
}
