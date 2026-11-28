import { z } from 'zod'
import { CALENDAR_EVENT_TYPES } from '@gekko/constants'

export const CalendarEventCreateSchema = z.object({
  title:     z.string().min(1),
  date:      z.string(),
  type:      z.enum(CALENDAR_EVENT_TYPES),
  notes:     z.string().optional(),
  relatedId: z.string().optional(),
})
