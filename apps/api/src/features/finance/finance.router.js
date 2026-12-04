import { Router } from 'express'
import { authorize } from '../../middleware/authorize.middleware.js'
import { FEATURES } from '@gekko/constants'
import {
  IncomeSchema,
  ExpenseSchema,
  InvoiceCreateSchema,
  InvoiceStatusSchema,
} from '@gekko/schemas'
import * as financeService from './finance.service.js'

export const financeRouter = Router()

financeRouter.get('/income', authorize(FEATURES.FINANCE_VIEW), async (req, res, next) => {
  try {
    res.json({ success: true, data: await financeService.listIncome() })
  } catch (e) {
    next(e)
  }
})
financeRouter.post('/income', authorize(FEATURES.FINANCE_MANAGE), async (req, res, next) => {
  try {
    const body = IncomeSchema.parse(req.body)
    res
      .status(201)
      .json({ success: true, data: await financeService.addIncome(body, req.user.uid) })
  } catch (e) {
    next(e)
  }
})

financeRouter.get('/expenses', authorize(FEATURES.FINANCE_VIEW), async (req, res, next) => {
  try {
    res.json({ success: true, data: await financeService.listExpenses() })
  } catch (e) {
    next(e)
  }
})
financeRouter.post('/expenses', authorize(FEATURES.FINANCE_MANAGE), async (req, res, next) => {
  try {
    const body = ExpenseSchema.parse(req.body)
    res
      .status(201)
      .json({ success: true, data: await financeService.addExpense(body, req.user.uid) })
  } catch (e) {
    next(e)
  }
})

financeRouter.get('/invoices', authorize(FEATURES.FINANCE_VIEW), async (req, res, next) => {
  try {
    res.json({ success: true, data: await financeService.listInvoices() })
  } catch (e) {
    next(e)
  }
})
financeRouter.post('/invoices', authorize(FEATURES.FINANCE_MANAGE), async (req, res, next) => {
  try {
    const body = InvoiceCreateSchema.parse(req.body)
    res
      .status(201)
      .json({ success: true, data: await financeService.createInvoice(body, req.user.uid) })
  } catch (e) {
    next(e)
  }
})
financeRouter.patch(
  '/invoices/:id/status',
  authorize(FEATURES.FINANCE_MANAGE),
  async (req, res, next) => {
    try {
      const body = InvoiceStatusSchema.parse(req.body)
      res.json({
        success: true,
        data: await financeService.updateInvoiceStatus(req.params.id, body.status, req.user.uid),
      })
    } catch (e) {
      next(e)
    }
  }
)

financeRouter.get('/salaries/:uid', authorize(FEATURES.FINANCE_VIEW), async (req, res, next) => {
  try {
    res.json({ success: true, data: await financeService.getSalaries(req.params.uid) })
  } catch (e) {
    next(e)
  }
})
financeRouter.post('/salaries/:uid', authorize(FEATURES.FINANCE_MANAGE), async (req, res, next) => {
  try {
    res.status(201).json({
      success: true,
      data: await financeService.addSalary(req.params.uid, req.body, req.user.uid),
    })
  } catch (e) {
    next(e)
  }
})

financeRouter.get('/reports/monthly', authorize(FEATURES.FINANCE_VIEW), async (req, res, next) => {
  try {
    res.json({ success: true, data: await financeService.monthlyReport(req.query.month) })
  } catch (e) {
    next(e)
  }
})
financeRouter.get(
  '/reports/project/:id',
  authorize(FEATURES.FINANCE_VIEW),
  async (req, res, next) => {
    try {
      res.json({ success: true, data: await financeService.projectReport(req.params.id) })
    } catch (e) {
      next(e)
    }
  }
)

financeRouter.get('/revenue-share', authorize(FEATURES.FINANCE_VIEW), async (req, res, next) => {
  try {
    res.json({ success: true, data: await financeService.listRevenueShares() })
  } catch (e) {
    next(e)
  }
})
financeRouter.patch(
  '/revenue-share/:id',
  authorize(FEATURES.FINANCE_MANAGE),
  async (req, res, next) => {
    try {
      res.json({
        success: true,
        data: await financeService.updateRevenueShare(req.params.id, req.body, req.user.uid),
      })
    } catch (e) {
      next(e)
    }
  }
)
