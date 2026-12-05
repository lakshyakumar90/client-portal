import { motion } from "framer-motion";
import { CollectionWorkspace } from "../components/CollectionWorkspace";
import { ArrowLeft, ArrowUpRight, Check, CircleHelp, Layers } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { PortalWorkspace } from "../types";
import { Status, PageHeading, NotFound, EmptyState } from "../components/PortalUi";
import { DeliverableRow } from "../components/DeliverableRow";

export function ProjectsPage({ workspace }: { workspace: PortalWorkspace }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const projects = workspace.projects.filter(
    (project) =>
      (status === "all" || project.status === status) &&
      project.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <PageHeading
        title="Your projects"
        description="A shared view of each project, its delivery stages, and sign-off progress."
      />
      <CollectionWorkspace
        search={search}
        onSearch={setSearch}
        searchLabel="Search projects"
        placeholder="Search projects…"
        activeCount={Number(status !== "all")}
        filters={
          <label>
            Status
            <select
              aria-label="Filter projects by status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">All statuses</option>
              {[...new Set(workspace.projects.map((item) => item.status))].map(
                (item) => (
                  <option key={item} value={item}>
                    {item.replaceAll("_", " ")}
                  </option>
                ),
              )}
            </select>
          </label>
        }
      >
        <p className="workspace-result-count">
          {projects.length} project{projects.length === 1 ? "" : "s"}
        </p>
        {projects.length ? (
          <section className="portal-projects-grid" aria-label="Projects">
            {projects.map((project, idx) => {
              const shared = workspace.deliverables.filter(
                (item) => item.project_id === project.id,
              );
              const approved = shared.filter(
                (item) => item.status === "approved",
              ).length;
              const review = shared.filter(
                (item) => item.status === "published",
              ).length;
              const milestones = workspace.milestones.filter(
                (item) => item.project_id === project.id,
              );
              const pct = shared.length
                ? Math.round((approved / shared.length) * 100)
                : 0;

              return (
                <motion.button
                  key={project.id}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.24,
                    delay: idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="workspace-project-record project-studio-card"
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <div className="project-card-top">
                    <span className="project-card-index">
                      {String(idx + 1).padStart(2, "0")}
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
                      {project.status.replaceAll("_", " ")}
                    </Status>
                    <ArrowUpRight size={16} className="project-card-arrow" />
                  </div>

                  <div className="project-card-body">
                    <h2>{project.name}</h2>
                    <p>
                      {milestones.length} delivery stage
                      {milestones.length === 1 ? "" : "s"}
                      {review > 0 ? ` · ${review} awaiting your review` : " · Up to date"}
                    </p>
                  </div>

                  <div className="project-card-progress">
                    <div className="project-card-progress-meta">
                      <span>Deliverables approved</span>
                      <b>
                        {approved} / {shared.length} <em>({pct}%)</em>
                      </b>
                    </div>
                    <span className="project-card-track" aria-hidden="true">
                      <motion.span
                        className={pct === 100 && shared.length > 0 ? "is-complete" : ""}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </span>
                  </div>

                  <div className="project-card-footer">
                    <span>
                      <Layers size={13} /> {shared.length} deliverable
                      {shared.length === 1 ? "" : "s"}
                    </span>
                    <span className="project-card-open">Open project</span>
                  </div>
                </motion.button>
              );
            })}
          </section>
        ) : (
          <EmptyState
            title={search ? "No matching projects" : "Your workspace is ready"}
            body={
              search
                ? "Try another project name or clear the search."
                : "Projects will appear here when your team shares them."
            }
          />
        )}
      </CollectionWorkspace>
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
  const approvedCount = deliverables.filter((d) => d.status === "approved").length;
  const completionPct = deliverables.length
    ? Math.round((approvedCount / deliverables.length) * 100)
    : 0;
  const milestones = workspace.milestones
    .filter((m) => m.project_id === projectId)
    .sort((a, b) => a.position - b.position);

  return (
    <>
      <button className="back-link" onClick={() => navigate("/projects")}>
        <ArrowLeft size={15} /> All projects
      </button>

      <header className="project-detail-hero">
        <div className="project-detail-hero-copy">
          <Status
            tone={
              project.status === "completed"
                ? "green"
                : project.status === "active"
                  ? "blue"
                  : "neutral"
            }
          >
            {project.status.replaceAll("_", " ")}
          </Status>
          <h1>{project.name}</h1>
          <p>Shared milestones, versioned deliverables, and sign-off history.</p>
        </div>

        <dl className="project-detail-stats" aria-label="Project totals">
          <div>
            <dt>Milestones</dt>
            <dd>{milestones.length}</dd>
          </div>
          <div>
            <dt>Deliverables</dt>
            <dd>{deliverables.length}</dd>
          </div>
          <div>
            <dt>Approved</dt>
            <dd>{completionPct}%</dd>
          </div>
        </dl>
      </header>

      <div className="detail-columns">
        <section className="detail-main">
          <div className="section-heading">
            <div>
              <h2>Delivery stages</h2>
              <p>Click any deliverable to preview files, comment, or sign off.</p>
            </div>
          </div>

          <div className="project-milestone-stack">
            {milestones.map((m, idx) => {
              const isComplete =
                m.deliverable_count > 0 &&
                m.approved_count === m.deliverable_count;
              const stageDeliverables = deliverables.filter(
                (d) => d.milestone_id === m.id,
              );
              return (
                <section className="detail-milestone" key={m.id}>
                  <div className="detail-milestone-head">
                    <span
                      className={`timeline-number${isComplete ? " complete" : ""}`}
                    >
                      {isComplete ? (
                        <Check size={13} />
                      ) : (
                        String(idx + 1).padStart(2, "0")
                      )}
                    </span>
                    <div className="detail-milestone-title">
                      <h3>{m.title}</h3>
                      <p>
                        {m.approved_count} of {m.deliverable_count} approved
                      </p>
                    </div>
                    <Status tone={isComplete ? "green" : "neutral"}>
                      {isComplete ? "Complete" : "In progress"}
                    </Status>
                  </div>

                  {stageDeliverables.length > 0 && (
                    <div className="detail-deliverables">
                      {stageDeliverables.map((d) => (
                        <DeliverableRow
                          key={d.id}
                          item={d}
                          onClick={() => navigate(`/deliverables/${d.id}`)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </section>

        <aside className="detail-aside">
          <h3>Project summary</h3>
          <div className="glance-row">
            <span>Milestones</span>
            <b>{milestones.length}</b>
          </div>
          <div className="glance-row">
            <span>Shared work</span>
            <b>{deliverables.length} deliverables</b>
          </div>
          <div className="glance-row">
            <span>Sign-off rate</span>
            <b>
              {approvedCount} / {deliverables.length}
            </b>
          </div>
          <div className="aside-note">
            <CircleHelp size={16} />
            <p>
              Your Ophanim team updates this view whenever new work is published
              or revised.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
