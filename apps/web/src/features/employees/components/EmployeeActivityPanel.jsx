"use client";

import Link from "next/link";
import {
  CheckSquare,
  FolderKanban,
  GitBranch,
  GitCommitHorizontal,
  GitPullRequest,
  CircleDot,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatEmployeeDate } from "../utils/employee-helpers";

const PROJECT_STATUS_PILL = {
  planned: "bg-sky-50 text-sky-700",
  active: "bg-emerald-50 text-emerald-700",
  on_hold: "bg-amber-50 text-amber-700",
  cancelled: "bg-rose-50 text-rose-700",
  completed: "bg-slate-100 text-slate-700",
};

/**
 * Employee Activity tab: Assigned Projects, Trello Card Totals, and GitHub Stats.
 * @param {{ employee: object }} props
 */
export function EmployeeActivityPanel({ employee }) {
  const activity = employee?.activity ?? {};
  const projects = Array.isArray(activity.projects)
    ? activity.projects
    : Array.isArray(employee?.projects)
      ? employee.projects
      : [];
  const trello = activity.trello ??
    employee?.trelloStats ?? { totalCards: 0, completedCards: 0 };
  const github = activity.github ?? employee?.githubStats ?? null;

  const trelloPct =
    trello.totalCards > 0
      ? Math.round((trello.completedCards / trello.totalCards) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Summary KPI cards: Trello + GitHub */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Trello summary */}
        <section className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-sky-600" />
              <h2 className="text-sm font-semibold text-foreground">
                Trello Activity
              </h2>
            </div>
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
              {trelloPct}% complete
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-xs text-muted-foreground">Completed Cards</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">
                {trello.completedCards ?? 0}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-xs text-muted-foreground">Total Cards</p>
              <p className="mt-1 text-2xl font-semibold text-foreground">
                {trello.totalCards ?? 0}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Aggregated across {projects.length} assigned{" "}
            {projects.length === 1 ? "project" : "projects"}.
          </p>
        </section>

        {/* GitHub summary */}
        <section className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-foreground" />
              <h2 className="text-sm font-semibold text-foreground">
                GitHub Activity
              </h2>
            </div>
            {(github?.handle || employee?.githubHandle) && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                @{github?.handle || employee?.githubHandle}
              </span>
            )}
          </div>

          {!github?.handle && !employee?.githubHandle ? (
            <div className="mt-4 rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">
              No GitHub username linked to this profile.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-muted/40 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <GitCommitHorizontal className="h-3.5 w-3.5" />
                  <span>Commits</span>
                </div>
                <p className="mt-1 text-xl font-semibold text-foreground">
                  {github?.commits ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-muted/40 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <GitPullRequest className="h-3.5 w-3.5" />
                  <span>PRs</span>
                </div>
                <p className="mt-1 text-xl font-semibold text-foreground">
                  {github?.prs ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-muted/40 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CircleDot className="h-3.5 w-3.5" />
                  <span>Issues</span>
                </div>
                <p className="mt-1 text-xl font-semibold text-foreground">
                  {github?.issues ?? 0}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Assigned Projects list */}
      <section className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">
              Assigned Projects
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">
            {projects.length} {projects.length === 1 ? "project" : "projects"}
          </span>
        </div>

        {projects.length === 0 ? (
          <p className="mt-4 rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">
            Not assigned to any projects yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-border/50">
            {projects.map((project) => {
              const statusKey = project.status ?? "active";
              const statusPill =
                PROJECT_STATUS_PILL[statusKey] ?? "bg-slate-100 text-slate-700";
              const stage = project.sdlcStage ?? project.stage ?? "requirement";
              const totalCards = project.trelloCardTotal ?? 0;
              const doneCards = project.trelloCardsDone ?? 0;

              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="group flex flex-col gap-2 py-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:rounded-lg sm:px-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground group-hover:text-primary">
                        {project.name}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {project.clientName || "Internal"} · Deadline{" "}
                      {formatEmployeeDate(project.deadline)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                        statusPill,
                      )}
                    >
                      {statusKey.replace("_", " ")}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                      {stage}
                    </span>
                    {totalCards > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {doneCards}/{totalCards} cards
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
