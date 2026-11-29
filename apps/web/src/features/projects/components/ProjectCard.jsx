"use client";

import Link from "next/link";
import { useDraggable } from "@dnd-kit/core";
import { Building2, Calendar, CheckSquare, GripVertical } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  PROJECT_STATUS_META,
  formatProjectDate,
  getInitials,
  getTrelloProgress,
  isDeadlineOverdue,
} from "../utils/project-helpers";

/**
 * Pure presentation body of a project card (shared between normal card and DragOverlay).
 * @param {{ project: object, canDrag?: boolean, isDragging?: boolean, isOverlay?: boolean, dragAttributes?: object, dragListeners?: object }} props
 */
export function ProjectCardContent({
  project,
  canDrag = false,
  isDragging = false,
  isOverlay = false,
  dragAttributes,
  dragListeners,
}) {
  const statusMeta =
    PROJECT_STATUS_META[project.status] ?? PROJECT_STATUS_META.active;
  const { done, total, percentage } = getTrelloProgress(
    project.trelloCardsDone,
    project.trelloCardTotal,
  );
  const overdue = isDeadlineOverdue(project.deadline, project.status);
  const members = project.memberSnapshots ?? [];
  const visibleMembers = members.slice(0, 4);
  const extraCount = Math.max(0, members.length - visibleMembers.length);

  return (
    <article
      data-testid={`project-card-${project.id}`}
      className={cn(
        "group rounded-lg border border-border bg-card p-3.5 text-card-foreground shadow-sm transition-all",
        canDrag &&
          "cursor-grab active:cursor-grabbing hover:border-primary/40 hover:shadow",
        isDragging && "opacity-40",
        isOverlay && "rotate-1 shadow-lg ring-2 ring-primary/30",
      )}
      {...dragAttributes}
      {...dragListeners}
    >
      {/* Top row: name + status + drag cue */}
      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/projects/${project.id}`}
          onClick={(e) => e.stopPropagation()}
          className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary hover:underline"
        >
          {project.name}
        </Link>
        {canDrag && (
          <GripVertical
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-muted-foreground"
          />
        )}
      </div>

      {/* Status + client */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Badge
          variant="outline"
          className={cn("text-[11px] font-medium", statusMeta.className)}
        >
          {statusMeta.label}
        </Badge>
        {project.clientName && (
          <span className="inline-flex items-center gap-1 truncate text-xs text-muted-foreground">
            <Building2 className="h-3 w-3 shrink-0" />
            <span className="truncate">{project.clientName}</span>
          </span>
        )}
      </div>

      {/* Trello progress bar */}
      <div className="mt-3 space-y-1">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <CheckSquare className="h-3 w-3" />
            <span>
              {done}/{total} cards
            </span>
          </span>
          <span className="font-medium text-foreground">{percentage}%</span>
        </div>
        <progress
          value={percentage}
          max={100}
          aria-label={`Trello progress for ${project.name}: ${percentage}%`}
          className="h-1.5 w-full overflow-hidden rounded-full bg-secondary [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-secondary [&::-webkit-progress-value]:bg-primary"
        />
      </div>

      {/* Footer: member avatars + deadline */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
        <div
          className="flex items-center -space-x-1.5"
          aria-label="Assigned members"
        >
          {visibleMembers.length === 0 ? (
            <span className="text-xs text-muted-foreground">Unassigned</span>
          ) : (
            <>
              {visibleMembers.map((member) => (
                <Avatar
                  key={member.uid}
                  title={member.name}
                  className="h-6 w-6 border-2 border-card text-[10px]"
                >
                  {member.photoUrl && (
                    <AvatarImage src={member.photoUrl} alt={member.name} />
                  )}
                  <AvatarFallback className="text-[10px] font-medium">
                    {getInitials(member.name)}
                  </AvatarFallback>
                </Avatar>
              ))}
              {extraCount > 0 && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-semibold text-muted-foreground">
                  +{extraCount}
                </span>
              )}
            </>
          )}
        </div>

        {project.deadline && (
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 text-xs",
              overdue
                ? "font-medium text-destructive"
                : "text-muted-foreground",
            )}
          >
            <Calendar className="h-3 w-3" />
            <span>{formatProjectDate(project.deadline)}</span>
          </span>
        )}
      </div>
    </article>
  );
}

/**
 * Draggable Kanban project card wired to @dnd-kit/core.
 * @param {{ project: object, canDrag?: boolean }} props
 */
export function ProjectCard({ project, canDrag = false }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: project.id,
    disabled: !canDrag,
    data: { project },
  });

  return (
    <div ref={setNodeRef}>
      <ProjectCardContent
        project={project}
        canDrag={canDrag}
        isDragging={isDragging}
        dragAttributes={attributes}
        dragListeners={listeners}
      />
    </div>
  );
}
