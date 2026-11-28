import { z } from 'zod'
import { LEAD_STATUSES, LEAD_SOURCES } from '@gekko/constants'

export const LeadCreateSchema = z.object({
  companyName:     z.string().min(1),
  contactPerson:   z.string().min(1),
  email:           z.string().email(),
  phone:           z.string().optional(),
  source:          z.enum(LEAD_SOURCES),
  broughtByUid:    z.string().optional(),
  revenueSharePct: z.number().min(0).max(100).optional(),
  serviceNeeded:   z.string().min(1),
  estimatedBudget: z.number().positive().optional(),
  assignedTo:      z.string().min(1),
  notes:           z.string().optional(),
  followUpDate:    z.string().optional(),
})

export const LeadUpdateSchema = LeadCreateSchema.partial()

export const LeadStatusSchema = z.object({
  status: z.enum(LEAD_STATUSES),
})
