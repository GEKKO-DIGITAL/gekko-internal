"use client";

import { useQuery } from "@tanstack/react-query";
import { FEATURES } from "@gekko/constants";
import { useFeature } from "@/features/employees/hooks/useFeature";
import {
  listProjects,
  listEmployeeOptions,
  listClientOptions,
  listGithubRepoOptions,
} from "../api/projects.api";

/**
 * Fetches all projects for the Kanban board.
 * Query key: ['projects'].
 * @param {object} [options]
 */
export function useProjects(options = {}) {
  const canView = useFeature(FEATURES.PROJECTS_VIEW);

  return useQuery({
    queryKey: ["projects"],
    queryFn: () => listProjects(),
    enabled: canView && (options.enabled ?? true),
    staleTime: 30_000,
    ...options,
  });
}

/**
 * Fetches optional dropdown data (employees, clients, GitHub repos) for the project form,
 * gated by the current user's feature permissions so unauthorized requests are never fired.
 * @param {boolean} enabled
 */
export function useProjectFormOptions(enabled = true) {
  const canViewEmployees = useFeature(FEATURES.EMPLOYEES_VIEW);
  const canViewClients = useFeature(FEATURES.CLIENTS_VIEW);
  const canViewGithub = useFeature(FEATURES.GITHUB_VIEW);

  const employeesQuery = useQuery({
    queryKey: ["employees", "options"],
    queryFn: listEmployeeOptions,
    enabled: enabled && canViewEmployees,
    staleTime: 60_000,
  });

  const clientsQuery = useQuery({
    queryKey: ["clients", "options"],
    queryFn: listClientOptions,
    enabled: enabled && canViewClients,
    staleTime: 60_000,
  });

  const reposQuery = useQuery({
    queryKey: ["github", "repos", "options"],
    queryFn: listGithubRepoOptions,
    enabled: enabled && canViewGithub,
    staleTime: 60_000,
  });

  return {
    employees: employeesQuery.data ?? [],
    clients: clientsQuery.data ?? [],
    repos: reposQuery.data ?? [],
    isLoading:
      employeesQuery.isLoading ||
      clientsQuery.isLoading ||
      reposQuery.isLoading,
  };
}
