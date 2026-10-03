import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, Check, CheckCircle2, Clock3, FileCheck2, FileText, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { PortalWorkspace } from "../types";
import { PageHeading } from "../components/PortalUi";
import { DeliverableRow } from "../components/DeliverableRow";
import { date } from "../lib/presentation";

export function Overview({ workspace }: { workspace: PortalWorkspace }) {
  const navigate = useNavigate();
  const [activeProjectId, setActiveProjectId] = useState(
    workspace.projects[0]?.id ?? "",
  );
  const activeProject =
    workspace.projects.find((p) => p.id === activeProjectId) ??
    workspace.projects[0];
  const actions = workspace.deliverables.filter(
    (d) => d.status === "published",
  );
  const projectDeliverables = workspace.deliverables.filter(
    (d) => d.project_id === activeProject?.id,
  );
  const nextMilestone = workspace.milestones
    .filter(
      (m) =>
        m.project_id === activeProject?.id &&
        m.approved_count < m.deliverable_count,
    )
    .sort((a, b) => a.position - b.position)[0];

  return (
    <>
      <PageHeading
        title={`Good morning, ${workspace.contact_name.split(" ")[0]}`}
        description="Here’s what’s moving across your projects."
        action={
          <button
            className="button button-outline heading-action"
            onClick={() => navigate("/projects")}
          >
            All projects <ArrowRight size={15} />
          </button>
        }
      />
      <section className="overview-layout">
        <div className="main-column">
          <section className="project-feature">
            <div className="feature-top">
              <div>
                <div className="feature-label">
                  <span className="live-pulse" /> PROJECT IN FOCUS
                </div>
                <h2>{activeProject?.name ?? "Your workspace is ready"}</h2>
                <p>
                  {activeProject
                    ? `${projectDeliverables.length} shared deliverables · ${workspace.milestones.filter((m) => m.project_id === activeProject.id).length} milestones`
                    : "Your project team will share updates here."}
                </p>
              </div>
              <button
                className="feature-open"
                onClick={() =>
                  activeProject && navigate(`/projects/${activeProject.id}`)
                }
                aria-label="Open project"
              >
                <ArrowUpRight size={19} />
              </button>
            </div>
            <div className="feature-progress">
              <div className="feature-progress-head">
                <span>Delivery progress</span>
                <b>
                  {projectDeliverables.length
                    ? Math.round(
                        (projectDeliverables.filter(
                          (d) => d.status === "approved",
                        ).length /
                          projectDeliverables.length) *
                          100,
                      )
                    : 0}
                  %
                </b>
              </div>
              <div className="progress-track">
                <span
                  style={{
                    width: `${projectDeliverables.length ? Math.round((projectDeliverables.filter((d) => d.status === "approved").length / projectDeliverables.length) * 100) : 0}%`,
                  }}
                />
              </div>
              <div className="progress-caption">
                <span>
                  {
                    projectDeliverables.filter((d) => d.status === "approved")
                      .length
                  }{" "}
                  approved
                </span>
                <span>{projectDeliverables.length} shared deliverables</span>
              </div>
            </div>
            <div className="feature-bottom">
              <div className="milestone-teaser">
                <span className="mini-icon">
                  <CalendarDays size={16} />
                </span>
                <span>
                  <small>NEXT MILESTONE</small>
                  <b>{nextMilestone?.title ?? "All caught up"}</b>
                </span>
                <span className="milestone-date">
                  {nextMilestone ? "In progress" : "✓"}
                </span>
              </div>
              <div className="feature-project-select">
                {workspace.projects.map((project, i) => (
                  <button
                    key={project.id}
                    aria-label={`Show ${project.name}`}
                    title={project.name}
                    className={
                      project.id === activeProject?.id ? "selected" : ""
                    }
                    onClick={() => setActiveProjectId(project.id)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </section>
          <section className="section-block">
            <div className="section-heading">
              <div>
                <h2>Your project timeline</h2>
                <p>Milestones and shared work, in one view.</p>
              </div>
              <button
                className="button button-text"
                onClick={() =>
                  navigate(
                    activeProject
                      ? `/projects/${activeProject.id}`
                      : "/projects",
                  )
                }
              >
                View timeline <ArrowRight size={15} />
              </button>
            </div>
            <div className="milestone-list">
              {workspace.milestones
                .filter((m) => m.project_id === activeProject?.id)
                .map((milestone, index, all) => {
                  const done =
                    milestone.deliverable_count > 0 &&
                    milestone.approved_count === milestone.deliverable_count;
                  const current =
                    !done &&
                    all.findIndex(
                      (m) => m.approved_count < m.deliverable_count,
                    ) === index;
                  return (
                    <div
                      className={`milestone-row${done ? " milestone-done" : ""}${current ? " milestone-current" : ""}`}
                      key={milestone.id}
                    >
                      <div className="milestone-line">
                        <span className="milestone-node">
                          {done ? (
                            <Check size={13} />
                          ) : current ? (
                            <span />
                          ) : (
                            index + 1
                          )}
                        </span>
                      </div>
                      <div className="milestone-copy">
                        <div className="milestone-title-line">
                          <b>{milestone.title}</b>
                          <span>
                            {done
                              ? "Complete"
                              : current
                                ? "In progress"
                                : "Upcoming"}
                          </span>
                        </div>
                        <div className="milestone-subline">
                          <span>
                            {milestone.approved_count} of{" "}
                            {milestone.deliverable_count} deliverables approved
                          </span>
                        </div>
                        <div className="mini-progress">
                          <span
                            style={{
                              width: `${milestone.deliverable_count ? (milestone.approved_count / milestone.deliverable_count) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>
          <section className="section-block">
            <div className="section-heading">
              <div>
                <h2>Recently shared</h2>
                <p>Latest deliverables from your team.</p>
              </div>
              <button
                className="button button-text"
                onClick={() => navigate("/deliverables")}
              >
                All deliverables <ArrowRight size={15} />
              </button>
            </div>
            <div className="recent-list">
              {workspace.deliverables
                .slice()
                .sort((a, b) =>
                  (b.published_at ?? "").localeCompare(a.published_at ?? ""),
                )
                .slice(0, 3)
                .map((item) => (
                  <DeliverableRow
                    key={item.id}
                    item={item}
                    onClick={() => navigate(`/deliverables/${item.id}`)}
                  />
                ))}
            </div>
          </section>
        </div>
        <aside className="side-column">
          <section className="awaiting-panel">
            <div className="side-heading">
              <span className="side-icon side-icon-blue">
                <FileCheck2 size={17} />
              </span>
              <span>
                <h2>Waiting on you</h2>
                <small>
                  {actions.length
                    ? `${actions.length} item${actions.length > 1 ? "s" : ""} ready to review`
                    : "You’re all caught up"}
                </small>
              </span>
              <span className="action-count">{actions.length}</span>
            </div>
            {actions.length ? (
              <div className="awaiting-list">
                {actions.slice(0, 3).map((item) => (
                  <button
                    className="awaiting-item"
                    key={item.id}
                    onClick={() => navigate(`/deliverables/${item.id}`)}
                  >
                    <span className="awaiting-thumb">
                      <FileText size={18} />
                    </span>
                    <span className="awaiting-text">
                      <b>{item.title}</b>
                      <small>{item.project_name}</small>
                      <small className="awaiting-time">
                        <Clock3 size={12} /> Shared {date(item.published_at)}
                      </small>
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                ))}
                <button
                  className="awaiting-footer"
                  onClick={() => navigate("/deliverables")}
                >
                  Review all <ArrowRight size={14} />
                </button>
              </div>
            ) : (
              <div className="all-caught-up">
                <span>
                  <CheckCircle2 size={24} />
                </span>
                <b>Nothing needs your attention</b>
                <p>We’ll let you know when new work is ready for review.</p>
              </div>
            )}
          </section>
          <section className="next-panel">
            <div className="side-heading">
              <span className="side-icon side-icon-yellow">
                <CalendarDays size={17} />
              </span>
              <span>
                <h2>Next milestone</h2>
                <small>Project progress</small>
              </span>
            </div>
            <div className="upcoming-date">
              <div className="date-tile">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <b>{nextMilestone?.title ?? "No milestones in progress"}</b>
                <span>
                  {activeProject?.name ?? "Your team will share updates here."}
                </span>
              </div>
            </div>
          </section>
          <section className="report-panel">
            <div className="report-top">
              <span className="side-icon side-icon-green">
                <FileText size={16} />
              </span>
              <span className="report-month">LATEST UPDATE</span>
              <MoreHorizontal size={17} />
            </div>
            <h3>{workspace.reports[0]?.title ?? "Project updates"}</h3>
            <p>
              {workspace.reports[0]?.body.slice(0, 124) ??
                "Your team’s published reports will appear here."}
              {workspace.reports[0] ? "…" : ""}
            </p>
            <div className="report-bottom">
              <span>
                {workspace.reports[0]
                  ? date(workspace.reports[0].published_at, {
                      month: "short",
                      day: "numeric",
                    })
                  : "No reports yet"}
              </span>
              <button
                className="button button-text"
                onClick={() => navigate("/reports")}
              >
                Read update <ArrowRight size={14} />
              </button>
            </div>
          </section>
          <section className="contact-panel">
            <span className="contact-avatar">OP</span>
            <div>
              <small>YOUR PROJECT TEAM</small>
              <b>Here when you need us</b>
              <Link to="/support">
                Send us a note <ArrowUpRight size={13} />
              </Link>
            </div>
            <ArrowDownRight size={15} className="contact-corner" />
          </section>
        </aside>
      </section>
    </>
  );
}


