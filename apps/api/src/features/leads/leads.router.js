import { Router } from 'express'
import { authorize } from '../../middleware/authorize.middleware.js'
import { FEATURES } from '@gekko/constants'
import { LeadCreateSchema, LeadUpdateSchema, LeadStatusSchema } from '@gekko/schemas'
import * as leadsService from './leads.service.js'

export const leadsRouter = Router()

leadsRouter.get('/', authorize(FEATURES.LEADS_VIEW), async (req, res, next) => {
  try {
    const data = await leadsService.listLeads()
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

leadsRouter.post('/', authorize(FEATURES.LEADS_CREATE), async (req, res, next) => {
  try {
    const body = LeadCreateSchema.parse(req.body)
    const data = await leadsService.createLead(body, req.user.uid)
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

leadsRouter.get('/:id', authorize(FEATURES.LEADS_VIEW), async (req, res, next) => {
  try {
    const data = await leadsService.getLead(req.params.id)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

leadsRouter.patch('/:id', authorize(FEATURES.LEADS_EDIT), async (req, res, next) => {
  try {
    const body = LeadUpdateSchema.parse(req.body)
    const data = await leadsService.updateLead(req.params.id, body, req.user.uid)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

leadsRouter.patch('/:id/status', authorize(FEATURES.LEADS_EDIT), async (req, res, next) => {
  try {
    const body = LeadStatusSchema.parse(req.body)
    const data = await leadsService.updateLeadStatus(req.params.id, body.status, req.user.uid)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

leadsRouter.post('/:id/convert', authorize(FEATURES.LEADS_EDIT), async (req, res, next) => {
  try {
    const data = await leadsService.convertLead(req.params.id, req.user.uid)
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
})
