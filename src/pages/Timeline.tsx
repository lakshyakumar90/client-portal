import { ArrowRight, CalendarDays, FileCheck2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { PortalWorkspace } from "../types";
import { PageHeading } from "../components/PortalUi";
import { date } from "../lib/presentation";

export function TimelinePage({ workspace }: { workspace: PortalWorkspace }) {
  const navigate = useNavigate();
  const review = workspace.deliverables.filter(
    (item) => item.status === "published",
  );
  const approved = workspace.deliverables.filter(
    (item) => item.status === "approved",
  );
  const remaining = workspace.deliverables.filter(
    (item) => item.status === "client_changes_requested",
  );
  const groups = [
    {
      title: "Needs review",
      note: "Ready for your feedback",
      items: review,
      tone: "blue",
    },
    {
      title: "Approved",
      note: "Completed together",
      items: approved,
      tone: "green",
    },
    {
      title: "Other updates",
      note: "Items still moving with the project team",
      items: remaining,
      tone: "yellow",
    },
  ] as const;
  return (
    <>
      <PageHeading
        title="Project timeline"
        description="See what needs your review, what’s approved, and what’s still in progress."
      />
      <div className="timeline-groups">
        {groups.map((group) => (
          <section className="timeline-group" key={group.title}>
            <header>
              <div>
                <h2>{group.title}</h2>
                <p>{group.note}</p>
              </div>
              <span>{group.items.length}</span>
            </header>
            {group.items.length ? (
              <div>
                {group.items.map((item) => (
                  <button
                    className="timeline-deliverable"
                    key={item.id}
                    onClick={() => navigate(`/deliverables/${item.id}`)}
                  >
                    <span
                      className={`timeline-deliverable-icon timeline-${group.tone}`}
                    >
                      <FileCheck2 size={17} />
                    </span>
                    <span>
                      <b>{item.title}</b>
                      <small>
                        {item.project_name} ·{" "}
                        {item.milestone_id
                          ? (workspace.milestones.find(
                              (milestone) => milestone.id === item.milestone_id,
                            )?.title ?? "Project milestone")
                          : "Project deliverable"}
                      </small>
                    </span>
                    <span className="timeline-date">
                      {item.published_at
                        ? `Shared ${date(item.published_at)}`
                        : ""}
                    </span>
                    <ArrowRight size={15} />
                  </button>
                ))}
              </div>
            ) : (
              <p className="timeline-empty">No items in this section yet.</p>
            )}
          </section>
        ))}
      </div>
      <section className="timeline-milestones">
        <div className="section-heading">
          <div>
            <h2>Milestones</h2>
            <p>Progress across shared project work.</p>
          </div>
        </div>
        {workspace.milestones
          .slice()
          .sort(
            (a, b) =>
              a.project_id.localeCompare(b.project_id) ||
              a.position - b.position,
          )
          .map((milestone) => (
            <div className="timeline-milestone" key={milestone.id}>
              <span>
                <CalendarDays size={16} />
              </span>
              <div>
                <b>{milestone.title}</b>
                <small>
                  {
                    workspace.projects.find(
                      (p) => p.id === milestone.project_id,
                    )?.name
                  }{" "}
                  · {milestone.approved_count} of {milestone.deliverable_count}{" "}
                  approved
                </small>
              </div>
            </div>
          ))}
      </section>
    </>
  );
}
