import { z } from 'zod'
import { INVOICE_STATUSES, EXPENSE_CATEGORIES } from '@gekko/constants'

export const IncomeSchema = z.object({
  amount:        z.number().positive(),
  date:          z.string(),
  paymentMethod: z.string().min(1),
  description:   z.string().min(1),
  projectId:     z.string().optional(),
  clientId:      z.string().optional(),
})

export const ExpenseSchema = z.object({
  amount:      z.number().positive(),
  date:        z.string(),
  category:    z.enum(EXPENSE_CATEGORIES),
  description: z.string().min(1),
})

export const InvoiceCreateSchema = z.object({
  clientId:  z.string().min(1),
  projectId: z.string().optional(),
  dueDate:   z.string(),
  lineItems: z.array(z.object({
    description: z.string().min(1),
    amount:      z.number().positive(),
  })).min(1),
})

export const InvoiceStatusSchema = z.object({
  status: z.enum(INVOICE_STATUSES),
})
