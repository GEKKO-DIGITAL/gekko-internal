"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { AlertCircle, Plus, Search } from "lucide-react";
import { FEATURES, PROJECT_STATUSES, SDLC_STAGES } from "@gekko/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFeature } from "@/features/employees/hooks/useFeature";
import { useProjects } from "../hooks/useProjects";
import { useUpdateProjectStage } from "../hooks/useProjectMutations";
import { PROJECT_STATUS_META } from "../utils/project-helpers";
import { KanbanColumn } from "./KanbanColumn";
import { ProjectCardContent } from "./ProjectCard";
import { ProjectFormDialog } from "./ProjectFormDialog";

/**
 * 7-column SDLC Kanban board for managing agency projects.
 * Supports @dnd-kit/core drag-and-drop with optimistic updates and automatic rollback on error.
 */
export function KanbanBoard() {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);
  const canCreate = useFeature(FEATURES.PROJECTS_CREATE);
  const canEdit = useFeature(FEATURES.PROJECTS_EDIT);

  const { data: projects = [], isLoading, error } = useProjects();
  const moveStageMutation = useUpdateProjectStage();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [dragError, setDragError] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusFilter !== "all" && project.status !== statusFilter)
        return false;
      if (!query) return true;
      const nameMatch = project.name?.toLowerCase().includes(query);
      const clientMatch = project.clientName?.toLowerCase().includes(query);
      const techMatch = (project.techStack ?? []).some((t) =>
        t.toLowerCase().includes(query),
      );
      return nameMatch || clientMatch || techMatch;
    });
  }, [projects, search, statusFilter]);

  const projectsByStage = useMemo(() => {
    const grouped = Object.fromEntries(SDLC_STAGES.map((stage) => [stage, []]));
    for (const project of filteredProjects) {
      const stage = SDLC_STAGES.includes(project.sdlcStage)
        ? project.sdlcStage
        : "requirement";
      grouped[stage].push(project);
    }
    return grouped;
  }, [filteredProjects]);

  function handleDragStart(event) {
    const dragged = projects.find((p) => p.id === event.active.id) ?? null;
    setActiveProject(dragged);
    setDragError(null);
  }

  function handleDragEnd(event) {
    setActiveProject(null);
    const { active, over } = event;
    if (!over || !canEdit) return;

    const targetStage = String(over.id);
    if (!SDLC_STAGES.includes(targetStage)) return;

    const dragged = projects.find((p) => p.id === active.id);
    if (!dragged) return;

    const currentStage = dragged.sdlcStage ?? "requirement";
    if (currentStage === targetStage) return;

    moveStageMutation.mutate(
      { id: dragged.id, sdlcStage: targetStage },
      {
        onError: (err) => {
          setDragError(
            err.message ??
              "Could not update project stage. Reverted to previous column.",
          );
        },
      },
    );
  }

  if (!canView) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
        You do not have permission to view projects.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-5">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Projects
          </h1>
          <p className="text-sm text-muted-foreground">
            Track projects across the 7 SDLC stages. Drag cards between columns
            to update status.
          </p>
        </div>

        {canCreate && (
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, clients, or tech…"
            aria-label="Search projects"
            className="pl-9"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by project status"
          className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="all">All Statuses</option>
          {PROJECT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {PROJECT_STATUS_META[status]?.label ?? status}
            </option>
          ))}
        </select>
      </div>

      {/* Error banners */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>Failed to load projects: {error.message}</span>
        </div>
      )}

      {dragError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{dragError}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setDragError(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {/* 7-column Kanban Board */}
      {isLoading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {SDLC_STAGES.map((stage) => (
            <div
              key={stage}
              className="h-72 w-72 shrink-0 animate-pulse rounded-xl border border-border bg-muted/40"
            />
          ))}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveProject(null)}
        >
          <div className="flex flex-1 gap-4 overflow-x-auto pb-4">
            {SDLC_STAGES.map((stage) => (
              <KanbanColumn
                key={stage}
                stage={stage}
                projects={projectsByStage[stage]}
                canDrag={canEdit}
              />
            ))}
          </div>

          <DragOverlay>
            {activeProject ? (
              <div className="w-72">
                <ProjectCardContent project={activeProject} canDrag isOverlay />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <ProjectFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </div>
  );
}
