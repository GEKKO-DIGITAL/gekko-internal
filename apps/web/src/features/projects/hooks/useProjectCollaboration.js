"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FEATURES } from "@gekko/constants";
import { useFeature } from "@/features/employees/hooks/useFeature";
import {
  getProjectFinanceReport,
  listProjectComments,
  createProjectComment,
  updateProjectComment,
  deleteProjectComment,
  listProjectAttachments,
  uploadProjectAttachment,
  deleteProjectAttachment,
  listProjectChecklist,
  createProjectChecklistItem,
  updateProjectChecklistItem,
  deleteProjectChecklistItem,
} from "../api/projects.api";

/**
 * Fetches project finance summary (gated by finance.view).
 * @param {string} projectId
 */
export function useProjectFinance(projectId) {
  const canViewFinance = useFeature(FEATURES.FINANCE_VIEW);

  return useQuery({
    queryKey: ["projects", projectId, "finance"],
    queryFn: () => getProjectFinanceReport(projectId),
    enabled: Boolean(projectId) && canViewFinance,
    staleTime: 30_000,
  });
}

// ── Comments Hooks ─────────────────────────────────────────────────────────

/**
 * Fetches internal comments for a project.
 * @param {string} projectId
 */
export function useProjectComments(projectId) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);

  return useQuery({
    queryKey: ["projects", projectId, "comments"],
    queryFn: () => listProjectComments(projectId),
    enabled: Boolean(projectId) && canView,
    staleTime: 15_000,
  });
}

/**
 * Posts a new comment on a project.
 * @param {string} projectId
 */
export function useCreateProjectComment(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createProjectComment(projectId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "comments"],
      });
    },
  });
}

/**
 * Updates an own comment on a project.
 * @param {string} projectId
 */
export function useUpdateProjectComment(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ commentId, body }) =>
      updateProjectComment(projectId, commentId, { body }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "comments"],
      });
    },
  });
}

/**
 * Deletes an own comment on a project.
 * @param {string} projectId
 */
export function useDeleteProjectComment(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId) => deleteProjectComment(projectId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "comments"],
      });
    },
  });
}

// ── Attachments Hooks ──────────────────────────────────────────────────────

/**
 * Fetches file attachments metadata for a project.
 * @param {string} projectId
 */
export function useProjectAttachments(projectId) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);

  return useQuery({
    queryKey: ["projects", projectId, "attachments"],
    queryFn: () => listProjectAttachments(projectId),
    enabled: Boolean(projectId) && canView,
    staleTime: 30_000,
  });
}

/**
 * Uploads a new project attachment.
 * @param {string} projectId
 */
export function useUploadProjectAttachment(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file) => uploadProjectAttachment(projectId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "attachments"],
      });
    },
  });
}

/**
 * Removes an attachment from Storage and Firestore.
 * @param {string} projectId
 */
export function useDeleteProjectAttachment(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId) =>
      deleteProjectAttachment(projectId, attachmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "attachments"],
      });
    },
  });
}

// ── Checklist Hooks ────────────────────────────────────────────────────────

/**
 * Fetches lightweight milestone checklist items for a project.
 * @param {string} projectId
 */
export function useProjectChecklist(projectId) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);

  return useQuery({
    queryKey: ["projects", projectId, "checklist"],
    queryFn: () => listProjectChecklist(projectId),
    enabled: Boolean(projectId) && canView,
    staleTime: 15_000,
  });
}

/**
 * Creates a checklist item.
 * @param {string} projectId
 */
export function useCreateChecklistItem(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createProjectChecklistItem(projectId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "checklist"],
      });
    },
  });
}

/**
 * Updates or toggles completion on a checklist item.
 * @param {string} projectId
 */
export function useUpdateChecklistItem(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, payload }) =>
      updateProjectChecklistItem(projectId, itemId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "checklist"],
      });
    },
  });
}

/**
 * Deletes a checklist item.
 * @param {string} projectId
 */
export function useDeleteChecklistItem(projectId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId) => deleteProjectChecklistItem(projectId, itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects", projectId, "checklist"],
      });
    },
  });
}
