import { z } from 'zod'

export const NotificationCreateSchema = z.object({
  uid:       z.string().min(1),
  type:      z.string().min(1),
  title:     z.string().min(1),
  body:      z.string().min(1),
  relatedId: z.string().optional(),
})
