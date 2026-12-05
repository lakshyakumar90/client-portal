import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileText,
  FolderKanban,
  LifeBuoy,
  MessageCircle,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { PortalWorkspace } from "../types";
import { PageHeading, Status } from "../components/PortalUi";
import { DeliverableRow } from "../components/DeliverableRow";
import { CountUpNumber } from "../components/PortalMotion";
import { date } from "../lib/presentation";

function SemiCircleGauge({
  approved,
  total,
}: {
  approved: number;
  total: number;
}) {
  const pct = total > 0 ? Math.round((approved / total) * 100) : 0;
  const radius = 54;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div
      className="portal-semi-gauge"
      role="img"
      aria-label={`${pct}% deliverables approved`}
    >
      <svg viewBox="0 0 140 82" width="140" height="82" aria-hidden="true">
        <path
          d="M 16 70 A 54 54 0 0 1 124 70"
          fill="none"
          stroke="var(--line)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <motion.path
          d="M 16 70 A 54 54 0 0 1 124 70"
          fill="none"
          stroke={pct === 100 && total > 0 ? "var(--green)" : "var(--accent)"}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="portal-semi-gauge-label">
        <strong>{pct}%</strong>
        <span>Approved</span>
      </div>
    </div>
  );
}

export function Overview({ workspace }: { workspace: PortalWorkspace }) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(workspace.projects[0]?.id ?? "");
  const project =
    workspace.projects.find((item) => item.id === selected) ??
    workspace.projects[0];
  const reviews = workspace.deliverables.filter(
    (item) => item.status === "published",
  );
  const shared = workspace.deliverables.filter(
    (item) => item.project_id === project?.id,
  );
  const approved = shared.filter((item) => item.status === "approved").length;
  const milestones = workspace.milestones
    .filter((item) => item.project_id === project?.id)
    .sort((a, b) => a.position - b.position);
  const next = milestones.find(
    (item) => item.approved_count < item.deliverable_count,
  );
  const latest = workspace.deliverables
    .filter((item) => item.published_at)
    .sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""))
    .slice(0, 4);
  const report = workspace.reports[0];
  const openTickets = workspace.support_tickets.filter(
    (item) => item.status !== "resolved" && item.status !== "closed",
  );
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  const kpis = [
    {
      index: "01",
      label: "Active projects",
      value: workspace.projects.length,
      sub: `${workspace.projects.filter((p) => p.status === "active").length} in flight`,
      to: "/projects",
      state: "neutral",
    },
    {
      index: "02",
      label: "Shared deliverables",
      value: workspace.deliverables.length,
      sub: `${workspace.deliverables.filter((d) => d.status === "approved").length} approved`,
      to: "/deliverables",
      state: "sage",
    },
    {
      index: "03",
      label: "Awaiting review",
      value: reviews.length,
      sub: reviews.length ? "Needs sign-off" : "All caught up",
      to: "/deliverables",
      state: reviews.length ? "clay" : "sage",
    },
    {
      index: "04",
      label: "Published updates",
      value: workspace.reports.length,
      sub: openTickets.length ? `${openTickets.length} open support` : "Support clear",
      to: "/reports",
      state: "neutral",
    },
  ] as const;

  return (
    <>
      <PageHeading
        title={`${greeting}, ${workspace.contact_name.split(" ")[0]}`}
        description={`${todayLabel} · Everything moving across your projects.`}
        action={
          <Link className="button button-primary" to="/messages">
            <MessageCircle size={15} />
            Message your team
          </Link>
        }
      />

      <dl className="portal-kpi-ledger" aria-label="Company workspace totals">
        {kpis.map(({ index, label, value, sub, to, state }, idx) => (
          <motion.div
            key={label}
            className="portal-kpi-cell"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.28,
              delay: idx * 0.045,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="portal-kpi-head">
              <span className="portal-kpi-index">{index}</span>
              <dt>{label}</dt>
            </div>
            <dd>
              <CountUpNumber value={value} />
            </dd>
            <div className="portal-kpi-foot">
              <span className={`portal-kpi-tag is-${state}`}>{sub}</span>
              <Link to={to} className="portal-kpi-link">
                Open <ArrowUpRight size={13} />
              </Link>
            </div>
          </motion.div>
        ))}
      </dl>

      <div className="overview-workbench">
        <motion.section
          className="workspace-panel overview-review"
          aria-labelledby="needs-review-title"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="workspace-panel-heading">
            <div className="workspace-section-title">
              <span className="hairline-icon">
                <FileCheck2 size={15} />
              </span>
              <h2 id="needs-review-title">Needs your review</h2>
              <span className="workspace-count">{reviews.length}</span>
            </div>
            <Link to="/deliverables" className="workspace-text-link">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          <p className="workspace-panel-intro">
            {reviews.length
              ? "Your feedback keeps the next delivery stage moving."
              : "You’re all caught up. New shared work will appear here."}
          </p>
          {reviews.length ? (
            <div className="workspace-review-list">
              {reviews.slice(0, 4).map((item) => (
                <Link
                  className="workspace-review-item"
                  key={item.id}
                  to={`/deliverables/${item.id}`}
                >
                  <span className="workspace-file-icon">
                    <FileText size={17} />
                  </span>
                  <div>
                    <b>{item.title}</b>
                    <span>{item.project_name}</span>
                  </div>
                  <span className="workspace-version">v{item.version}</span>
                  <span className="workspace-review-action">
                    Review <ArrowRight size={14} />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="workspace-clear-state">
              <span className="clear-state-ring">
                <CheckCircle2 size={22} />
              </span>
              <b>No decisions waiting on you</b>
              <p>See your latest shared work below.</p>
            </div>
          )}
          <div className="workspace-panel-foot">
            <Clock3 size={14} />
            <span>
              Review the current version, then approve or leave feedback.
            </span>
          </div>
        </motion.section>

        <motion.section
          className="workspace-panel overview-project"
          aria-label="Project progress"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="workspace-panel-heading">
            <div className="workspace-section-title">
              <span className="hairline-icon">
                <FolderKanban size={15} />
              </span>
              <h2>Project in focus</h2>
            </div>
            {project && (
              <Link
                to={`/projects/${project.id}`}
                className="workspace-icon-link"
                aria-label="Open project"
              >
                <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
          {workspace.projects.length > 1 ? (
            <select
              className="workspace-project-picker"
              aria-label="Project in focus"
              value={project?.id ?? ""}
              onChange={(event) => setSelected(event.target.value)}
            >
              {workspace.projects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          ) : (
            <h3 className="workspace-project-name">
              {project?.name ?? "Your workspace is ready"}
            </h3>
          )}
          <div className="workspace-project-status">
            <Status tone={project?.status === "completed" ? "green" : "blue"}>
              {project?.status.replaceAll("_", " ") ?? "Waiting for shared work"}
            </Status>
          </div>

          <div className="overview-gauge-wrap">
            <SemiCircleGauge approved={approved} total={shared.length} />
            <div className="overview-gauge-meta">
              <div className="workspace-progress-label">
                <span>Shared deliverables</span>
                <b>
                  {approved}
                  <span> / {shared.length}</span>
                </b>
              </div>
              <div
                className="workspace-segment-progress"
                role="img"
                aria-label={`${approved} of ${shared.length} shared deliverables approved`}
              >
                {Array.from(
                  { length: Math.min(12, Math.max(shared.length, 1)) },
                  (_, index) => (
                    <span
                      key={index}
                      className={
                        index <
                        (shared.length > 12
                          ? Math.round((approved / shared.length) * 12)
                          : approved)
                          ? "is-complete"
                          : ""
                      }
                    />
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="workspace-next-stage">
            <span className="workspace-stage-icon">
              <Clock3 size={15} />
            </span>
            <div>
              <small>Next delivery stage</small>
              <b>
                {next?.title ??
                  (shared.length
                    ? "All shared stages reviewed"
                    : "Your team will share the next stage")}
              </b>
            </div>
          </div>
        </motion.section>

        <motion.section
          className="workspace-panel overview-deliveries"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="workspace-panel-heading">
            <div className="workspace-section-title">
              <span className="hairline-icon">
                <FileText size={15} />
              </span>
              <h2>Recently shared</h2>
            </div>
            <Link to="/deliverables" className="workspace-text-link">
              All deliverables <ArrowUpRight size={14} />
            </Link>
          </div>
          {latest.length ? (
            <div className="recent-list">
              {latest.map((item) => (
                <DeliverableRow
                  key={item.id}
                  item={item}
                  onClick={() => navigate(`/deliverables/${item.id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="workspace-inline-empty">
              Deliverables will appear here when your team publishes them.
            </div>
          )}
        </motion.section>

        <motion.section
          className="workspace-panel overview-milestones"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="workspace-panel-heading">
            <div className="workspace-section-title">
              <span className="hairline-icon">
                <Clock3 size={15} />
              </span>
              <h2>Delivery stages</h2>
            </div>
            <Link to="/timeline" className="workspace-text-link">
              Timeline <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="workspace-stage-list">
            {milestones.length ? (
              milestones.map((item, index) => {
                const complete =
                  item.deliverable_count > 0 &&
                  item.approved_count === item.deliverable_count;
                const current = item.id === next?.id;
                return (
                  <Link
                    key={item.id}
                    to={`/projects/${item.project_id}`}
                    className={`workspace-stage-row${complete ? " is-complete" : ""}${current ? " is-current" : ""}`}
                  >
                    <span className="workspace-stage-node">
                      {complete ? <Check size={13} /> : index + 1}
                    </span>
                    <div>
                      <b>{item.title}</b>
                      <small>
                        {complete
                          ? "Shared work approved"
                          : current
                            ? "In progress"
                            : "Upcoming"}
                      </small>
                    </div>
                    <span className="stage-ratio-pill">
                      {item.approved_count}/{item.deliverable_count}
                    </span>
                  </Link>
                );
              })
            ) : (
              <p className="workspace-inline-empty">
                Your team will share delivery stages here.
              </p>
            )}
          </div>
        </motion.section>
      </div>

      <div className="overview-bottom-grid">
        <section className="workspace-update-bar">
          <span className="hairline-icon">
            <FileText size={16} />
          </span>
          <div>
            <b>{report?.title ?? "Project updates"}</b>
            <p>
              {report
                ? `${date(report.published_at, { month: "short", day: "numeric" })} — ${report.body.slice(0, 110)}${report.body.length > 110 ? "…" : ""}`
                : "Published project reports will appear here."}
            </p>
          </div>
          <Link to="/reports" className="button button-outline">
            {report ? "Read update" : "View reports"}
            <ArrowUpRight size={14} />
          </Link>
        </section>

        <section
          className="workspace-update-bar"
          aria-label="Support and team communication"
        >
          <span className="hairline-icon">
            <LifeBuoy size={16} />
          </span>
          <div>
            <b>
              {openTickets.length
                ? `${openTickets.length} open support ${openTickets.length === 1 ? "request" : "requests"}`
                : "Support & team communication"}
            </b>
            <p>
              {openTickets.length
                ? `Latest: ${openTickets[0].subject} (${openTickets[0].status.replaceAll("_", " ")})`
                : "No open support requests. Message your team or open a request anytime."}
            </p>
          </div>
          <Link to="/support" className="button button-outline">
            {openTickets.length ? "View support" : "Open support"}
            <ArrowUpRight size={14} />
          </Link>
        </section>
      </div>
    </>
  );
}
