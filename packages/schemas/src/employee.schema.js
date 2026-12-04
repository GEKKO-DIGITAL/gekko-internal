import { z } from 'zod'

const EmployeeBaseShape = {
  fullName: z.string().trim().min(1, 'Name is required'),
  designation: z.string().trim().min(1, 'Designation is required'),
  department: z.string().trim().min(1, 'Department is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().nullable().optional(),
  photoUrl: z.string().trim().url('Must be a valid URL').nullable().optional(),
  joiningDate: z.string().nullable().optional(),
  salary: z.number().positive('Salary must be positive'),
  skills: z.array(z.string().trim().min(1)),
  githubHandle: z.string().trim().nullable().optional(),
}

export const EmployeeCreateSchema = z.object({
  uid: z.string().trim().min(1).optional(),
  ...EmployeeBaseShape,
  skills: z.array(z.string().trim().min(1)).default([]),
})

// Defined without .default([]) so partial PATCH payloads never overwrite omitted skills in Zod 4
export const EmployeeUpdateSchema = z.object(EmployeeBaseShape).partial()

export const LeaveRequestSchema = z
  .object({
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    reason: z.string().trim().min(10, 'Please provide a reason (min 10 characters)').max(1000),
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate)
      const end = new Date(data.endDate)
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false
      return end >= start
    },
    {
      message: 'End date must be on or after start date',
      path: ['endDate'],
    }
  )

export const OnboardingItemToggleSchema = z.object({
  itemId: z.string().min(1),
  completed: z.boolean(),
})
