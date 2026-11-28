import { Router } from 'express'
import { authorize }          from '../../middleware/authorize.middleware.js'
import { FEATURES }           from '@gekko/constants'
import * as dashboardService  from './dashboard.service.js'

export const dashboardRouter = Router()

dashboardRouter.get('/stats', authorize(FEATURES.DASHBOARD_VIEW), async (req, res, next) => {
  try {
    const data = await dashboardService.getStats()
    res.json({ success: true, data })
  } catch (err) { next(err) }
})
