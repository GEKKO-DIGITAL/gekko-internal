"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Download,
  FileText,
  Paperclip,
  Trash2,
  Upload,
} from "lucide-react";
import { FEATURES } from "@gekko/constants";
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
import { useFeature } from "@/features/employees/hooks/useFeature";
import { getProjectAttachmentUrl } from "../api/projects.api";
import {
  useDeleteProjectAttachment,
  useProjectAttachments,
  useUploadProjectAttachment,
} from "../hooks/useProjectCollaboration";
import {
  formatFileSize,
  formatProjectDateTime,
} from "../utils/project-helpers";

const MAX_CLIENT_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_TYPES =
  ".pdf,.png,.jpg,.jpeg,.gif,.webp,.docx,.xlsx,.pptx,.zip,.txt,.md,.csv,.json";

/**
 * Project file attachments section backed by GCP Cloud Storage & short-lived signed download URLs.
 * Viewers can upload/download; users with projects.edit can remove attachments.
 * @param {{ projectId: string }} props
 */
export function ProjectAttachments({ projectId }) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);
  const canEdit = useFeature(FEATURES.PROJECTS_EDIT);

  const fileInputRef = useRef(null);
  const {
    data: attachments = [],
    isLoading,
    error,
  } = useProjectAttachments(projectId);
  const uploadMutation = useUploadProjectAttachment(projectId);
  const deleteMutation = useDeleteProjectAttachment(projectId);

  const [actionError, setActionError] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [deletingAttachment, setDeletingAttachment] = useState(null);

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setActionError(null);
    if (file.size > MAX_CLIENT_BYTES) {
      setActionError("File exceeds the 10 MB maximum size limit.");
      return;
    }

    try {
      await uploadMutation.mutateAsync(file);
    } catch (err) {
      setActionError(err.message ?? "Failed to upload file");
    }
  }

  async function handleDownload(attachment) {
    setActionError(null);
    setDownloadingId(attachment.id);
    try {
      const { url } = await getProjectAttachmentUrl(projectId, attachment.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setActionError(err.message ?? "Failed to generate download link");
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingAttachment) return;
    setActionError(null);
    try {
      await deleteMutation.mutateAsync(deletingAttachment.id);
      setDeletingAttachment(null);
    } catch (err) {
      setActionError(err.message ?? "Failed to remove attachment");
      setDeletingAttachment(null);
    }
  }

  if (!canView) return null;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Paperclip className="h-4 w-4 text-muted-foreground" />
            Project Files ({attachments.length})
          </CardTitle>
          <CardDescription>
            Stored privately in Cloud Storage and served via short-lived signed
            URLs (max 10 MB).
          </CardDescription>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            onChange={handleFileSelect}
            aria-label="Upload project file"
            className="hidden"
          />
          <Button
            type="button"
            size="sm"
            disabled={uploadMutation.isPending}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            {uploadMutation.isPending ? "Uploading…" : "Upload File"}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {(error || actionError) && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError ?? error?.message}</span>
          </div>
        )}

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading files…</p>
        ) : attachments.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No project files uploaded yet. Supported types: PDF, images, Office
            docs, ZIP, TXT, MD, CSV, JSON.
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {attachments.map((att) => (
              <li
                key={att.id}
                data-testid={`attachment-${att.id}`}
                className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {att.originalName}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-[10px]">
                        {att.contentType}
                      </Badge>
                      <span>{formatFileSize(att.sizeBytes)}</span>
                      <span>·</span>
                      <span>
                        Uploaded by {att.uploadedByName ?? att.uploadedBy}
                      </span>
                      <span>·</span>
                      <span>{formatProjectDateTime(att.uploadedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={downloadingId === att.id}
                    onClick={() => handleDownload(att)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    {downloadingId === att.id ? "Preparing…" : "Download"}
                  </Button>
                  {canEdit && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${att.originalName}`}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeletingAttachment(att)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(deletingAttachment)}
        onOpenChange={(open) => {
          if (!open) setDeletingAttachment(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove Attachment</DialogTitle>
            <DialogDescription>
              Permanently remove &ldquo;{deletingAttachment?.originalName}
              &rdquo; from Cloud Storage and this project?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingAttachment(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              {deleteMutation.isPending ? "Removing…" : "Remove File"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
