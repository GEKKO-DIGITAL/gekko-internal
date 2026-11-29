"use client";

import { useQuery } from "@tanstack/react-query";
import { FEATURES } from "@gekko/constants";
import { useFeature } from "@/features/employees/hooks/useFeature";
import { getProjectHistory } from "../api/projects.api";

/**
 * Fetches SDLC stage transition history for a project.
 * Query key: ['projects', id, 'history'].
 * @param {string} id
 * @param {object} [options]
 */
export function useProjectHistory(id, options = {}) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);

  return useQuery({
    queryKey: ["projects", id, "history"],
    queryFn: () => getProjectHistory(id),
    enabled: Boolean(id) && canView && (options.enabled ?? true),
    staleTime: 30_000,
    ...options,
  });
}
