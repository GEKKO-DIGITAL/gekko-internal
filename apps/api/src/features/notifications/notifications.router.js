import { Router } from 'express'
import * as notificationsService from './notifications.service.js'

export const notificationsRouter = Router()

// Own notifications — no feature required
notificationsRouter.get('/', async (req, res, next) => {
  try {
    const data = await notificationsService.getNotifications(req.user.uid)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

notificationsRouter.patch('/read-all', async (req, res, next) => {
  try {
    await notificationsService.markAllRead(req.user.uid)
    res.json({ success: true, data: null })
  } catch (err) {
    next(err)
  }
})

notificationsRouter.patch('/:id/read', async (req, res, next) => {
  try {
    await notificationsService.markRead(req.user.uid, req.params.id)
    res.json({ success: true, data: null })
  } catch (err) {
    next(err)
  }
})
