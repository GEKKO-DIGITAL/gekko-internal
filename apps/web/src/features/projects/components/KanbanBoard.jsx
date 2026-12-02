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
import {
  FEATURES,
  KANBAN_COLUMNS,
  PROJECT_STATUSES,
  SDLC_STAGES,
} from "@gekko/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFeature } from "@/features/employees/hooks/useFeature";
import { cn } from "@/lib/utils";
import { useProjects } from "../hooks/useProjects";
import {
  useUpdateProjectStage,
  useUpdateProjectStatus,
} from "../hooks/useProjectMutations";
import {
  PROJECT_STATUS_META,
  SDLC_STAGE_META,
  getKanbanColumnForStage,
  resolveTargetStageFromDrop,
} from "../utils/project-helpers";
import { KanbanColumn } from "./KanbanColumn";
import { ProjectCardContent } from "./ProjectCard";
import { ProjectFormDialog } from "./ProjectFormDialog";

const STATUS_FILTER_OPTIONS = [
  { id: "workflow", label: "Workflow" },
  { id: "all", label: "All" },
  ...PROJECT_STATUSES.map((status) => ({
    id: status,
    label: PROJECT_STATUS_META[status]?.label ?? status,
  })),
];

/**
 * 4-column grouped SDLC Kanban board (Planned, In Progress, Quality & Release, Completed).
 * Exact sdlcStage is always preserved on every card. On Hold & Cancelled are status filters,
 * never Kanban columns.
 */
export function KanbanBoard() {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);
  const canCreate = useFeature(FEATURES.PROJECTS_CREATE);
  const canEdit = useFeature(FEATURES.PROJECTS_EDIT);

  const { data: projects = [], isLoading, error } = useProjects();
  const moveStageMutation = useUpdateProjectStage();
  const updateStatusMutation = useUpdateProjectStatus();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("workflow");
  const [stageFilter, setStageFilter] = useState("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [actionError, setActionError] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  const statusCounts = useMemo(() => {
    const counts = {
      workflow: 0,
      all: projects.length,
      planned: 0,
      active: 0,
      on_hold: 0,
      cancelled: 0,
      completed: 0,
    };
    for (const project of projects) {
      const st = project.status ?? "active";
      if (counts[st] !== undefined) counts[st] += 1;
      if (st !== "on_hold" && st !== "cancelled") counts.workflow += 1;
    }
    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      const st = project.status ?? "active";
      if (
        statusFilter === "workflow" &&
        (st === "on_hold" || st === "cancelled")
      ) {
        return false;
      }
      if (
        statusFilter !== "workflow" &&
        statusFilter !== "all" &&
        st !== statusFilter
      ) {
        return false;
      }
      if (stageFilter !== "all" && project.sdlcStage !== stageFilter) {
        return false;
      }
      if (!query) return true;
      const nameMatch = project.name?.toLowerCase().includes(query);
      const clientMatch = project.clientName?.toLowerCase().includes(query);
      const techMatch = (project.techStack ?? []).some((t) =>
        t.toLowerCase().includes(query),
      );
      const stageMatch = project.sdlcStage?.toLowerCase().includes(query);
      return nameMatch || clientMatch || techMatch || stageMatch;
    });
  }, [projects, search, statusFilter, stageFilter]);

  const projectsByColumn = useMemo(() => {
    const grouped = Object.fromEntries(
      KANBAN_COLUMNS.map((col) => [col.id, []]),
    );
    for (const project of filteredProjects) {
      const colId = getKanbanColumnForStage(project.sdlcStage);
      grouped[colId].push(project);
    }
    return grouped;
  }, [filteredProjects]);

  function handleStageMove(projectId, targetStage) {
    if (!canEdit) return;
    const current = projects.find((p) => p.id === projectId);
    if (!current || current.sdlcStage === targetStage) return;

    setActionError(null);
    moveStageMutation.mutate(
      { id: projectId, sdlcStage: targetStage },
      {
        onError: (err) => {
          setActionError(
            err.message ??
              "Could not update project stage. Reverted to previous column.",
          );
        },
      },
    );
  }

  function handleStatusChange(projectId, nextStatus) {
    if (!canEdit) return;
    const current = projects.find((p) => p.id === projectId);
    if (!current || current.status === nextStatus) return;

    setActionError(null);
    updateStatusMutation.mutate(
      { id: projectId, status: nextStatus },
      {
        onError: (err) => {
          setActionError(err.message ?? "Could not update project status.");
        },
      },
    );
  }

  function handleDragStart(event) {
    const dragged = projects.find((p) => p.id === event.active.id) ?? null;
    setActiveProject(dragged);
    setActionError(null);
  }

  function handleDragEnd(event) {
    setActiveProject(null);
    const { active, over } = event;
    if (!over || !canEdit) return;

    const targetStage = resolveTargetStageFromDrop(over.id);
    if (!targetStage) return;

    handleStageMove(String(active.id), targetStage);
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
      {/* Header & Primary Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Projects
          </h1>
          <p className="text-sm text-muted-foreground">
            Four workflow columns grouped by exact SDLC stage. Filter by status
            to inspect On Hold or Cancelled projects.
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

      {/* Status Filter Pills + Search + Exact SDLC Stage Filter */}
      <div className="flex flex-col gap-3">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter projects by status"
        >
          {STATUS_FILTER_OPTIONS.map((opt) => {
            const active = statusFilter === opt.id;
            const count = statusCounts[opt.id] ?? 0;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(opt.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <span>{opt.label}</span>
                <Badge
                  variant={active ? "secondary" : "outline"}
                  className="h-4 min-w-4 justify-center px-1 text-[10px]"
                >
                  {count}
                </Badge>
              </button>
            );
          })}
        </div>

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
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            aria-label="Filter by SDLC stage"
            className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="all">All SDLC Stages</option>
            {SDLC_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {SDLC_STAGE_META[stage]?.label ?? stage}
              </option>
            ))}
          </select>
        </div>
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

      {/* Responsive 4-Column Kanban Board */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {KANBAN_COLUMNS.map((col) => (
            <div
              key={col.id}
              className="h-72 animate-pulse rounded-xl border border-border bg-muted/40"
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
          <div className="grid flex-1 grid-cols-1 gap-4 pb-4 md:grid-cols-2 xl:grid-cols-4">
            {KANBAN_COLUMNS.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                projects={projectsByColumn[column.id]}
                canEdit={canEdit}
                isDraggingAny={Boolean(activeProject)}
                onSelectStage={handleStageMove}
                onSelectStatus={handleStatusChange}
              />
            ))}
          </div>

          <DragOverlay>
            {activeProject ? (
              <div className="w-72">
                <ProjectCardContent project={activeProject} canEdit isOverlay />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <ProjectFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </div>
  );
}
