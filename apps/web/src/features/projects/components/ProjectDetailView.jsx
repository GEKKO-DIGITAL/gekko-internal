"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckSquare,
  Clock,
  Edit3,
  GitBranch,
  GitCommit,
  GitPullRequest,
  Hash,
  Mail,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { FEATURES, PROJECT_STATUSES, SDLC_STAGES } from "@gekko/constants";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFeature } from "@/features/employees/hooks/useFeature";
import { cn, formatCurrency } from "@/lib/utils";
import { useProject } from "../hooks/useProject";
import { useProjectHistory } from "../hooks/useProjectHistory";
import {
  useUpdateProjectStage,
  useUpdateProjectStatus,
} from "../hooks/useProjectMutations";
import { useProjectFinance } from "../hooks/useProjectCollaboration";
import {
  PROJECT_STATUS_META,
  SDLC_STAGE_META,
  TRELLO_SYNC_STATUS_META,
  formatProjectDate,
  formatProjectDateTime,
  getInitials,
  getTrelloProgress,
  isDeadlineOverdue,
} from "../utils/project-helpers";
import { ProjectAttachments } from "./ProjectAttachments";
import { ProjectChecklist } from "./ProjectChecklist";
import { ProjectDiscussion } from "./ProjectDiscussion";
import { ProjectFormDialog } from "./ProjectFormDialog";
import { StageHistoryList } from "./StageHistoryList";

/**
 * Dedicated project details page (/projects/[id]) organized into clear tabs:
 * Overview, Team, Trello, GitHub, Finance (finance.view), Discussion, Files, Checklist, Activity.
 * @param {{ projectId: string }} props
 */
