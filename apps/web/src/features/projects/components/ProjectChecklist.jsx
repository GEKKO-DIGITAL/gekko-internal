"use client";

import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Circle,
  Edit2,
  ListChecks,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { FEATURES } from "@gekko/constants";
import { ProjectChecklistCreateSchema } from "@gekko/schemas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useFeature } from "@/features/employees/hooks/useFeature";
import { cn } from "@/lib/utils";
import {
  useCreateChecklistItem,
  useDeleteChecklistItem,
  useProjectChecklist,
  useUpdateChecklistItem,
} from "../hooks/useProjectCollaboration";
import { formatProjectDate, toDate } from "../utils/project-helpers";

/**
 * Formats an ISO string or Timestamp to YYYY-MM-DD for date inputs.
 * @param {string | object | null | undefined} value
 * @returns {string}
 */
function toDateInput(value) {
  const date = toDate(value);
  return date ? date.toISOString().slice(0, 10) : "";
}

/**
 * Lightweight milestone & deliverable checklist for a project.
 * Explicitly NOT a replacement for Trello tasks and never synced to Trello.
 * @param {{ projectId: string, teamMembers?: object[] }} props
 */
export function ProjectChecklist({ projectId, teamMembers = [] }) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);
  const canEdit = useFeature(FEATURES.PROJECTS_EDIT);

  const { data: items = [], isLoading, error } = useProjectChecklist(projectId);
  const createMutation = useCreateChecklistItem(projectId);
  const updateMutation = useUpdateChecklistItem(projectId);
  const deleteMutation = useDeleteChecklistItem(projectId);

  const [title, setTitle] = useState("");
  const [assigneeUid, setAssigneeUid] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [formError, setFormError] = useState(null);

  const [editingItemId, setEditingItemId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAssigneeUid, setEditAssigneeUid] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [deletingItem, setDeletingItem] = useState(null);

  const completedCount = items.filter((item) => item.isCompleted).length;

  async function handleAdd(e) {
    e.preventDefault();
    setFormError(null);
    const payload = {
      title,
      assigneeUid: assigneeUid || null,
      dueDate: dueDate || null,
    };
    const parsed = ProjectChecklistCreateSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Title is required");
      return;
    }
    try {
      await createMutation.mutateAsync(parsed.data);
      setTitle("");
      setAssigneeUid("");
      setDueDate("");
    } catch (err) {
      setFormError(err.message ?? "Failed to add checklist item");
    }
  }

  async function handleToggle(item) {
    if (!canEdit) return;
    setFormError(null);
    try {
      await updateMutation.mutateAsync({
        itemId: item.id,
        payload: { isCompleted: !item.isCompleted },
      });
    } catch (err) {
      setFormError(err.message ?? "Failed to update checklist item");
    }
  }

  function startEdit(item) {
    setEditingItemId(item.id);
    setEditTitle(item.title ?? "");
    setEditAssigneeUid(item.assigneeUid ?? "");
    setEditDueDate(toDateInput(item.dueDate));
    setFormError(null);
  }

  async function handleSaveEdit(itemId) {
    setFormError(null);
    const parsed = ProjectChecklistCreateSchema.safeParse({
      title: editTitle,
      assigneeUid: editAssigneeUid || null,
      dueDate: editDueDate || null,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Title is required");
      return;
    }
    try {
      await updateMutation.mutateAsync({ itemId, payload: parsed.data });
      setEditingItemId(null);
    } catch (err) {
      setFormError(err.message ?? "Failed to update checklist item");
    }
  }

  async function handleConfirmDelete() {
    if (!deletingItem) return;
    setFormError(null);
    try {
      await deleteMutation.mutateAsync(deletingItem.id);
      setDeletingItem(null);
    } catch (err) {
      setFormError(err.message ?? "Failed to delete checklist item");
      setDeletingItem(null);
    }
  }

  if (!canView) return null;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <ListChecks className="h-4 w-4 text-muted-foreground" />
            Milestones &amp; Checklist
          </CardTitle>
          <CardDescription>
            High-level milestones, reminders, and deliverables only — detailed
            tasks remain in Trello.
          </CardDescription>
        </div>
        <Badge variant="secondary" className="self-start sm:self-auto">
          {completedCount}/{items.length} completed
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        {(error || formError) && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{formError ?? error?.message}</span>
          </div>
        )}

        {/* Create form (projects.edit only) */}
        {canEdit && (
          <form
            onSubmit={handleAdd}
            className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-muted/30 p-3 md:grid-cols-12"
          >
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add milestone or deliverable…"
              aria-label="Checklist item title"
              className="md:col-span-5"
            />
            <select
              value={assigneeUid}
              onChange={(e) => setAssigneeUid(e.target.value)}
              aria-label="Checklist assignee"
              className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:col-span-3"
            >
              <option value="">Unassigned</option>
              {teamMembers.map((member) => (
                <option key={member.uid} value={member.uid}>
                  {member.name}
                </option>
              ))}
            </select>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Checklist due date"
              className="md:col-span-2"
            />
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="md:col-span-2"
            >
              <Plus className="h-4 w-4" />
              {createMutation.isPending ? "Adding…" : "Add"}
            </Button>
          </form>
        )}

        {/* Items list */}
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading checklist…</p>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No milestone checklist items yet.
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {items.map((item) => {
              const isEditing = editingItemId === item.id;
              return (
                <li
                  key={item.id}
                  data-testid={`checklist-item-${item.id}`}
                  className="p-3.5"
                >
                  {isEditing ? (
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-12">
                      <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        aria-label="Edit checklist title"
                        className="md:col-span-5"
                      />
                      <select
                        value={editAssigneeUid}
                        onChange={(e) => setEditAssigneeUid(e.target.value)}
                        aria-label="Edit checklist assignee"
                        className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm md:col-span-3"
                      >
                        <option value="">Unassigned</option>
                        {teamMembers.map((member) => (
                          <option key={member.uid} value={member.uid}>
                            {member.name}
                          </option>
                        ))}
                      </select>
                      <Input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        aria-label="Edit checklist due date"
                        className="md:col-span-2"
                      />
                      <div className="flex items-center justify-end gap-1.5 md:col-span-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingItemId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={updateMutation.isPending}
                          onClick={() => handleSaveEdit(item.id)}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <button
                          type="button"
                          disabled={!canEdit || updateMutation.isPending}
                          onClick={() => handleToggle(item)}
                          aria-label={
                            item.isCompleted
                              ? `Mark "${item.title}" incomplete`
                              : `Mark "${item.title}" complete`
                          }
                          className={cn(
                            "mt-0.5 shrink-0 text-muted-foreground transition-colors",
                            canEdit && "hover:text-primary",
                            !canEdit && "cursor-default opacity-70",
                          )}
                        >
                          {item.isCompleted ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          ) : (
                            <Circle className="h-5 w-5" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "text-sm font-medium text-foreground",
                              item.isCompleted &&
                                "text-muted-foreground line-through",
                            )}
                          >
                            {item.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            {item.assigneeName && (
                              <span className="inline-flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {item.assigneeName}
                              </span>
                            )}
                            {item.dueDate && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Due {formatProjectDate(item.dueDate)}
                              </span>
                            )}
                            {item.isCompleted && item.completedAt && (
                              <span>
                                Completed {formatProjectDate(item.completedAt)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {canEdit && (
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit "${item.title}"`}
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            onClick={() => startEdit(item)}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete "${item.title}"`}
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeletingItem(item)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Checklist Item</DialogTitle>
            <DialogDescription>
              Remove &ldquo;{deletingItem?.title}&rdquo; from this
              project&apos;s checklist?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingItem(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
