"use client";

import { useQuery } from "@tanstack/react-query";
import { FEATURES } from "@gekko/constants";
import { useFeature } from "@/features/employees/hooks/useFeature";
import { getProject } from "../api/projects.api";

/**
 * Fetches a single project by ID.
 * Query key: ['projects', id].
 * @param {string} id
 * @param {object} [options]
 */
export function useProject(id, options = {}) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);

  return useQuery({
    queryKey: ["projects", id],
    queryFn: () => getProject(id),
    enabled: Boolean(id) && canView && (options.enabled ?? true),
    staleTime: 30_000,
    ...options,
  });
}