export function ProjectDetailView({ projectId }) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);
  const canEdit = useFeature(FEATURES.PROJECTS_EDIT);
  const canViewFinance = useFeature(FEATURES.FINANCE_VIEW);

  const { data: project, isLoading, error } = useProject(projectId);
  const { data: history = [], isLoading: historyLoading } =
    useProjectHistory(projectId);
  const {
    data: finance,
    isLoading: financeLoading,
    error: financeError,
  } = useProjectFinance(projectId);

  const stageMutation = useUpdateProjectStage();
  const statusMutation = useUpdateProjectStatus();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [actionError, setActionError] = useState(null);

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
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded bg-muted/60" />
        <div className="h-56 animate-pulse rounded-lg border border-border bg-muted/40" />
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
          Back to Projects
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
  const trelloSyncMeta =
    TRELLO_SYNC_STATUS_META[project.trelloSyncStatus] ??
    TRELLO_SYNC_STATUS_META.not_linked;
  const { done, total, percentage } = getTrelloProgress(
    project.trelloCardsDone,
    project.trelloCardTotal,
  );
  const overdue = isDeadlineOverdue(project.deadline, project.status);
  const teamMembers = project.teamMembers ?? project.memberSnapshots ?? [];

  function handleStageChange(e) {
    const nextStage = e.target.value;
    if (nextStage === project.sdlcStage) return;
    setActionError(null);
    stageMutation.mutate(
      { id: project.id, sdlcStage: nextStage },
      {
        onError: (err) =>
          setActionError(err.message ?? "Failed to change SDLC stage"),
      },
    );
  }

  function handleStatusChange(e) {
    const nextStatus = e.target.value;
    if (nextStatus === project.status) return;
    setActionError(null);
    statusMutation.mutate(
      { id: project.id, status: nextStatus },
      {
        onError: (err) =>
          setActionError(err.message ?? "Failed to change project status"),
      },
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {project.name}
            </h1>
            <Badge variant="outline" className={statusMeta.className}>
              {statusMeta.label}
            </Badge>
            <Badge
              variant="outline"
              className={cn("gap-1.5", stageMeta.badgeClass)}
            >
              <span
                className={cn("h-2 w-2 rounded-full", stageMeta.dotClass)}
              />
              {stageMeta.label}
            </Badge>
          </div>

          <p className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Hash className="h-3 w-3" />
              <code>{project.id}</code>
            </span>
            {project.createdAt && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Created {formatProjectDate(project.createdAt)}
              </span>
            )}
            {project.createdByName && (
              <span className="inline-flex items-center gap-1">
                <UserCheck className="h-3 w-3" />
                Manager / Creator: {project.createdByName}
              </span>
            )}
          </p>
        </div>

        {/* Independent Status & Stage controls + Edit */}
        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={project.status}
              onChange={handleStatusChange}
              disabled={statusMutation.isPending}
              aria-label="Change project status"
              className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  Status: {PROJECT_STATUS_META[st]?.label ?? st}
                </option>
              ))}
            </select>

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

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActionError(null)}
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Tabbed Navigation */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="h-auto flex-wrap justify-start gap-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="team">Team ({teamMembers.length})</TabsTrigger>
          <TabsTrigger value="trello">Trello</TabsTrigger>
          <TabsTrigger value="github">GitHub</TabsTrigger>
          {canViewFinance && <TabsTrigger value="finance">Finance</TabsTrigger>}
          <TabsTrigger value="discussion">Discussion</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="checklist">Checklist</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        {/* ── OVERVIEW TAB (Minimal Reference-Inspired Layout) ────── */}
        <TabsContent value="overview" className="space-y-6">
          <Card className="rounded-2xl border-border/70">
            <CardContent className="space-y-6 p-6">
              {/* Clean label -> value metadata rows */}
              <dl className="grid grid-cols-1 gap-x-8 gap-y-3.5 text-sm sm:grid-cols-2">
                <div className="grid grid-cols-3 items-center gap-2">
                  <dt className="text-muted-foreground">Assigned</dt>
                  <dd className="col-span-2 flex flex-wrap items-center gap-2">
                    {teamMembers.length === 0 ? (
                      <span className="text-muted-foreground">Unassigned</span>
                    ) : (
                      teamMembers.slice(0, 3).map((member) => (
                        <Link
                          key={member.uid}
                          href={`/employees/${member.uid}`}
                          className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
                        >
                          <Avatar className="h-6 w-6">
                            {member.photoUrl && (
                              <AvatarImage
                                src={member.photoUrl}
                                alt={member.name}
                              />
                            )}
                            <AvatarFallback className="text-[10px]">
                              {getInitials(member.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span>{member.name}</span>
                        </Link>
                      ))
                    )}
                    {teamMembers.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{teamMembers.length - 3} more
                      </span>
                    )}
                  </dd>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="col-span-2">
                    <Badge variant="outline" className={statusMeta.className}>
                      {statusMeta.label}
                    </Badge>
                  </dd>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <dt className="text-muted-foreground">SDLC Stage</dt>
                  <dd className="col-span-2">
                    <Badge variant="outline" className={stageMeta.badgeClass}>
                      {stageMeta.label}
                    </Badge>
                  </dd>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <dt className="text-muted-foreground">Client</dt>
                  <dd className="col-span-2 font-medium text-foreground">
                    {project.clientId && project.clientName ? (
                      <Link
                        href={`/clients/${project.clientId}`}
                        className="text-primary hover:underline"
                      >
                        {project.clientName}
                      </Link>
                    ) : (
                      <span className="font-normal text-muted-foreground">
                        Internal
                      </span>
                    )}
                  </dd>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <dt className="text-muted-foreground">Due date</dt>
                  <dd
                    className={cn(
                      "col-span-2 font-medium",
                      overdue
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-foreground",
                    )}
                  >
                    {formatProjectDate(project.deadline)}
                    {overdue && " (Overdue)"}
                  </dd>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <dt className="text-muted-foreground">Budget</dt>
                  <dd className="col-span-2 font-medium text-foreground">
                    {project.budget != null
                      ? formatCurrency(project.budget)
                      : "—"}
                  </dd>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <dt className="text-muted-foreground">Trello</dt>
                  <dd className="col-span-2 flex items-center gap-2">
                    <progress
                      value={percentage}
                      max={100}
                      aria-label={`Trello progress: ${percentage}%`}
                      className="h-1.5 w-24 overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-sky-500 [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-sky-500"
                    />
                    <span className="text-xs font-medium text-foreground">
                      {done}/{total} ({percentage}%)
                    </span>
                    <Badge
                      variant="outline"
                      className={cn("text-[10px]", trelloSyncMeta.className)}
                    >
                      {trelloSyncMeta.label}
                    </Badge>
                  </dd>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <dt className="text-muted-foreground">Created</dt>
                  <dd className="col-span-2 text-foreground">
                    {formatProjectDate(project.createdAt)}
                  </dd>
                </div>

                {(project.techStack ?? []).length > 0 && (
                  <div className="grid grid-cols-3 items-start gap-2 sm:col-span-2">
                    <dt className="pt-0.5 text-muted-foreground">Tech stack</dt>
                    <dd className="col-span-2 flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <Badge
                          key={tech}
                          variant="secondary"
                          className="font-normal"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              {/* Soft rounded Description box */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-foreground">
                  Description
                </h3>
                <div className="min-h-20 rounded-xl bg-muted/40 p-4 text-sm leading-relaxed text-foreground">
                  <p className="whitespace-pre-wrap">{project.description}</p>
                </div>
              </div>

              {/* Bottom 2-column grid: Checklist + Comments (with file upload) */}
              <div className="grid grid-cols-1 gap-6 border-t border-border/60 pt-5 lg:grid-cols-2">
                <ProjectChecklist
                  projectId={project.id}
                  teamMembers={teamMembers}
                />
                <ProjectDiscussion projectId={project.id} compact />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── TEAM TAB ─────────────────────────────────────────────── */}
        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4 text-muted-foreground" />
                Assigned Team ({teamMembers.length})
              </CardTitle>
              <CardDescription>
                Employees assigned to this project with profile details.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {teamMembers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No team members assigned yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {teamMembers.map((member) => (
                    <Link
                      key={member.uid}
                      href={`/employees/${member.uid}`}
                      className="flex items-start gap-3 rounded-lg border border-border p-3.5 transition-colors hover:border-primary/40 hover:bg-accent/30"
                    >
                      <Avatar className="h-10 w-10">
                        {member.photoUrl && (
                          <AvatarImage
                            src={member.photoUrl}
                            alt={member.name}
                          />
                        )}
                        <AvatarFallback>
                          {getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 space-y-0.5">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {member.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {member.designation ?? "Team Member"}
                          {member.department ? ` · ${member.department}` : ""}
                        </p>
                        {member.email && (
                          <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate">{member.email}</span>
                          </p>
                        )}
                        {member.githubHandle && (
                          <p className="text-xs text-muted-foreground">
                            @{member.githubHandle}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── TRELLO TAB ───────────────────────────────────────────── */}
        <TabsContent value="trello">
          <Card>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckSquare className="h-4 w-4 text-muted-foreground" />
                  Trello Synchronization (Read-Only)
                </CardTitle>
                <CardDescription>
                  Aggregate board counts synced periodically via Cloud Tasks.
                  Individual Trello cards are managed inside Trello.
                </CardDescription>
              </div>
              <Badge variant="outline" className={trelloSyncMeta.className}>
                {trelloSyncMeta.label}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="rounded-lg border border-border p-3.5">
                  <p className="text-xs text-muted-foreground">
                    Linked Board ID
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    {project.trelloBoardId ?? "Not linked"}
                  </p>
                </div>
                <div className="rounded-lg border border-border p-3.5">
                  <p className="text-xs text-muted-foreground">
                    Completed Cards
                  </p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {done}
                  </p>
                </div>
                <div className="rounded-lg border border-border p-3.5">
                  <p className="text-xs text-muted-foreground">Total Cards</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {total}
                  </p>
                </div>
                <div className="rounded-lg border border-border p-3.5">
                  <p className="text-xs text-muted-foreground">Completion</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {percentage}%
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <progress
                  value={percentage}
                  max={100}
                  aria-label={`Trello completion: ${percentage}%`}
                  className="h-2.5 w-full overflow-hidden rounded-full bg-secondary [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-secondary [&::-webkit-progress-value]:bg-primary"
                />
                <p className="text-xs text-muted-foreground">
                  Last successful sync:{" "}
                  {project.trelloLastSynced
                    ? formatProjectDateTime(project.trelloLastSynced)
                    : "Never synced"}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── GITHUB TAB ───────────────────────────────────────────── */}
        <TabsContent value="github">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <GitBranch className="h-4 w-4 text-muted-foreground" />
                Linked GitHub Repositories (Read-Only)
              </CardTitle>
              <CardDescription>
                Read-only repository statistics synced from the company GitHub
                organisation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {(project.githubRepos ?? []).length > 0 ? (
                <div className="space-y-4">
                  {project.githubRepos.map((repo) => (
                    <div
                      key={repo.id ?? repo.name}
                      className="space-y-3 rounded-lg border border-border p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {repo.fullName ?? repo.name ?? repo.id}
                          </p>
                          {repo.defaultBranch && (
                            <p className="text-xs text-muted-foreground">
                              Default branch: {repo.defaultBranch}
                            </p>
                          )}
                        </div>
                        {repo.lastActivityAt && (
                          <span className="text-xs text-muted-foreground">
                            Last activity:{" "}
                            {formatProjectDateTime(repo.lastActivityAt)}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-md bg-muted/40 p-2.5">
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <GitCommit className="h-3.5 w-3.5" />
                            Commits
                          </p>
                          <p className="mt-0.5 text-lg font-bold text-foreground">
                            {repo.commits ?? 0}
                          </p>
                        </div>
                        <div className="rounded-md bg-muted/40 p-2.5">
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <GitPullRequest className="h-3.5 w-3.5" />
                            Pull Requests
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-foreground">
                            {repo.openPrs ?? 0} open · {repo.mergedPrs ?? 0}{" "}
                            merged
                          </p>
                        </div>
                        <div className="rounded-md bg-muted/40 p-2.5">
                          <p className="text-xs text-muted-foreground">
                            Issues
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-foreground">
                            {repo.openIssues ?? 0} open ·{" "}
                            {repo.closedIssues ?? 0} closed
                          </p>
                        </div>
                        <div className="rounded-md bg-muted/40 p-2.5">
                          <p className="text-xs text-muted-foreground">
                            Contributors
                          </p>
                          <p className="mt-0.5 text-lg font-bold text-foreground">
                            {Array.isArray(repo.contributors)
                              ? repo.contributors.length
                              : (repo.contributorsCount ?? 0)}
                          </p>
                        </div>
                      </div>

                      {Array.isArray(repo.contributors) &&
                        repo.contributors.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs text-muted-foreground">
                              Contributors:
                            </span>
                            {repo.contributors.map((handle) => (
                              <Badge
                                key={handle}
                                variant="outline"
                                className="text-xs"
                              >
                                @{handle}
                              </Badge>
                            ))}
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              ) : (project.githubRepoIds ?? []).length > 0 ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Linked repository IDs awaiting GitHub sync:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.githubRepoIds.map((repoId) => (
                      <Badge key={repoId} variant="outline">
                        {repoId}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No GitHub repositories linked to this project.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── FINANCE TAB (finance.view gated) ─────────────────────── */}
        {canViewFinance && (
          <TabsContent value="finance">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                  Project Finance Summary
                </CardTitle>
                <CardDescription>
                  Budget vs. recorded income and expenses (BDT). Visible only
                  with <code>finance.view</code> permission.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {financeLoading ? (
                  <p className="text-sm text-muted-foreground">
                    Loading financial summary…
                  </p>
                ) : financeError ? (
                  <p className="text-sm text-destructive">
                    {financeError.message}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg border border-border p-4">
                      <p className="text-xs text-muted-foreground">
                        Project Budget
                      </p>
                      <p className="mt-1 text-xl font-bold text-foreground">
                        {project.budget != null
                          ? formatCurrency(project.budget)
                          : finance?.budget != null
                            ? formatCurrency(finance.budget)
                            : "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-4">
                      <p className="text-xs text-muted-foreground">
                        Total Income
                      </p>
                      <p className="mt-1 text-xl font-bold text-emerald-600">
                        {formatCurrency(finance?.totalIncome ?? 0)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-4">
                      <p className="text-xs text-muted-foreground">
                        Total Expenses
                      </p>
                      <p className="mt-1 text-xl font-bold text-destructive">
                        {formatCurrency(finance?.totalExpenses ?? 0)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-4">
                      <p className="text-xs text-muted-foreground">
                        Net Summary
                      </p>
                      <p
                        className={cn(
                          "mt-1 text-xl font-bold",
                          (finance?.net ?? 0) >= 0
                            ? "text-foreground"
                            : "text-destructive",
                        )}
                      >
                        {formatCurrency(finance?.net ?? 0)}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* ── DISCUSSION TAB ───────────────────────────────────────── */}
        <TabsContent value="discussion">
          <ProjectDiscussion projectId={project.id} />
        </TabsContent>

        {/* ── FILES TAB ────────────────────────────────────────────── */}
        <TabsContent value="files">
          <ProjectAttachments projectId={project.id} />
        </TabsContent>

        {/* ── CHECKLIST TAB ────────────────────────────────────────── */}
        <TabsContent value="checklist">
          <ProjectChecklist projectId={project.id} teamMembers={teamMembers} />
        </TabsContent>

        {/* ── ACTIVITY TAB ─────────────────────────────────────────── */}
        <TabsContent value="activity">
          <StageHistoryList history={history} isLoading={historyLoading} />
        </TabsContent>
      </Tabs>

      <ProjectFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        project={project}
      />
    </div>
  );
}
