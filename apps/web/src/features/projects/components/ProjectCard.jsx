"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDraggable } from "@dnd-kit/core";
import { Check, GripVertical, MoreHorizontal } from "lucide-react";
import { PROJECT_STATUSES, SDLC_STAGES } from "@gekko/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  PROJECT_STATUS_META,
  SDLC_STAGE_META,
  formatProjectDate,
  getInitials,
  getTrelloProgress,
  isDeadlineOverdue,
} from "../utils/project-helpers";

/**
 * Minimal, clean Kanban project card (shared between board card and DragOverlay).
 * Keeps status + exact SDLC stage pills, Trello progress, avatars, client, and deadline crisp and uncluttered.
 * @param {{
 *   project: object,
 *   canEdit?: boolean,
 *   isDragging?: boolean,
 *   isOverlay?: boolean,
 *   onSelectStage?: (projectId: string, stage: string) => void,
 *   onSelectStatus?: (projectId: string, status: string) => void,
 *   dragAttributes?: object,
 *   dragListeners?: object,
 * }} props
 */
export function ProjectCardContent({
  project,
  canEdit = false,
  isDragging = false,
  isOverlay = false,
  onSelectStage,
  onSelectStatus,
  dragAttributes,
  dragListeners,
}) {
  const router = useRouter();
  const statusMeta =
    PROJECT_STATUS_META[project.status] ?? PROJECT_STATUS_META.active;
  const stageMeta =
    SDLC_STAGE_META[project.sdlcStage] ?? SDLC_STAGE_META.requirement;
  const { done, total, percentage } = getTrelloProgress(
    project.trelloCardsDone,
    project.trelloCardTotal,
  );
  const overdue = isDeadlineOverdue(project.deadline, project.status);
  const members = project.memberSnapshots ?? [];
  const visibleMembers = members.slice(0, 3);
  const extraCount = Math.max(0, members.length - visibleMembers.length);

  function handleCardClick(e) {
    if (isOverlay) return;
    if (e.target.closest('a, button, [role="menuitem"]')) return;
    router.push(`/projects/${project.id}`);
  }

  return (
    <article
      data-testid={`project-card-${project.id}`}
      onClick={handleCardClick}
      className={cn(
        "group rounded-xl border border-border/60 bg-card p-3.5 text-card-foreground transition-all",
        !isOverlay && "cursor-pointer hover:border-border hover:shadow-sm",
        isDragging && "opacity-40",
        isOverlay && "shadow-lg ring-1 ring-primary/25",
      )}
    >
      {/* Header: title + client + subtle hover actions */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Link
            href={`/projects/${project.id}`}
            className="line-clamp-2 text-[14px] font-semibold leading-snug text-foreground hover:text-primary"
          >
            {project.name}
          </Link>
          {project.clientName && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {project.clientName}
            </p>
          )}
        </div>

        {canEdit && !isOverlay && (
          <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
            <button
              type="button"
              aria-label={`Drag ${project.name}`}
              className="cursor-grab rounded p-1 text-muted-foreground/70 hover:bg-accent hover:text-foreground active:cursor-grabbing"
              {...dragAttributes}
              {...dragListeners}
              onClick={(e) => e.stopPropagation()}
            >
              <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {(onSelectStage || onSelectStatus) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Stage and status actions for ${project.name}`}
                    className="h-6 w-6 text-muted-foreground"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {onSelectStage && (
                    <>
                      <DropdownMenuLabel className="text-xs text-muted-foreground">
                        Move SDLC Stage
                      </DropdownMenuLabel>
                      {SDLC_STAGES.map((stage) => {
                        const meta = SDLC_STAGE_META[stage];
                        const active = project.sdlcStage === stage;
                        return (
                          <DropdownMenuItem
                            key={stage}
                            onSelect={() => {
                              if (!active) onSelectStage(project.id, stage);
                            }}
                          >
                            <span
                              className={cn(
                                "h-2 w-2 rounded-full",
                                meta.dotClass,
                              )}
                            />
                            <span className="flex-1">{meta.label}</span>
                            {active && (
                              <Check className="h-3.5 w-3.5 text-primary" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </>
                  )}

                  {onSelectStage && onSelectStatus && <DropdownMenuSeparator />}

                  {onSelectStatus && (
                    <>
                      <DropdownMenuLabel className="text-xs text-muted-foreground">
                        Change Status
                      </DropdownMenuLabel>
                      {PROJECT_STATUSES.map((status) => {
                        const meta = PROJECT_STATUS_META[status];
                        const active = project.status === status;
                        return (
                          <DropdownMenuItem
                            key={status}
                            onSelect={() => {
                              if (!active) onSelectStatus(project.id, status);
                            }}
                          >
                            <span className="flex-1">{meta.label}</span>
                            {active && (
                              <Check className="h-3.5 w-3.5 text-primary" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}
      </div>

      {/* Soft pastel pills: independent status + exact SDLC stage */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <Badge
          variant="outline"
          data-testid={`project-status-${project.id}`}
          className={cn(
            "px-2 py-0.5 text-[11px] font-medium",
            statusMeta.className,
          )}
        >
          {statusMeta.label}
        </Badge>
        <Badge
          variant="outline"
          data-testid={`project-stage-${project.id}`}
          className={cn(
            "px-2 py-0.5 text-[11px] font-medium",
            stageMeta.badgeClass,
          )}
        >
          {stageMeta.label}
        </Badge>
      </div>

      {/* Slim single-line Trello progress */}
      <div className="mt-3 flex items-center gap-2">
        <progress
          value={percentage}
          max={100}
          aria-label={`Trello progress for ${project.name}: ${percentage}%`}
          className="h-1 flex-1 overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-sky-500 [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-sky-500"
        />
        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
          {done}/{total} cards · {percentage}%
        </span>
      </div>

      {/* Minimal footer: tiny avatars + clean date */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <div
          className="flex items-center -space-x-1.5"
          aria-label="Assigned members"
        >
          {visibleMembers.length === 0 ? (
            <span className="text-[11px] text-muted-foreground/80">
              Unassigned
            </span>
          ) : (
            <>
              {visibleMembers.map((member) => (
                <Avatar
                  key={member.uid}
                  title={member.name}
                  className="h-5 w-5 border border-card text-[9px]"
                >
                  {member.photoUrl && (
                    <AvatarImage src={member.photoUrl} alt={member.name} />
                  )}
                  <AvatarFallback className="text-[9px] font-medium">
                    {getInitials(member.name)}
                  </AvatarFallback>
                </Avatar>
              ))}
              {extraCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-card bg-muted text-[9px] font-medium text-muted-foreground">
                  +{extraCount}
                </span>
              )}
            </>
          )}
        </div>

        {project.deadline && (
          <span
            className={cn(
              "shrink-0 text-[11px]",
              overdue
                ? "font-medium text-rose-600 dark:text-rose-400"
                : "text-muted-foreground",
            )}
          >
            {formatProjectDate(project.deadline)}
          </span>
        )}
      </div>
    </article>
  );
}

/**
 * Draggable Kanban project card wired to @dnd-kit/core.
 * @param {{
 *   project: object,
 *   canEdit?: boolean,
 *   onSelectStage?: (projectId: string, stage: string) => void,
 *   onSelectStatus?: (projectId: string, status: string) => void,
 * }} props
 */
export function ProjectCard({
  project,
  canEdit = false,
  onSelectStage,
  onSelectStatus,
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: project.id,
    disabled: !canEdit,
    data: { project },
  });

  return (
    <div ref={setNodeRef}>
      <ProjectCardContent
        project={project}
        canEdit={canEdit}
        isDragging={isDragging}
        onSelectStage={onSelectStage}
        onSelectStatus={onSelectStatus}
        dragAttributes={attributes}
        dragListeners={listeners}
      />
    </div>
  );
}
