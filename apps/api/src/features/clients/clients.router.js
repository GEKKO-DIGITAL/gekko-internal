import { Router } from 'express'
import { authorize } from '../../middleware/authorize.middleware.js'
import { FEATURES } from '@gekko/constants'
import { ClientUpdateSchema, CommunicationSchema, ContractSchema } from '@gekko/schemas'
import * as clientsService from './clients.service.js'

export const clientsRouter = Router()

clientsRouter.get('/', authorize(FEATURES.CLIENTS_VIEW), async (req, res, next) => {
  try {
    const data = await clientsService.listClients()
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

clientsRouter.get('/:id', authorize(FEATURES.CLIENTS_VIEW), async (req, res, next) => {
  try {
    const data = await clientsService.getClient(req.params.id)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

clientsRouter.patch('/:id', authorize(FEATURES.CLIENTS_EDIT), async (req, res, next) => {
  try {
    const body = ClientUpdateSchema.parse(req.body)
    const data = await clientsService.updateClient(req.params.id, body, req.user.uid)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

clientsRouter.post(
  '/:id/communications',
  authorize(FEATURES.CLIENTS_EDIT),
  async (req, res, next) => {
    try {
      const body = CommunicationSchema.parse(req.body)
      const data = await clientsService.addCommunication(req.params.id, body, req.user.uid)
      res.status(201).json({ success: true, data })
    } catch (err) {
      next(err)
    }
  }
)

clientsRouter.post('/:id/contracts', authorize(FEATURES.CLIENTS_EDIT), async (req, res, next) => {
  try {
    const body = ContractSchema.parse(req.body)
    const data = await clientsService.addContract(req.params.id, body, req.user.uid)
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

clientsRouter.get(
  '/:id/contracts/:cid/url',
  authorize(FEATURES.CLIENTS_VIEW),
  async (req, res, next) => {
    try {
      const data = await clientsService.getContractSignedUrl(req.params.id, req.params.cid)
      res.json({ success: true, data })
    } catch (err) {
      next(err)
    }
  }
)
