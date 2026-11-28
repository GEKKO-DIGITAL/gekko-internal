import { z } from 'zod'
import { SDLC_STAGES } from '@gekko/constants'

export const ProjectCreateSchema = z.object({
  name:          z.string().min(1, 'Project name is required'),
  description:   z.string().min(1),
  clientId:      z.string().optional(),
  memberIds:     z.array(z.string()).default([]),
  techStack:     z.array(z.string()).default([]),
  budget:        z.number().positive().optional(),
  deadline:      z.string().optional(), // ISO date string
  trelloBoardId: z.string().optional(),
  githubRepoIds: z.array(z.string()).default([]),
})

export const ProjectUpdateSchema = ProjectCreateSchema.partial()

export const ProjectStageSchema = z.object({
  stage: z.enum(SDLC_STAGES),
  note:  z.string().optional(),
})
