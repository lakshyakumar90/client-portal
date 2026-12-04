import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import type { PortalWorkspace } from "../types";
import { CircularProgressRing, CountUpNumber } from "./PortalMotion";

/** All records come from the company-scoped, published portal workspace RPC. */
export function PublishedAnalytics({ workspace, projectId }: { workspace: PortalWorkspace; projectId: string }) {
  const matches = (id: string | null) => projectId === "all" || id === projectId;
  const deliverables = workspace.deliverables.filter((d) => matches(d.project_id));
  const milestones = workspace.milestones.filter((m) => matches(m.project_id));
  const tickets = workspace.support_tickets.filter((t) => matches(t.project_id));
  const approved = deliverables.filter((d) => d.status === "approved").length;
  const changes = deliverables.filter((d) => d.status === "client_changes_requested").length;
  const completedMilestones = milestones.filter(
    (m) => m.deliverable_count > 0 && m.approved_count === m.deliverable_count,
  ).length;
  const resolved = tickets.filter((t) => t.status === "resolved" || t.status === "closed").length;

  return (
    <section className="workspace-panel mb-6" aria-label="Published work analytics">
      <div className="workspace-panel-heading">
        <h2>Published work summary</h2>
      </div>
      <p className="px-4 text-sm text-[var(--muted)]">
        Current shared records for {projectId === "all" ? "your selected company" : "the selected project"}. Progress covers client-visible deliverables only.
      </p>
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 transition-colors hover:border-emerald-400/50"
        >
          <Link to="/deliverables" className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-sm font-medium text-[var(--ink)]">Deliverable sign-off</span>
              <strong className="mt-2 block text-xl font-semibold tabular-nums">
                <CountUpNumber value={approved} /> / {deliverables.length}
              </strong>
              <span className="text-xs text-[var(--muted)]">
                {changes} changes requested · {deliverables.length - approved - changes} awaiting review
              </span>
            </div>
            <CircularProgressRing completed={approved} total={deliverables.length} color="#10b981" />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.05 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 transition-colors hover:border-indigo-400/50"
        >
          <Link to="/timeline" className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-sm font-medium text-[var(--ink)]">Shared milestone completion</span>
              <strong className="mt-2 block text-xl font-semibold tabular-nums">
                <CountUpNumber value={completedMilestones} /> / {milestones.length}
              </strong>
              <span className="text-xs text-[var(--muted)]">All shared deliverables approved</span>
            </div>
            <CircularProgressRing completed={completedMilestones} total={milestones.length} color="#6366f1" />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.1 }}
          whileHover={{ y: -3 }}
          className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 transition-colors hover:border-rose-400/50"
        >
          <Link to="/support" className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-sm font-medium text-[var(--ink)]">Support resolution</span>
              <strong className="mt-2 block text-xl font-semibold tabular-nums">
                {tickets.length ? <CountUpNumber value={Math.round((resolved / tickets.length) * 100)} suffix="%" /> : "—"}
              </strong>
              <span className="text-xs text-[var(--muted)]">
                {resolved} resolved or closed / {tickets.length} tickets
              </span>
            </div>
            <CircularProgressRing completed={resolved} total={tickets.length} color="#f43f5e" />
          </Link>
        </motion.div>
      </div>
      {milestones.length ? (
        <div className="overflow-x-auto px-4 pb-4">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Published milestone progress</caption>
            <thead>
              <tr>
                <th className="p-2">Milestone</th>
                <th className="p-2 text-right">Approved / shared</th>
              </tr>
            </thead>
            <tbody>
              {milestones.map((m) => (
                <tr key={m.id} className="border-t border-[var(--line)]">
                  <td className="p-2">
                    <Link to={`/projects/${m.project_id}`} className="underline">
                      {m.title}
                    </Link>
                  </td>
                  <td className="p-2 text-right tabular-nums">
                    {m.approved_count} / {m.deliverable_count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
