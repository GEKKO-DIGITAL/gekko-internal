import { z } from "zod";
import { SDLC_STAGES, PROJECT_STATUSES } from "@gekko/constants";

export const ProjectCreateSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().min(1, "Description is required"),
  clientId: z.string().nullable().optional(),
  memberIds: z.array(z.string()).default([]),
  techStack: z.array(z.string()).default([]),
  budget: z.number().positive("Budget must be positive").nullable().optional(),
  deadline: z.string().nullable().optional(), // ISO date string
  trelloBoardId: z.string().nullable().optional(),
  githubRepoIds: z.array(z.string()).default([]),
});

export const ProjectUpdateSchema = ProjectCreateSchema.partial().extend({
  status: z.enum(PROJECT_STATUSES).optional(),
});

export const ProjectStageSchema = z.object({
  sdlcStage: z.enum(SDLC_STAGES),
  note: z.string().optional(),
});
