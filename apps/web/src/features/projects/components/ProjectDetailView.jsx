"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckSquare,
  Edit3,
  GitBranch,
  GitCommit,
  GitPullRequest,
  Users,
  Wallet,
} from "lucide-react";
import { FEATURES, SDLC_STAGES } from "@gekko/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useFeature } from "@/features/employees/hooks/useFeature";
import { cn, formatCurrency } from "@/lib/utils";
import { useProject } from "../hooks/useProject";
import { useProjectHistory } from "../hooks/useProjectHistory";
import { useUpdateProjectStage } from "../hooks/useProjectMutations";
import {
  PROJECT_STATUS_META,
  SDLC_STAGE_META,
  formatProjectDate,
  formatProjectDateTime,
  getInitials,
  getTrelloProgress,
  isDeadlineOverdue,
} from "../utils/project-helpers";
import { ProjectFormDialog } from "./ProjectFormDialog";
import { StageHistoryList } from "./StageHistoryList";

/**
 * Full project detail view displaying metadata, team, Trello sync, GitHub repos, and stage history.
 * @param {{ projectId: string }} props
 */
export function ProjectDetailView({ projectId }) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);
  const canEdit = useFeature(FEATURES.PROJECTS_EDIT);

  const { data: project, isLoading, error } = useProject(projectId);
  const { data: history = [], isLoading: historyLoading } =
    useProjectHistory(projectId);
  const stageMutation = useUpdateProjectStage();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [stageError, setStageError] = useState(null);

  if (!canView) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
        You do not have permission to view project details.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-48 animate-pulse rounded-lg border border-border bg-muted/40" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="space-y-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Kanban Board
        </Link>
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error?.message ?? "Project not found."}</span>
        </div>
      </div>
    );
  }

  const statusMeta =
    PROJECT_STATUS_META[project.status] ?? PROJECT_STATUS_META.active;
  const stageMeta =
    SDLC_STAGE_META[project.sdlcStage] ?? SDLC_STAGE_META.requirement;
  const { done, total, percentage } = getTrelloProgress(
    project.trelloCardsDone,
    project.trelloCardTotal,
  );
  const overdue = isDeadlineOverdue(project.deadline, project.status);

  function handleStageChange(e) {
    const nextStage = e.target.value;
    if (nextStage === project.sdlcStage) return;
    setStageError(null);
    stageMutation.mutate(
      { id: project.id, sdlcStage: nextStage },
      {
        onError: (err) =>
          setStageError(err.message ?? "Failed to change stage"),
      },
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {project.name}
            </h1>
            <Badge variant="outline" className={statusMeta.className}>
              {statusMeta.label}
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <span
                className={cn("h-2 w-2 rounded-full", stageMeta.dotClass)}
              />
              {stageMeta.label}
            </Badge>
          </div>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={project.sdlcStage}
              onChange={handleStageChange}
              disabled={stageMutation.isPending}
              aria-label="Change SDLC stage"
              className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {SDLC_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  Stage: {SDLC_STAGE_META[stage]?.label ?? stage}
                </option>
              ))}
            </select>

            <Button onClick={() => setIsEditOpen(true)}>
              <Edit3 className="h-4 w-4" />
              Edit Project
            </Button>
          </div>
        )}
      </div>

      {stageError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{stageError}</span>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column (2 cols) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {project.description}
              </p>

              <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5" />
                    Client
                  </p>
                  {project.clientId && project.clientName ? (
                    <Link
                      href={`/clients/${project.clientId}`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {project.clientName}
                    </Link>
                  ) : (
                    <p className="text-sm text-muted-foreground">Internal</p>
                  )}
                </div>

                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Wallet className="h-3.5 w-3.5" />
                    Budget
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    {project.budget != null
                      ? formatCurrency(project.budget)
                      : "—"}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    Deadline
                  </p>
                  <p
                    className={cn(
                      "text-sm font-medium",
                      overdue ? "text-destructive" : "text-foreground",
                    )}
                  >
                    {formatProjectDate(project.deadline)}
                    {overdue && " (Overdue)"}
                  </p>
                </div>
              </div>

              {(project.techStack ?? []).length > 0 && (
                <div className="space-y-2 border-t border-border pt-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    Tech Stack
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <Badge key={tech} variant="secondary">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Trello Sync */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckSquare className="h-4 w-4 text-muted-foreground" />
                Trello Execution Progress
              </CardTitle>
              <CardDescription>
                {project.trelloBoardId
                  ? `Linked board ID: ${project.trelloBoardId}`
                  : "No Trello board linked to this project yet."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {done} of {total} cards completed
                </span>
                <span className="font-semibold text-foreground">
                  {percentage}%
                </span>
              </div>
              <progress
                value={percentage}
                max={100}
                aria-label={`Trello completion: ${percentage}%`}
                className="h-2 w-full overflow-hidden rounded-full bg-secondary [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-secondary [&::-webkit-progress-value]:bg-primary"
              />
              <p className="text-xs text-muted-foreground">
                Last synced:{" "}
                {project.trelloLastSynced
                  ? formatProjectDateTime(project.trelloLastSynced)
                  : "Not synced yet"}
              </p>
            </CardContent>
          </Card>

          {/* GitHub Repositories */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <GitBranch className="h-4 w-4 text-muted-foreground" />
                Linked GitHub Repositories
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(project.githubRepos ?? []).length > 0 ? (
                <div className="space-y-3">
                  {project.githubRepos.map((repo) => (
                    <div
                      key={repo.id ?? repo.name}
                      className="flex flex-col gap-2 rounded-md border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {repo.fullName ?? repo.name ?? repo.id}
                        </p>
                        {repo.defaultBranch && (
                          <p className="text-xs text-muted-foreground">
                            Branch: {repo.defaultBranch}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <GitCommit className="h-3.5 w-3.5" />
                          {repo.commits ?? 0} commits
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitPullRequest className="h-3.5 w-3.5" />
                          {repo.openPrs ?? 0} open PRs
                        </span>
                        <span>{repo.openIssues ?? 0} open issues</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (project.githubRepoIds ?? []).length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {project.githubRepoIds.map((repoId) => (
                    <Badge key={repoId} variant="outline">
                      {repoId}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No GitHub repositories linked to this project.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column (1 col): Team + Stage History */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4 text-muted-foreground" />
                Assigned Members ({(project.memberSnapshots ?? []).length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(project.memberSnapshots ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No members assigned yet.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {project.memberSnapshots.map((member) => (
                    <li key={member.uid}>
                      <Link
                        href={`/employees/${member.uid}`}
                        className="flex items-center gap-2.5 rounded-md p-1.5 transition-colors hover:bg-accent"
                      >
                        <Avatar className="h-8 w-8">
                          {member.photoUrl && (
                            <AvatarImage
                              src={member.photoUrl}
                              alt={member.name}
                            />
                          )}
                          <AvatarFallback className="text-xs font-medium">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate text-sm font-medium text-foreground">
                          {member.name}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <StageHistoryList history={history} isLoading={historyLoading} />
        </div>
      </div>

      <ProjectFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        project={project}
      />
    </div>
  );
}
