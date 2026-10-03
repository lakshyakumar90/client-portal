import { ArrowLeft, ArrowUpRight, Check, CircleHelp, Globe2, Sparkles } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import type { PortalWorkspace } from "../types";
import { Status, PageHeading, NotFound } from "../components/PortalUi";
import { DeliverableRow } from "../components/DeliverableRow";

export function ProjectsPage({ workspace }: { workspace: PortalWorkspace }) {
  const navigate = useNavigate();
  return (
    <>
      <PageHeading
        title="Your projects"
        description="A clear view of the work we’re doing together."
      />
      <div className="project-grid">
        {workspace.projects.map((project, index) => {
          const deliverables = workspace.deliverables.filter(
            (d) => d.project_id === project.id,
          );
          const approvedCount = deliverables.filter(
            (d) => d.status === "approved",
          ).length;
          const milestones = workspace.milestones.filter(
            (m) => m.project_id === project.id,
          );
          const pct = deliverables.length
            ? Math.round((approvedCount / deliverables.length) * 100)
            : 0;
          return (
            <button
              className={`project-card project-card-${index % 3}`}
              key={project.id}
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              <div className="project-card-top">
                <span className="project-symbol">
                  {index === 0 ? <Sparkles size={19} /> : <Globe2 size={19} />}
                </span>
                <Status
                  tone={
                    project.status === "active"
                      ? "blue"
                      : project.status === "completed"
                        ? "green"
                        : "neutral"
                  }
                >
                  {project.status.replace("_", " ")}
                </Status>
                <ArrowUpRight size={17} className="project-arrow" />
              </div>
              <h2>{project.name}</h2>
              <p>
                {milestones.length} milestones · {deliverables.length} shared
                deliverables
              </p>
              <div className="project-card-progress">
                <div className="feature-progress-head">
                  <span>Delivery progress</span>
                  <b>{pct}%</b>
                </div>
                <div className="progress-track">
                  <span style={{ width: `${pct}%` }} />
                </div>
              </div>
              <div className="project-card-bottom">
                <span>{milestones.length} milestones</span>
                <span>{deliverables.length} shared deliverables</span>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function ProjectDetail({ workspace }: { workspace: PortalWorkspace }) {
  const { projectId = "" } = useParams();
  const navigate = useNavigate();
  const project = workspace.projects.find((p) => p.id === projectId);
  if (!project)
    return (
      <NotFound
        title="Project unavailable"
        onBack={() => navigate("/projects")}
      />
    );
  const deliverables = workspace.deliverables.filter(
    (d) => d.project_id === projectId,
  );
  const milestones = workspace.milestones
    .filter((m) => m.project_id === projectId)
    .sort((a, b) => a.position - b.position);
  return (
    <>
      <button className="back-link" onClick={() => navigate("/projects")}>
        <ArrowLeft size={15} /> All projects
      </button>
      <div className="detail-heading">
        <div>
          <Status tone="blue">{project.status.replace("_", " ")}</Status>
          <h1>{project.name}</h1>
        </div>
        <div className="detail-summary">
          <span>
            {milestones.length}
            <small>Milestones</small>
          </span>
          <i />
          <span>
            {deliverables.length}
            <small>Deliverables</small>
          </span>
        </div>
      </div>
      <div className="detail-columns">
        <section className="detail-main">
          <div className="section-heading">
            <div>
              <h2>Project timeline</h2>
              <p>Milestones and deliverables shared with you.</p>
            </div>
          </div>
          {milestones.map((m) => (
            <section className="detail-milestone" key={m.id}>
              <div className="detail-milestone-head">
                <span
                  className={`timeline-number${m.approved_count === m.deliverable_count && m.deliverable_count ? " complete" : ""}`}
                >
                  {m.approved_count === m.deliverable_count &&
                  m.deliverable_count ? (
                    <Check size={13} />
                  ) : (
                    m.position
                  )}
                </span>
                <div>
                  <h3>{m.title}</h3>
                  <p>
                    {m.approved_count} of {m.deliverable_count} approved
                  </p>
                </div>
                <Status
                  tone={
                    m.deliverable_count &&
                    m.approved_count === m.deliverable_count
                      ? "green"
                      : "neutral"
                  }
                >
                  {m.deliverable_count &&
                  m.approved_count === m.deliverable_count
                    ? "Complete"
                    : "In progress"}
                </Status>
              </div>
              <div className="detail-deliverables">
                {deliverables
                  .filter((d) => d.milestone_id === m.id)
                  .map((d) => (
                    <DeliverableRow
                      key={d.id}
                      item={d}
                      onClick={() => navigate(`/deliverables/${d.id}`)}
                    />
                  ))}
              </div>
            </section>
          ))}
        </section>
        <aside className="detail-aside">
          <h3>Project at a glance</h3>
          <div className="glance-row">
            <span>Milestones</span>
            <b>{milestones.length}</b>
          </div>
          <div className="glance-row">
            <span>Shared work</span>
            <b>{deliverables.length} deliverables</b>
          </div>
          <div className="aside-note">
            <CircleHelp size={16} />
            <p>
              Your team will keep this project view up to date as work is shared
              and approved.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
