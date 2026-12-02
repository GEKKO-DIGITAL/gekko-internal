"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createProject,
  updateProject,
  updateProjectStage,
  updateProjectStatus,
} from "../api/projects.api";

/**
 * Creates a new project and invalidates the projects list cache.
 */
export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => createProject(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

/**
 * Updates project fields and invalidates list + detail + history caches.
 */
export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => updateProject(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["projects", variables.id] });
      queryClient.invalidateQueries({
        queryKey: ["projects", variables.id, "history"],
      });
    },
  });
}

/**
 * Moves a project between exact SDLC stages with optimistic UI updates.
 * Immediately updates ['projects'] and ['projects', id] caches on drop,
 * and reverts to the previous snapshot if the API returns an error.
 */
export function useUpdateProjectStage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, sdlcStage, note }) =>
      updateProjectStage(id, { sdlcStage, note }),

    onMutate: async ({ id, sdlcStage }) => {
      await queryClient.cancelQueries({ queryKey: ["projects"] });
      await queryClient.cancelQueries({ queryKey: ["projects", id] });

      const previousProjects = queryClient.getQueryData(["projects"]);
      const previousProject = queryClient.getQueryData(["projects", id]);

      queryClient.setQueryData(["projects"], (old) => {
        if (!Array.isArray(old)) return old;
        return old.map((project) =>
          project.id === id ? { ...project, sdlcStage } : project,
        );
      });

      queryClient.setQueryData(["projects", id], (old) =>
        old ? { ...old, sdlcStage } : old,
      );

      return { previousProjects, previousProject, id };
    },

    onError: (_err, _variables, context) => {
      if (!context) return;
      if (context.previousProjects !== undefined) {
        queryClient.setQueryData(["projects"], context.previousProjects);
      }
      if (context.previousProject !== undefined) {
        queryClient.setQueryData(
          ["projects", context.id],
          context.previousProject,
        );
      }
    },

    onSettled: (_data, _err, variables) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["projects", variables.id] });
      queryClient.invalidateQueries({
        queryKey: ["projects", variables.id, "history"],
      });
    },
  });
}

/**
 * Updates a project's operational status independently of sdlcStage with optimistic rollback.
 */
export function useUpdateProjectStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, note }) =>
      updateProjectStatus(id, { status, note }),

    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ["projects"] });
      await queryClient.cancelQueries({ queryKey: ["projects", id] });

      const previousProjects = queryClient.getQueryData(["projects"]);
      const previousProject = queryClient.getQueryData(["projects", id]);

      queryClient.setQueryData(["projects"], (old) => {
        if (!Array.isArray(old)) return old;
        return old.map((project) =>
          project.id === id ? { ...project, status } : project,
        );
      });

      queryClient.setQueryData(["projects", id], (old) =>
        old ? { ...old, status } : old,
      );

      return { previousProjects, previousProject, id };
    },

    onError: (_err, _variables, context) => {
      if (!context) return;
      if (context.previousProjects !== undefined) {
        queryClient.setQueryData(["projects"], context.previousProjects);
      }
      if (context.previousProject !== undefined) {
        queryClient.setQueryData(
          ["projects", context.id],
          context.previousProject,
        );
      }
    },

    onSettled: (_data, _err, variables) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["projects", variables.id] });
      queryClient.invalidateQueries({
        queryKey: ["projects", variables.id, "history"],
      });
    },
  });
}
