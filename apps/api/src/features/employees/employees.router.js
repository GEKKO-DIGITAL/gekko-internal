import { Router } from 'express'
import { authorize } from '../../middleware/authorize.middleware.js'
import { FEATURES } from '@gekko/constants'
import { EmployeeCreateSchema, EmployeeUpdateSchema, LeaveRequestSchema } from '@gekko/schemas'
import * as employeesService from './employees.service.js'

export const employeesRouter = Router()

employeesRouter.get('/', authorize(FEATURES.EMPLOYEES_VIEW), async (req, res, next) => {
  try {
    const data = await employeesService.listEmployees()
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

employeesRouter.post('/', authorize(FEATURES.EMPLOYEES_CREATE), async (req, res, next) => {
  try {
    const body = EmployeeCreateSchema.parse(req.body)
    const data = await employeesService.createEmployee(body, req.user.uid)
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

employeesRouter.get('/:uid', authorize(FEATURES.EMPLOYEES_VIEW), async (req, res, next) => {
  try {
    const data = await employeesService.getEmployee(req.params.uid)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

employeesRouter.patch('/:uid', authorize(FEATURES.EMPLOYEES_CREATE), async (req, res, next) => {
  try {
    const body = EmployeeUpdateSchema.parse(req.body)
    const data = await employeesService.updateEmployee(req.params.uid, body, req.user.uid)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

employeesRouter.patch(
  '/:uid/approve',
  authorize(FEATURES.EMPLOYEES_APPROVE),
  async (req, res, next) => {
    try {
      const data = await employeesService.approveEmployee(req.params.uid, req.user.uid)
      res.json({ success: true, data })
    } catch (err) {
      next(err)
    }
  }
)

employeesRouter.patch(
  '/:uid/deactivate',
  authorize(FEATURES.EMPLOYEES_DEACTIVATE),
  async (req, res, next) => {
    try {
      const data = await employeesService.deactivateEmployee(req.params.uid, req.user.uid)
      res.json({ success: true, data })
    } catch (err) {
      next(err)
    }
  }
)

// Leave — no feature required (any active employee)
employeesRouter.post('/:uid/leave', async (req, res, next) => {
  try {
    const body = LeaveRequestSchema.parse(req.body)
    const data = await employeesService.applyLeave(req.params.uid, body, req.user.uid)
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

employeesRouter.get('/:uid/leave', authorize(FEATURES.EMPLOYEES_VIEW), async (req, res, next) => {
  try {
    const data = await employeesService.listLeaveRequests(req.params.uid)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

employeesRouter.patch(
  '/:uid/leave/:id/approve',
  authorize(FEATURES.EMPLOYEES_APPROVE),
  async (req, res, next) => {
    try {
      const data = await employeesService.approveLeave(req.params.uid, req.params.id, req.user.uid)
      res.json({ success: true, data })
    } catch (err) {
      next(err)
    }
  }
)
