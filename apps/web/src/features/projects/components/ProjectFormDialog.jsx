"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { PROJECT_STATUSES, SDLC_STAGES } from "@gekko/constants";
import { ProjectCreateSchema, ProjectUpdateSchema } from "@gekko/schemas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useProjectFormOptions } from "../hooks/useProjects";
import {
  useCreateProject,
  useUpdateProject,
} from "../hooks/useProjectMutations";
import {
  PROJECT_STATUS_META,
  SDLC_STAGE_META,
  toDate,
} from "../utils/project-helpers";

/**
 * Formats an ISO string or Timestamp to YYYY-MM-DD for an <input type="date">.
 * @param {string | object | null | undefined} value
 * @returns {string}
 */
function toDateInputValue(value) {
  const date = toDate(value);
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}

/**
 * Modal dialog for creating a new project or editing an existing project.
 * Uses React Hook Form + Zod resolver from @gekko/schemas.
 * @param {{ open: boolean, onOpenChange: (open: boolean) => void, project?: object | null }} props
 */
export function ProjectFormDialog({ open, onOpenChange, project = null }) {
  const isEdit = Boolean(project);
  const [tagInput, setTagInput] = useState("");
  const [submitError, setSubmitError] = useState(null);

  const { employees, clients, repos } = useProjectFormOptions(open);
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();

  const form = useForm({
    resolver: zodResolver(isEdit ? ProjectUpdateSchema : ProjectCreateSchema),
    defaultValues: {
      name: "",
      description: "",
      clientId: "",
      memberIds: [],
      techStack: [],
      budget: "",
      deadline: "",
      sdlcStage: "requirement",
      status: "active",
      trelloBoardId: "",
      githubRepoIds: [],
    },
  });

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    setTagInput("");

    if (project) {
      form.reset({
        name: project.name ?? "",
        description: project.description ?? "",
        clientId: project.clientId ?? "",
        memberIds: project.memberIds ?? [],
        techStack: project.techStack ?? [],
        budget: project.budget ?? "",
        deadline: toDateInputValue(project.deadline),
        sdlcStage: project.sdlcStage ?? "requirement",
        status: project.status ?? "active",
        trelloBoardId: project.trelloBoardId ?? "",
        githubRepoIds: project.githubRepoIds ?? [],
      });
    } else {
      form.reset({
        name: "",
        description: "",
        clientId: "",
        memberIds: [],
        techStack: [],
        budget: "",
        deadline: "",
        sdlcStage: "requirement",
        status: "active",
        trelloBoardId: "",
        githubRepoIds: [],
      });
    }
  }, [open, project, form]);

  const techStack = form.watch("techStack") ?? [];
  const selectedMembers = form.watch("memberIds") ?? [];
  const selectedRepos = form.watch("githubRepoIds") ?? [];

  function addTechTag() {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    if (!techStack.includes(trimmed)) {
      form.setValue("techStack", [...techStack, trimmed], {
        shouldDirty: true,
      });
    }
    setTagInput("");
  }

  function removeTechTag(tag) {
    form.setValue(
      "techStack",
      techStack.filter((item) => item !== tag),
      { shouldDirty: true },
    );
  }

  function toggleSelection(fieldName, currentList, id) {
    const exists = currentList.includes(id);
    const next = exists
      ? currentList.filter((item) => item !== id)
      : [...currentList, id];
    form.setValue(fieldName, next, { shouldDirty: true });
  }

  async function onSubmit(values) {
    setSubmitError(null);
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: project.id, payload: values });
      } else {
        await createMutation.mutateAsync(values);
      }
      onOpenChange(false);
    } catch (err) {
      setSubmitError(err.message ?? "Failed to save project");
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;
  const { errors } = form.formState;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Project" : "New Project"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update project metadata, operational status, SDLC stage, or team assignment."
              : "Create a new project card. Status and SDLC stage are tracked independently."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {submitError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {submitError}
            </p>
          )}

          {/* Project Name */}
          <div className="space-y-1.5">
            <Label htmlFor="project-name">Project Name *</Label>
            <Input
              id="project-name"
              placeholder="e.g. Gekko Internal Portal"
              {...form.register("name")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="project-description">Description *</Label>
            <textarea
              id="project-description"
              rows={3}
              placeholder="Scope, goals, and key deliverables..."
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              {...form.register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Status + SDLC Stage (independent properties) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="project-status">Project Status</Label>
              <select
                id="project-status"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...form.register("status")}
              >
                {PROJECT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {PROJECT_STATUS_META[status]?.label ?? status}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="project-stage">SDLC Stage</Label>
              <select
                id="project-stage"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...form.register("sdlcStage")}
              >
                {SDLC_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {SDLC_STAGE_META[stage]?.label ?? stage}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Client */}
          <div className="space-y-1.5">
            <Label htmlFor="project-client">Client</Label>
            <select
              id="project-client"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...form.register("clientId", {
                setValueAs: (v) => (v === "" || v == null ? null : v),
              })}
            >
              <option value="">Internal / No client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.companyName}
                </option>
              ))}
            </select>
          </div>

          {/* Budget + Deadline */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="project-budget">Budget (BDT)</Label>
              <Input
                id="project-budget"
                type="number"
                min="0"
                step="any"
                placeholder="e.g. 250000"
                {...form.register("budget", {
                  setValueAs: (v) => (v === "" || v == null ? null : Number(v)),
                })}
              />
              {errors.budget && (
                <p className="text-xs text-destructive">
                  {errors.budget.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="project-deadline">Deadline</Label>
              <Input
                id="project-deadline"
                type="date"
                {...form.register("deadline", {
                  setValueAs: (v) => (v === "" || v == null ? null : v),
                })}
              />
            </div>
          </div>

          {/* Trello Board ID */}
          <div className="space-y-1.5">
            <Label htmlFor="project-trello">Linked Trello Board ID</Label>
            <Input
              id="project-trello"
              placeholder="e.g. 65f2a9c4b1e8a01234567890"
              {...form.register("trelloBoardId", {
                setValueAs: (v) => {
                  if (typeof v !== "string") return null;
                  const trimmed = v.trim();
                  return trimmed === "" ? null : trimmed;
                },
              })}
            />
          </div>

          {/* Tech Stack Tags */}
          <div className="space-y-1.5">
            <Label htmlFor="project-tech-input">Tech Stack</Label>
            <div className="flex gap-2">
              <Input
                id="project-tech-input"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTechTag();
                  }
                }}
                placeholder="Add technology (e.g. Next.js, Firestore)"
              />
              <Button type="button" variant="outline" onClick={addTechTag}>
                Add
              </Button>
            </div>
            {techStack.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {techStack.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeTechTag(tag)}
                      aria-label={`Remove ${tag}`}
                      className="rounded-full p-0.5 hover:bg-muted"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Assigned Members */}
          <div className="space-y-1.5">
            <Label>Assigned Members</Label>
            {employees.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No employees available to assign.
              </p>
            ) : (
              <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-md border border-border p-2">
                {employees.map((emp, index) => {
                  const uid = emp.uid ?? emp.id ?? emp.email ?? `emp-${index}`;
                  const selected = selectedMembers.includes(uid);
                  return (
                    <button
                      key={uid}
                      type="button"
                      onClick={() =>
                        toggleSelection("memberIds", selectedMembers, uid)
                      }
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:bg-accent"
                      }`}
                    >
                      {emp.fullName ?? emp.name ?? emp.email ?? uid}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Linked GitHub Repos */}
          {repos.length > 0 && (
            <div className="space-y-1.5">
              <Label>Linked GitHub Repositories</Label>
              <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto rounded-md border border-border p-2">
                {repos.map((repo, index) => {
                  const repoId = String(
                    repo.id ?? repo.repoId ?? repo.name ?? `repo-${index}`,
                  );
                  const selected = selectedRepos.includes(repoId);
                  return (
                    <button
                      key={repoId}
                      type="button"
                      onClick={() =>
                        toggleSelection("githubRepoIds", selectedRepos, repoId)
                      }
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:bg-accent"
                      }`}
                    >
                      {repo.name ?? repoId}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? "Saving…"
                : isEdit
                  ? "Save Changes"
                  : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
