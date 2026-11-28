import { z } from 'zod'

export const EmployeeCreateSchema = z.object({
  fullName:     z.string().min(1, 'Name is required'),
  designation:  z.string().min(1),
  department:   z.string().min(1),
  email:        z.string().email(),
  phone:        z.string().optional(),
  salary:       z.number().positive(),
  skills:       z.array(z.string()).default([]),
  githubHandle: z.string().optional(),
})

export const EmployeeUpdateSchema = EmployeeCreateSchema.partial()

export const LeaveRequestSchema = z.object({
  startDate: z.string(), // ISO date string — validated server-side for 3-day minimum
  endDate:   z.string(),
  reason:    z.string().min(10, 'Please provide a reason (min 10 characters)'),
})
