import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { PortalWorkspace } from "../types";

function RingMetric({
  percent,
  strokeToken,
  label,
}: {
  percent: number;
  strokeToken: string;
  label: string;
}) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = c - (clamped / 100) * c;

  return (
    <div
      className="analytics-ring"
      role="img"
      aria-label={`${label}: ${clamped}%`}
    >
      <svg viewBox="0 0 60 60" width="56" height="56" aria-hidden="true">
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="var(--line)"
          strokeWidth="5"
        />
        <motion.circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke={strokeToken}
          strokeWidth="5"
          strokeLinecap="round"
          transform="rotate(-90 30 30)"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span>{clamped}%</span>
    </div>
  );
}

/** All records come from the company-scoped, published portal workspace RPC. */
export function PublishedAnalytics({
  workspace,
  projectId,
}: {
  workspace: PortalWorkspace;
  projectId: string;
}) {
  const matches = (id: string | null) =>
    projectId === "all" || id === projectId;
  const deliverables = workspace.deliverables.filter((d) =>
    matches(d.project_id),
  );
  const milestones = workspace.milestones.filter((m) => matches(m.project_id));
  const tickets = workspace.support_tickets.filter((t) =>
    matches(t.project_id),
  );
  const approved = deliverables.filter((d) => d.status === "approved").length;
  const changes = deliverables.filter(
    (d) => d.status === "client_changes_requested",
  ).length;
  const completedMilestones = milestones.filter(
    (m) => m.deliverable_count > 0 && m.approved_count === m.deliverable_count,
  ).length;
  const resolved = tickets.filter(
    (t) => t.status === "resolved" || t.status === "closed",
  ).length;

  const signOffPct = deliverables.length
    ? Math.round((approved / deliverables.length) * 100)
    : 0;
  const milestonePct = milestones.length
    ? Math.round((completedMilestones / milestones.length) * 100)
    : 0;
  const supportPct = tickets.length
    ? Math.round((resolved / tickets.length) * 100)
    : 0;

  return (
    <section
      className="workspace-panel mb-6"
      aria-label="Published work analytics"
    >
      <div className="workspace-panel-heading">
        <h2>Published work summary</h2>
      </div>
      <p className="workspace-panel-intro">
        Current shared records for{" "}
        {projectId === "all"
          ? "your selected company"
          : "the selected project"}
        . Progress covers client-visible deliverables only.
      </p>

      <div className="analytics-ring-grid">
        <Link to="/deliverables" className="analytics-ring-card">
          <RingMetric
            percent={signOffPct}
            strokeToken="var(--accent)"
            label="Deliverable sign-off"
          />
          <div className="analytics-ring-copy">
            <span>Deliverable sign-off</span>
            <strong>
              {approved} / {deliverables.length}
            </strong>
            <small>
              {changes} changes requested ·{" "}
              {deliverables.length - approved - changes} awaiting review
            </small>
          </div>
          <ArrowUpRight size={15} className="analytics-card-arrow" />
        </Link>

        <Link to="/timeline" className="analytics-ring-card">
          <RingMetric
            percent={milestonePct}
            strokeToken="var(--green)"
            label="Shared milestone completion"
          />
          <div className="analytics-ring-copy">
            <span>Shared milestone completion</span>
            <strong>
              {completedMilestones} / {milestones.length}
            </strong>
            <small>All shared deliverables approved</small>
          </div>
          <ArrowUpRight size={15} className="analytics-card-arrow" />
        </Link>

        <Link to="/support" className="analytics-ring-card">
          <RingMetric
            percent={supportPct}
            strokeToken="var(--ink)"
            label="Support resolution"
          />
          <div className="analytics-ring-copy">
            <span>Support resolution</span>
            <strong>{tickets.length ? `${supportPct}%` : "—"}</strong>
            <small>
              {resolved} resolved or closed / {tickets.length} tickets
            </small>
          </div>
          <ArrowUpRight size={15} className="analytics-card-arrow" />
        </Link>
      </div>

      {milestones.length ? (
        <div className="analytics-milestone-table-wrap">
          <table className="analytics-milestone-table">
            <caption className="sr-only">Published milestone progress</caption>
            <thead>
              <tr>
                <th>Milestone</th>
                <th>Completion</th>
                <th className="text-right">Approved / shared</th>
              </tr>
            </thead>
            <tbody>
              {milestones.map((m) => {
                const ratio = m.deliverable_count
                  ? Math.round((m.approved_count / m.deliverable_count) * 100)
                  : 0;
                return (
                  <tr key={m.id}>
                    <td>
                      <Link
                        to={`/projects/${m.project_id}`}
                        className="analytics-milestone-link"
                      >
                        {m.title}
                      </Link>
                    </td>
                    <td>
                      <div className="analytics-bar-track" aria-hidden="true">
                        <motion.span
                          initial={{ width: 0 }}
                          animate={{ width: `${ratio}%` }}
                          transition={{
                            duration: 0.65,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                      </div>
                    </td>
                    <td className="text-right tabular-nums">
                      {m.approved_count} / {m.deliverable_count}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
