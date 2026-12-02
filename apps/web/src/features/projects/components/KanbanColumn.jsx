"use client";

import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import {
  KANBAN_COLUMN_ACCENTS,
  SDLC_STAGE_META,
} from "../utils/project-helpers";
import { ProjectCard } from "./ProjectCard";

/**
 * Droppable sub-stage pill rendered inside multi-stage columns while dragging
 * so users can drop directly onto a specific exact SDLC stage (e.g. Design vs Requirement).
 * @param {{ stage: string }} props
 */
function StageDropZone({ stage }) {
  const { isOver, setNodeRef } = useDroppable({ id: `stage:${stage}` });
  const meta = SDLC_STAGE_META[stage] ?? {
    label: stage,
    dotClass: "bg-slate-400",
  };

  return (
    <div
      ref={setNodeRef}
      data-testid={`stage-drop-${stage}`}
      className={cn(
        "flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-dashed px-2 py-1.5 text-xs font-medium transition-colors",
        isOver
          ? "border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
          : "border-border/80 bg-card text-muted-foreground",
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </div>
  );
}

/**
 * One of the 4 minimal presentation Kanban columns grouping exact SDLC stages.
 * @param {{
 *   column: { id: string, label: string, stages: string[], defaultStage: string },
 *   projects: object[],
 *   canEdit?: boolean,
 *   isDraggingAny?: boolean,
 *   onSelectStage?: (projectId: string, stage: string) => void,
 *   onSelectStatus?: (projectId: string, status: string) => void,
 * }} props
 */
export function KanbanColumn({
  column,
  projects,
  canEdit = false,
  isDraggingAny = false,
  onSelectStage,
  onSelectStatus,
}) {
  const { isOver, setNodeRef } = useDroppable({ id: column.id });
  const accentClass = KANBAN_COLUMN_ACCENTS[column.id] ?? "bg-slate-400";
  const stageLabels = column.stages
    .map((stage) => SDLC_STAGE_META[stage]?.label ?? stage)
    .join(" · ");

  return (
    <section
      ref={setNodeRef}
      data-testid={`kanban-column-${column.id}`}
      aria-label={`${column.label} column`}
      className={cn(
        "flex min-w-0 flex-col rounded-2xl bg-muted/35 p-3 transition-colors",
        isOver && "bg-sky-50/60 ring-2 ring-sky-400/40 dark:bg-sky-950/20",
      )}
    >
      {/* Clean column header */}
      <header className="mb-3 px-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={cn("h-2 w-2 rounded-full", accentClass)}
              aria-hidden="true"
            />
            <h2 className="text-sm font-semibold text-foreground">
              {column.label}
            </h2>
          </div>
          <span className="text-xs font-medium text-muted-foreground">
            {projects.length}
          </span>
        </div>
        <p className="mt-0.5 pl-4 text-[11px] text-muted-foreground/80">
          {stageLabels}
        </p>
      </header>

      {/* Precision sub-stage drop targets while dragging */}
      {isDraggingAny && column.stages.length > 1 && (
        <div className="mb-2.5 flex gap-1.5">
          {column.stages.map((stage) => (
            <StageDropZone key={stage} stage={stage} />
          ))}
        </div>
      )}

      {/* Cards stack */}
      <div className="flex min-h-44 flex-1 flex-col gap-2.5">
        {projects.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground/80">
            {isOver
              ? `Drop to move to ${SDLC_STAGE_META[column.defaultStage]?.label ?? column.defaultStage}`
              : "No projects"}
          </div>
        ) : (
          projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              canEdit={canEdit}
              onSelectStage={onSelectStage}
              onSelectStatus={onSelectStatus}
            />
          ))
        )}
      </div>
    </section>
  );
}
