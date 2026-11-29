"use client";

import { useDroppable } from "@dnd-kit/core";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { SDLC_STAGE_META } from "../utils/project-helpers";
import { ProjectCard } from "./ProjectCard";

/**
 * Droppable SDLC stage column on the Kanban board.
 * @param {{ stage: string, projects: object[], canDrag?: boolean }} props
 */
export function KanbanColumn({ stage, projects, canDrag = false }) {
  const { isOver, setNodeRef } = useDroppable({ id: stage });
  const meta = SDLC_STAGE_META[stage] ?? {
    label: stage,
    dotClass: "bg-slate-400",
  };

  return (
    <section
      ref={setNodeRef}
      data-testid={`kanban-column-${stage}`}
      aria-label={`${meta.label} stage`}
      className={cn(
        "flex w-72 shrink-0 flex-col rounded-xl border border-border bg-muted/40 transition-colors",
        isOver && "border-primary bg-primary/5 ring-2 ring-primary/20",
      )}
    >
      {/* Column header */}
      <header className="flex items-center justify-between border-b border-border/70 px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span
            className={cn("h-2.5 w-2.5 rounded-full", meta.dotClass)}
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-foreground">
            {meta.label}
          </h2>
        </div>
        <Badge variant="secondary" className="text-xs font-semibold">
          {projects.length}
        </Badge>
      </header>

      {/* Cards container */}
      <div className="flex min-h-40 flex-1 flex-col gap-2.5 p-2.5">
        {projects.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/70 p-4 text-center text-xs text-muted-foreground">
            {isOver ? "Drop project here" : "No projects"}
          </div>
        ) : (
          projects.map((project) => (
            <ProjectCard key={project.id} project={project} canDrag={canDrag} />
          ))
        )}
      </div>
    </section>
  );
}
