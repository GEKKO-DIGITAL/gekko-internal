import { Router } from 'express'
import { authorize }         from '../../middleware/authorize.middleware.js'
import { FEATURES }          from '@gekko/constants'
import { CalendarEventCreateSchema } from '@gekko/schemas'
import * as calendarService  from './calendar.service.js'

export const calendarRouter = Router()

calendarRouter.get('/', authorize(FEATURES.CALENDAR_VIEW), async (req, res, next) => {
  try {
    const { start, end } = req.query
    const data = await calendarService.listEvents(start, end)
    res.json({ success: true, data })
  } catch (err) { next(err) }
})

calendarRouter.post('/', authorize(FEATURES.CALENDAR_CREATE), async (req, res, next) => {
  try {
    const body = CalendarEventCreateSchema.parse(req.body)
    const data = await calendarService.createManualEvent(body, req.user.uid)
    res.status(201).json({ success: true, data })
  } catch (err) { next(err) }
})

calendarRouter.delete('/:id', authorize(FEATURES.CALENDAR_CREATE), async (req, res, next) => {
  try {
    await calendarService.deleteEvent(req.params.id)
    res.json({ success: true, data: null })
  } catch (err) { next(err) }
})
