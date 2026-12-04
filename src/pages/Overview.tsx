import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, Clock3, FileCheck2, FileText, FolderKanban, LifeBuoy, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { PortalWorkspace } from "../types";
import { PageHeading, Status } from "../components/PortalUi";
import { DeliverableRow } from "../components/DeliverableRow";
import { CircularProgressRing, CountUpNumber } from "../components/PortalMotion";
import { date } from "../lib/presentation";

export function Overview({ workspace }: { workspace: PortalWorkspace }) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(workspace.projects[0]?.id ?? "");
  const project = workspace.projects.find((item) => item.id === selected) ?? workspace.projects[0];
  const reviews = workspace.deliverables.filter((item) => item.status === "published");
  const shared = workspace.deliverables.filter((item) => item.project_id === project?.id);
  const approved = shared.filter((item) => item.status === "approved").length;
  const milestones = workspace.milestones.filter((item) => item.project_id === project?.id).sort((a,b) => a.position - b.position);
  const next = milestones.find((item) => item.approved_count < item.deliverable_count);
  const latest = workspace.deliverables.filter(item => item.published_at).sort((a,b) => (b.published_at ?? "").localeCompare(a.published_at ?? "")).slice(0,4);
  const report = workspace.reports[0];
  const openTickets = workspace.support_tickets.filter((item) => item.status !== "resolved" && item.status !== "closed");
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return <>
    <PageHeading title={`${greeting}, ${workspace.contact_name.split(" ")[0]}`} description="Your work, feedback and next steps. All in one place." action={<Link className="button button-outline" to="/messages"><MessageCircle size={15} />Message your team</Link>} />
    <dl className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Company workspace totals">
      {[
        { label: "Projects", value: workspace.projects.length, icon: FolderKanban, badge: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-300", border: "hover:border-indigo-400/50 hover:shadow-indigo-500/10" },
        { label: "Shared deliverables", value: workspace.deliverables.length, icon: FileCheck2, badge: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-300", border: "hover:border-emerald-400/50 hover:shadow-emerald-500/10" },
        { label: "Awaiting your review", value: reviews.length, icon: Clock3, badge: "bg-amber-500/12 text-amber-600 dark:text-amber-300", border: "hover:border-amber-400/50 hover:shadow-amber-500/10" },
        { label: "Published reports", value: workspace.reports.length, icon: FileText, badge: "bg-sky-500/12 text-sky-600 dark:text-sky-300", border: "hover:border-sky-400/50 hover:shadow-sky-500/10" },
      ].map(({ label, value, icon: Icon, badge, border }, index) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -3 }}
          className={`flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-xs backdrop-blur-md transition-colors ${border}`}
        >
          <div className="min-w-0">
            <dt className="text-xs font-medium text-[var(--muted)]">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums text-[var(--ink)]">
              <CountUpNumber value={value} />
            </dd>
          </div>
          <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${badge}`}>
            <Icon size={18} />
          </span>
        </motion.div>
      ))}
    </dl>
    <div className="overview-workbench">
      <section className="workspace-panel overview-review" aria-labelledby="needs-review-title">
        <div className="workspace-panel-heading"><div className="workspace-section-title"><FileCheck2 size={17} /><h2 id="needs-review-title">Needs your review</h2><span className="workspace-count">{reviews.length}</span></div><Link to="/deliverables" className="workspace-text-link">View all <ArrowUpRight size={14} /></Link></div>
        <p className="workspace-panel-intro">{reviews.length ? "Your feedback keeps the next stage moving." : "You’re all caught up. We’ll share new work here."}</p>
        {reviews.length ? <div className="workspace-review-list">{reviews.slice(0,4).map((item) => <Link className="workspace-review-item" key={item.id} to={`/deliverables/${item.id}`}><span className="workspace-file-icon"><FileText size={19}/></span><div><b>{item.title}</b><span>{item.project_name}</span></div><span className="workspace-version">v{item.version}</span><span className="workspace-review-action">Review <ArrowRight size={14}/></span></Link>)}</div> : <div className="workspace-clear-state"><CheckCircle2 size={28}/><b>No decisions waiting on you</b><p>See your latest shared work below.</p></div>}
        <div className="workspace-panel-foot"><Clock3 size={14}/><span>Review the current version, then approve or leave feedback.</span></div>
      </section>
      <section className="workspace-panel overview-project" aria-label="Project progress">
        <div className="workspace-panel-heading"><div className="workspace-section-title"><FolderKanban size={17}/><h2>Project in focus</h2></div>{project && <Link to={`/projects/${project.id}`} className="workspace-icon-link" aria-label="Open project"><ArrowUpRight size={17}/></Link>}</div>
        {workspace.projects.length > 1 ? <select className="workspace-project-picker" aria-label="Project in focus" value={project?.id ?? ""} onChange={(event) => setSelected(event.target.value)}>{workspace.projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select> : <h3 className="workspace-project-name">{project?.name ?? "Your workspace is ready"}</h3>}
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="workspace-project-status"><Status tone={project?.status === "completed" ? "green" : "blue"}>{project?.status.replaceAll("_"," ") ?? "Waiting for shared work"}</Status></div>
            <div className="workspace-progress-label"><span>Shared deliverables approved</span><b>{approved}<span> / {shared.length}</span></b></div>
          </div>
          <CircularProgressRing completed={approved} total={shared.length} label={`${approved} of ${shared.length} shared deliverables approved`} />
        </div>
        <div className="workspace-segment-progress" role="img" aria-label={`${approved} of ${shared.length} shared deliverables approved`}>{Array.from({length:Math.min(12,Math.max(shared.length,1))},(_,index) => <span key={index} className={index < (shared.length > 12 ? Math.round(approved / shared.length * 12) : approved) ? "is-complete" : ""}/>)}</div>
        <div className="workspace-next-stage"><span className="workspace-stage-icon"><Clock3 size={16}/></span><div><small>Next delivery stage</small><b>{next?.title ?? (shared.length ? "All shared stages reviewed" : "Your team will share the next stage")}</b></div></div>
      </section>
      <section className="workspace-panel overview-deliveries">
        <div className="workspace-panel-heading"><div className="workspace-section-title"><FileText size={17}/><h2>Recently shared</h2></div><Link to="/deliverables" className="workspace-text-link">All deliverables <ArrowUpRight size={14}/></Link></div>
        {latest.length ? <div className="recent-list">{latest.map((item) => <DeliverableRow key={item.id} item={item} onClick={() => navigate(`/deliverables/${item.id}`)}/>)}</div> : <div className="workspace-inline-empty">Deliverables will appear here when your team publishes them.</div>}
      </section>
      <section className="workspace-panel overview-milestones">
        <div className="workspace-panel-heading"><div className="workspace-section-title"><Clock3 size={17}/><h2>Delivery stages</h2></div><Link to="/timeline" className="workspace-text-link">Timeline <ArrowUpRight size={14}/></Link></div>
        <div className="workspace-stage-list">{milestones.length ? milestones.map((item,index) => { const complete = item.deliverable_count > 0 && item.approved_count === item.deliverable_count; const current = item.id === next?.id; return <Link key={item.id} to={`/projects/${item.project_id}`} className={`workspace-stage-row${complete ? " is-complete" : ""}${current ? " is-current" : ""}`}><span className={`workspace-stage-node${current ? " relative" : ""}`}>{complete ? <Check size={13}/> : index+1}{current && <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 h-2 w-2 animate-pulse rounded-full bg-amber-400" />}</span><div><b>{item.title}</b><small>{complete ? "Shared work approved" : current ? "In progress" : "Upcoming"}</small></div><span>{item.approved_count}/{item.deliverable_count}</span></Link>; }) : <p className="workspace-inline-empty">Your team will share delivery stages here.</p>}</div>
      </section>
    </div>
    <section className="workspace-update-bar"><span className="workspace-file-icon"><FileText size={18}/></span><div><b>{report?.title ?? "Project updates"}</b><p>{report ? `${date(report.published_at,{month:"short",day:"numeric"})} — ${report.body.slice(0,110)}${report.body.length > 110 ? "…" : ""}` : "Published project reports will appear here."}</p></div><Link to="/reports" className="button button-outline">{report ? "Read update" : "View reports"}<ArrowUpRight size={14}/></Link></section>
    <section className="workspace-update-bar" aria-label="Support and team communication"><span className="workspace-file-icon"><LifeBuoy size={18}/></span><div><b>{openTickets.length ? `${openTickets.length} open support ${openTickets.length === 1 ? "request" : "requests"}` : "Support & team communication"}</b><p>{openTickets.length ? `Latest: ${openTickets[0].subject} (${openTickets[0].status.replaceAll("_", " ")})` : "No open support requests. Message your team or open a request anytime."}</p></div><Link to="/support" className="button button-outline">{openTickets.length ? "View support" : "Open support"}<ArrowUpRight size={14}/></Link></section>
  </>;
}
