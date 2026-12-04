import { z } from 'zod'
import { SDLC_STAGES, PROJECT_STATUSES } from '@gekko/constants'

const ProjectBaseShape = {
  name: z.string().min(1, 'Project name is required'),
  description: z.string().min(1, 'Description is required'),
  clientId: z.string().nullable().optional(),
  memberIds: z.array(z.string()),
  techStack: z.array(z.string()),
  budget: z.number().positive('Budget must be positive').nullable().optional(),
  deadline: z.string().nullable().optional(), // ISO date string
  sdlcStage: z.enum(SDLC_STAGES).optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
  trelloBoardId: z.string().nullable().optional(),
  githubRepoIds: z.array(z.string()),
}

export const ProjectCreateSchema = z.object({
  ...ProjectBaseShape,
  memberIds: z.array(z.string()).default([]),
  techStack: z.array(z.string()).default([]),
  githubRepoIds: z.array(z.string()).default([]),
})

// Defined without .default([]) so partial PATCH payloads never overwrite omitted arrays in Zod 4
export const ProjectUpdateSchema = z.object(ProjectBaseShape).partial()

export const ProjectStageSchema = z.object({
  sdlcStage: z.enum(SDLC_STAGES),
  note: z.string().max(500).optional(),
})

export const ProjectStatusSchema = z.object({
  status: z.enum(PROJECT_STATUSES),
  note: z.string().max(500).optional(),
})

export const ProjectCommentCreateSchema = z
  .object({
    body: z.string().trim().max(4000).default(''),
    attachmentIds: z.array(z.string().min(1)).max(5).default([]),
  })
  .refine((val) => val.body.length > 0 || val.attachmentIds.length > 0, {
    message: 'Comment must include text or at least one file attachment',
    path: ['body'],
  })

export const ProjectCommentUpdateSchema = z.object({
  body: z.string().trim().min(1, 'Comment cannot be empty').max(4000),
})

export const ProjectChecklistCreateSchema = z.object({
  title: z.string().trim().min(1, 'Checklist item title is required').max(240),
  assigneeUid: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
})

export const ProjectChecklistUpdateSchema = z.object({
  title: z.string().trim().min(1, 'Checklist item title is required').max(240).optional(),
  isCompleted: z.boolean().optional(),
  assigneeUid: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
})
