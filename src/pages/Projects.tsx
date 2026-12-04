import { motion } from "framer-motion";
import { CollectionWorkspace } from "../components/CollectionWorkspace";
import { ArrowLeft, ArrowUpRight, Check, CircleHelp, FolderKanban } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { PortalWorkspace } from "../types";
import { Status, PageHeading, NotFound, EmptyState } from "../components/PortalUi";
import { DeliverableRow } from "../components/DeliverableRow";

export function ProjectsPage({ workspace }: { workspace: PortalWorkspace }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const projects = workspace.projects.filter((project) => (status === "all" || project.status === status) && project.name.toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    <PageHeading title="Your projects" description="A shared view of each project and its delivery stages." />
    <CollectionWorkspace search={search} onSearch={setSearch} searchLabel="Search projects" placeholder="Search projects…" activeCount={Number(status !== 'all')} filters={<label>Status<select aria-label="Filter projects by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{[...new Set(workspace.projects.map((item) => item.status))].map((item) => <option key={item} value={item}>{item.replaceAll('_',' ')}</option>)}</select></label>}>
    <p className="workspace-result-count">{projects.length} project{projects.length === 1 ? '' : 's'}</p>
    {projects.length ? <section className="workspace-project-list" aria-label="Projects"><div className="workspace-project-list-head" aria-hidden="true"><span>Project</span><span>Status</span><span>Shared work</span><span>Approved</span><span/></div>{projects.map((project) => {
      const shared = workspace.deliverables.filter((item) => item.project_id === project.id);
      const approved = shared.filter((item) => item.status === "approved").length;
      const review = shared.filter((item) => item.status === "published").length;
      const milestones = workspace.milestones.filter((item) => item.project_id === project.id);
      return <motion.button key={project.id} whileHover={{ y: -2 }} whileTap={{ scale: 0.995 }} transition={{ duration: 0.15 }} className="workspace-project-record" onClick={() => navigate(`/projects/${project.id}`)}><span className="workspace-project-record-title"><span className="workspace-file-icon bg-violet-500/12 text-violet-600 dark:text-violet-300"><FolderKanban size={18}/></span><span><b>{project.name}</b><small>{milestones.length} delivery stage{milestones.length === 1 ? "" : "s"}{review > 0 ? ` · ${review} awaiting review` : ""}</small></span></span><Status tone={project.status === "active" ? "blue" : project.status === "completed" ? "green" : "neutral"}>{project.status.replaceAll("_"," ")}</Status><span className="workspace-project-record-shared">{shared.length} deliverables</span><span className="workspace-project-record-progress"><span>{approved}<small> / {shared.length}</small></span><span className="progress-track"><motion.span initial={{ width: 0 }} animate={{ width: `${shared.length ? approved / shared.length * 100 : 0}%` }} transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }} /></span></span><ArrowUpRight size={15}/></motion.button>;
    })}</section> : <EmptyState title={search ? "No matching projects" : "Your workspace is ready"} body={search ? "Try another project name or clear the search." : "Projects will appear here when your team shares them."}/>}
    </CollectionWorkspace>
  </>;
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
