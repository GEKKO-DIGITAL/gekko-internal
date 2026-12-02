"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Download,
  Edit2,
  FileText,
  MessageSquare,
  Paperclip,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { FEATURES } from "@gekko/constants";
import { ProjectCommentCreateSchema } from "@gekko/schemas";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { useFeature } from "@/features/employees/hooks/useFeature";
import { useAuthStore } from "@/stores/auth.store";
import {
  getProjectAttachmentUrl,
  uploadProjectAttachment,
} from "../api/projects.api";
import {
  useCreateProjectComment,
  useDeleteProjectComment,
  useProjectComments,
  useUpdateProjectComment,
} from "../hooks/useProjectCollaboration";
import {
  formatFileSize,
  formatProjectDateTime,
  getInitials,
} from "../utils/project-helpers";

const MAX_CLIENT_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_TYPES =
  ".pdf,.png,.jpg,.jpeg,.gif,.webp,.docx,.xlsx,.pptx,.zip,.txt,.md,.csv,.json";

/**
 * Internal project discussion feed with inline file attachment upload support.
 * Uploaded files go through server-side validation & GCP Cloud Storage and are served via signed URLs.
 * @param {{ projectId: string, compact?: boolean }} props
 */
export function ProjectDiscussion({ projectId, compact = false }) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);
  const currentUid = useAuthStore((s) => s.user?.uid ?? null);
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  const {
    data: comments = [],
    isLoading,
    error,
  } = useProjectComments(projectId);
  const createMutation = useCreateProjectComment(projectId);
  const updateMutation = useUpdateProjectComment(projectId);
  const deleteMutation = useDeleteProjectComment(projectId);

  const [newBody, setNewBody] = useState("");
  const [pendingFiles, setPendingFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [formError, setFormError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editBody, setEditBody] = useState("");
  const [deletingComment, setDeletingComment] = useState(null);

  function handleSelectFiles(e) {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (selected.length === 0) return;

    setFormError(null);
    const oversized = selected.find((f) => f.size > MAX_CLIENT_BYTES);
    if (oversized) {
      setFormError(`"${oversized.name}" exceeds the 10 MB maximum file size.`);
      return;
    }

    setPendingFiles((prev) => {
      const combined = [...prev, ...selected];
      if (combined.length > 5) {
        setFormError("You can attach up to 5 files per comment.");
        return combined.slice(0, 5);
      }
      return combined;
    });
  }

  function removePendingFile(index) {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handlePost(e) {
    e.preventDefault();
    setFormError(null);

    const trimmed = newBody.trim();
    if (!trimmed && pendingFiles.length === 0) {
      setFormError("Write a comment or attach a file before posting.");
      return;
    }

    try {
      let uploadedAttachments = [];
      if (pendingFiles.length > 0) {
        setIsUploading(true);
        const results = await Promise.all(
          pendingFiles.map((file) => uploadProjectAttachment(projectId, file)),
        );
        uploadedAttachments = results.map((att) => ({
          id: att.id,
          originalName: att.originalName,
          contentType: att.contentType,
          sizeBytes: att.sizeBytes,
        }));
        queryClient.invalidateQueries({
          queryKey: ["projects", projectId, "attachments"],
        });
      }

      const parsed = ProjectCommentCreateSchema.safeParse({
        body: trimmed,
        attachments: uploadedAttachments,
      });
      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "Invalid comment");
        return;
      }

      await createMutation.mutateAsync(parsed.data);
      setNewBody("");
      setPendingFiles([]);
    } catch (err) {
      setFormError(err.message ?? "Failed to post comment");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDownloadAttachment(att) {
    setFormError(null);
    setDownloadingId(att.id);
    try {
      const { url } = await getProjectAttachmentUrl(projectId, att.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setFormError(err.message ?? "Failed to download attachment");
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleSaveEdit(commentId) {
    setFormError(null);
    const trimmed = editBody.trim();
    if (!trimmed) {
      setFormError("Comment cannot be empty");
      return;
    }
    try {
      await updateMutation.mutateAsync({ commentId, body: trimmed });
      setEditingId(null);
      setEditBody("");
    } catch (err) {
      setFormError(err.message ?? "Failed to update comment");
    }
  }

  async function handleConfirmDelete() {
    if (!deletingComment) return;
    setFormError(null);
    try {
      await deleteMutation.mutateAsync(deletingComment.id);
      setDeletingComment(null);
    } catch (err) {
      setFormError(err.message ?? "Failed to delete comment");
      setDeletingComment(null);
    }
  }

  if (!canView) return null;

  const isBusy = isUploading || createMutation.isPending;

  const bodyContent = (
    <div className="space-y-4">
      {(error || formError) && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError ?? error?.message}</span>
        </div>
      )}

      {/* Chronological comments list */}
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading discussion…</p>
      ) : comments.length === 0 ? (
        <p className="rounded-xl bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
          No comments yet.
        </p>
      ) : (
        <ol
          className={
            compact ? "max-h-72 space-y-2.5 overflow-y-auto pr-1" : "space-y-3"
          }
        >
          {comments.map((comment) => {
            const isOwner = Boolean(
              currentUid && comment.authorUid === currentUid,
            );
            const isEditing = editingId === comment.id;
            const commentFiles = comment.attachments ?? [];

            return (
              <li
                key={comment.id}
                data-testid={`comment-${comment.id}`}
                className="rounded-xl border border-border/60 bg-muted/25 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      {comment.authorPhotoUrl && (
                        <AvatarImage
                          src={comment.authorPhotoUrl}
                          alt={comment.authorName}
                        />
                      )}
                      <AvatarFallback className="text-[10px]">
                        {getInitials(comment.authorName)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs font-semibold leading-tight text-foreground">
                        {comment.authorName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {formatProjectDateTime(comment.createdAt)}
                      </p>
                    </div>
                  </div>

                  {isOwner && !isEditing && (
                    <div className="flex items-center gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Edit comment"
                        className="h-6 w-6 text-muted-foreground hover:text-foreground"
                        onClick={() => {
                          setEditingId(comment.id);
                          setEditBody(comment.body ?? "");
                          setFormError(null);
                        }}
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Delete comment"
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                        onClick={() => setDeletingComment(comment)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-2.5 space-y-2">
                    <textarea
                      rows={2}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      aria-label="Edit comment text"
                      className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <div className="flex justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingId(null);
                          setEditBody("");
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        disabled={updateMutation.isPending}
                        onClick={() => handleSaveEdit(comment.id)}
                      >
                        {updateMutation.isPending ? "Saving…" : "Save"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {comment.body && (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                        {comment.body}
                      </p>
                    )}

                    {commentFiles.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {commentFiles.map((att) => (
                          <button
                            key={att.id}
                            type="button"
                            disabled={downloadingId === att.id}
                            onClick={() => handleDownloadAttachment(att)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                          >
                            <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="max-w-44 truncate">
                              {att.originalName}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              ({formatFileSize(att.sizeBytes)})
                            </span>
                            <Download className="h-3 w-3 text-muted-foreground" />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {/* Minimal rounded composer with file upload + round send button */}
      <form
        onSubmit={handlePost}
        className="rounded-xl border border-border/70 bg-muted/40 p-2.5 focus-within:border-sky-400 focus-within:bg-background"
      >
        {pendingFiles.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {pendingFiles.map((file, index) => (
              <span
                key={`${file.name}-${index}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground"
              >
                <Paperclip className="h-3 w-3 text-muted-foreground" />
                <span className="max-w-40 truncate">{file.name}</span>
                <span className="text-[10px] text-muted-foreground">
                  ({formatFileSize(file.size)})
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => removePendingFile(index)}
                  className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <textarea
          rows={compact ? 2 : 3}
          value={newBody}
          onChange={(e) => setNewBody(e.target.value)}
          placeholder="Write a comment or attach a file…"
          aria-label="Write a comment"
          className="w-full resize-none bg-transparent px-1.5 py-1 text-sm placeholder:text-muted-foreground focus:outline-none"
        />

        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_TYPES}
              onChange={handleSelectFiles}
              aria-label="Attach file to comment"
              className="hidden"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
              className="h-8 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <Paperclip className="h-3.5 w-3.5" />
              <span>Attach file</span>
            </Button>
          </div>

          <Button
            type="submit"
            size="icon"
            disabled={isBusy}
            aria-label="Post Comment"
            className="h-8 w-8 rounded-full bg-sky-600 text-white hover:bg-sky-700"
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
        </div>
      </form>

      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(deletingComment)}
        onOpenChange={(open) => {
          if (!open) setDeletingComment(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Comment</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete this comment? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingComment(null)}>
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
    </div>
  );

  if (compact) {
    return (
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Comments</h3>
        {bodyContent}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageSquare className="h-4 w-4 text-muted-foreground" />
          Internal Discussion ({comments.length})
        </CardTitle>
        <CardDescription>
          Internal team discussion with file attachments — not exposed to
          clients or synced to Trello.
        </CardDescription>
      </CardHeader>
      <CardContent>{bodyContent}</CardContent>
    </Card>
  );
}
