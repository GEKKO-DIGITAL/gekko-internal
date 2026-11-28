import { z } from 'zod'

export const ClientUpdateSchema = z.object({
  contactPerson: z.string().min(1).optional(),
  email:         z.string().email().optional(),
  phone:         z.string().optional(),
  address:       z.string().optional(),
  notes:         z.string().optional(),
})

export const CommunicationSchema = z.object({
  type:    z.enum(['email', 'call', 'meeting', 'other']),
  summary: z.string().min(1),
  date:    z.string(),
})

export const ContractSchema = z.object({
  title:       z.string().min(1),
  storagePath: z.string().min(1),
  signedDate:  z.string().optional(),
})
